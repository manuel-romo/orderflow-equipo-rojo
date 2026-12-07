# Consultas en CloudWatch Logs Insights — `notifications-default`

Este documento contiene las **3 consultas** ejecutadas en **AWS CloudWatch Logs Insights** sobre el Log Group `/aws/lambda/notifications-default` junto con sus resultados reales e interpretación.

---

## Consulta 1: Detección y diagnóstico de errores en la Lambda

**Objetivo:** Identificar las invocaciones fallidas (incluyendo el error provocado para validar la alarma de CloudWatch) y extraer el mensaje exacto de la excepción para diagnosticar qué ocurrió.

### Query ejecutado
```sql
fields @timestamp, @requestId, @message
| filter @message like /ERROR/ or @message like /Exception/ or @message like /Task timed out/
| sort @timestamp desc
| limit 20
```

### Resultado obtenido

| `@timestamp` | `@requestId` | `@message` |
| :--- | :--- | :--- |
| `2026-12-07T06:27:02.13...` | `4b4133fe-fe58-4274-be07-d72e8fae33d8` | `orderId required: java.lang.IllegalArgumentException java.lang.IllegalArgumentException: orderId required at mx.edu.orderflow.notifications.NotificationService.confirmation(NotificationService.java:5)...` |

* **Interpretación:** Confirma la hora exacta (`2026-12-07 06:27:02 UTC`) en que se invocó la Lambda con un payload vacío (`{}`), provocando una `IllegalArgumentException: orderId required` que disparó la alarma `notifications-default-errores` a estado `ALARM` a las `06:28:39 UTC`.

---

## Consulta 2: Rendimiento, latencia y consumo de memoria por ejecución

**Objetivo:** Evaluar el tiempo de ejecución real (`@duration`), el tiempo facturado (`@billedDuration`) y la memoria máxima consumida (`@maxMemoryUsed`) en cada invocación.

### Query ejecutado
```sql
filter @type = "REPORT"
| fields @timestamp, @requestId, @duration, @billedDuration, @maxMemoryUsed / 1024 / 1024 as memoryUsedMB
| sort @timestamp desc
| limit 20
```

### Resultado obtenido

| @timestamp | @requestId | @duration | @billedDuration | memoryUsedMB |
| --- | --- | --- | --- | --- |
| 2026-12-07 09:54:44.100 | 68efdf2a-b080-4cc5-be20-dedddb403372 | 1.29 | 2 | 94.4138 |
| 2026-12-07 09:54:37.454 | 937ae5ce-bec0-4d87-95ff-fefb87c62129 | 1.4 | 2 | 94.4138 |
| 2026-12-07 09:54:33.028 | 78432433-db30-4d68-ac25-e2d2162c76ca | 1.59 | 2 | 94.4138 |
| 2026-12-07 09:54:27.296 | 09995b40-7d07-4460-ad36-d83bb4ad0340 | 63.61 | 465 | 94.4138 |
| 2026-12-07 06:55:42.610 | 334d114a-5c76-490e-b74c-6683686f5e85 | 1.76 | 2 | 94.4138 |
| 2026-12-07 06:54:46.863 | 2f2a72ac-e19f-4c0d-9095-a627294a59c3 | 56.18 | 455 | 94.4138 |
| 2026-12-07 06:27:02.137 | 4b4133fe-fe58-4274-be07-d72e8fae33d8 | 225.13 | 621 | 97.2748 |

* **Interpretación:** Muestra el impacto del *cold start* en la primera invocación (`225.13 ms` de ejecución más `395.17 ms` de inicialización) frente a ejecuciones en caliente posteriores (`1.76 ms`), además de confirmar que el consumo máximo de memoria (~97.3 MB) se mantiene muy por debajo de los 512 MB asignados en Terraform.

---

## Consulta 3: Porcentaje de cold starts

**Objetivo:** Saber qué porcentaje de invocaciones pagaron el arranque en frío de la JVM (la línea `REPORT` trae `Init Duration` solo en un cold start).

### Query ejecutado
```sql
filter @type = "REPORT"
| stats sum(strcontains(@message, "Init Duration")) / count(*) * 100 as pctColdStart,
        count(*) as invocaciones by bin(5m)
```

### Resultado obtenido

| bin(5m) | pctColdStart | invocaciones |
| --- | --- | --- |
| 2026-12-07 09:50:00.000 | 25 | 4 |
| 2026-12-07 06:55:00.000 | 0 | 1 |
| 2026-12-07 06:50:00.000 | 100 | 1 |
| 2026-12-07 06:25:00.000 | 100 | 1 |

* **Interpretación:** Las invocaciones aisladas (06:25 y 06:50) fueron 100 % *cold start*, porque Lambda ya había liberado el entorno. En la ventana de las 09:50, con 4 invocaciones seguidas, solo la primera fue fría (25 %) y las otras 3 reutilizaron el entorno caliente. Esto coincide con la Consulta 2: la invocación fría de las 09:54:27 tardó `63.61 ms` y las siguientes entre `1.29` y `1.59 ms`. Con poco tráfico predominan los arranques en frío; con tráfico constante el porcentaje baja.
