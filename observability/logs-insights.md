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

| `@timestamp` | `@requestId` | `@duration` (ms) | `@billedDuration` (ms) | `memoryUsedMB` |
| :--- | :--- | :--- | :--- | :--- |
| `2026-12-07T06:55:42.61...` | `334d114a-5c76-490e-b74c-6683686f5e85` | `1.76` | `2` | `94.4138` |
| `2026-12-07T06:54:46.86...` | `2f2a72ac-e19f-4c0d-9095-a627294a59c3` | `56.18` | `455` | `94.4138` |
| `2026-12-07T06:27:02.13...` | `4b4133fe-fe58-4274-be07-d72e8fae33d8` | `225.13` | `621` | `97.2748` |

* **Interpretación:** Muestra el impacto del *cold start* en la primera invocación (`225.13 ms` de ejecución más `395.17 ms` de inicialización) frente a ejecuciones en caliente posteriores (`1.76 ms`), además de confirmar que el consumo máximo de memoria (~97.3 MB) se mantiene muy por debajo de los 512 MB asignados en Terraform.

---

## Consulta 3: Resumen de volumen de invocaciones

**Objetivo:** Contabilizar el total de invocaciones procesadas en el periodo de prueba y calcular cuántas terminaron con error frente a las que respondieron correctamente.

### Query ejecutado
```sql
filter @type = "REPORT"
| stats count(*) as total_invocaciones,
        sum(strcontains(@message, "Status: error") or strcontains(@message, "Status: timeout")) as invocaciones_con_error
```

### Resultado obtenido

| `total_invocaciones` | `invocaciones_con_error` |
| :--- | :--- |
| `3` | `0` |

* **Interpretación:** Contabiliza las **3 invocaciones** ejecutadas en el periodo de prueba (1 fallo controlado y 2 pruebas exitosas con `{"orderId": "1001", "customerId": "c-1"}` tras volver la alarma a `OK`). *(Nota: El campo `invocaciones_con_error` devuelve `0` porque el evento `REPORT` del runtime `java21` en AWS Lambda no incluye la cadena literal `"Status: error"`, por lo que los errores se contabilizan filtrando el stacktrace de excepción como en la Consulta 1).*
