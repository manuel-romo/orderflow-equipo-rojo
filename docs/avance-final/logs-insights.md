# Consultas en CloudWatch Logs Insights — `notifications-lambda`

Este documento contiene las **3 consultas** ejecutadas en **AWS CloudWatch Logs Insights** sobre el Log Group `/aws/lambda/notifications-default` junto con sus resultados e interpretación.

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
```text
[Pendiente]
```

* **Interpretación:** Permite confirmar la hora exacta en que ocurrió el fallo que disparó la alarma (`ALARM`) y verificar la causa raíz del error en `notifications-lambda`.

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
```text
[Pendiente]
```

* **Interpretación:** Muestra si la función opera dentro de los límites de memoria y tiempo configurados en Terraform o si requiere ajustes de recursos.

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
```text
[Pendiente]
```

* **Interpretación:** Proporciona una vista agregada de la confiabilidad del servicio durante las pruebas de operación y recuperación tras el incidente simulado.
