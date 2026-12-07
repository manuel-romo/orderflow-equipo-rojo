# Métricas DORA — OrderFlow (Equipo Rojo)

Este documento presenta las **5 métricas DORA** calculadas a partir de la evidencia real del repositorio `orderflow-equipo-rojo` (historial de commits, Pull Requests, ejecuciones de GitHub Actions y registros de AWS CloudWatch) previas al cierre final (PR `#8`).

---

## 1. Resumen de Métricas DORA

| Métrica DORA | Valor Calculado | Nivel DORA | Fuente en el Repositorio |
| :--- | :--- | :--- | :--- |
| **Deployment Frequency** | **7 entregas a `main`** (~0.61 entregas/semana; ~1 despliegue cada 1.6 semanas) | Medio | Pull Requests `#1`, `#2`, `#3`, `#5`, `#6`, `#7`, `#9` fusionados y workflows en **Actions**. |
| **Lead Time for Changes** | **~1 a 3 horas** (apertura de PR hasta merge en `main`) | Alto | Tiempos de creación y merge en **Pull requests** (`#1`–`#9`). |
| **Change Failure Rate** | **14.3% (1 de 7 despliegues)** | Medio | Fallo controlado provocado en `notifications-default` para validar alarma y fallos previos en **Actions**. |
| **Mean Time to Recovery (MTTR)** | **~5 minutos** | Élite | Tiempo medido en CloudWatch entre estado `ALARM` (`06:28:39 UTC`) y retorno automático a `OK` (~5 min después) tras corregir las invocaciones. |
| **Reliability (Disponibilidad)** | **66.7% en prueba de estrés** (2 de 3 invocaciones exitosas al incluir el fallo provocado; **100% en operación normal**) | Alto | Eventos `REPORT` en CloudWatch Logs Insights (`notifications-default`) y `/actuator/health` en `orders-api`. |

---

## 2. Desglose de Evidencia (Pull Requests en `main`)

* **PR #1 (`Feature/pipeline calidad`):** Fusionado el 16 de septiembre de 2026.
* **PR #2 (`Documentación Feature/pipeline calidad`):** Fusionado el 16 de septiembre de 2026.
* **PR #3 (`Pruebas unitarias para orders-api y notifications-lambda`):** Fusionado el 11 de noviembre de 2026.
* **PR #5 (`Artefactos docker`):** Fusionado el 11 de noviembre de 2026.
* **PR #6 (`Infraestructura con Terraform y pipeline OIDC para notifications-lambda`):** Fusionado el 3 de diciembre de 2026.
* **PR #7 (`Docker Compose y manifiestos de Kubernetes con Kompose para orders-api en Minikube`):** Fusionado el 6 de diciembre de 2026.
* **PR #9 (`feat: Alarma para lambda`):** Fusionado el 6 de diciembre de 2026.
* *(Nota: El PR #4 fue cerrado sin fusión el 17 de octubre de 2026, y el PR #8 corresponde a esta entrega final de observabilidad y documentación).*

---

## 3. Mejora Propuesta y Justificación

### Problema detectado
Al revisar **Actions** y **Pull Requests**, identificamos dos áreas de oportunidad:
1. **Entregas concentradas al cierre:** La mayoría de los merges se acumulan cerca de las fechas de corte en lugar de integrarse en lotes pequeños y frecuentes.
2. **Fallos detectados hasta el CI:** Algunos workflows fallaron al abrir el PR por reglas de cobertura de SonarQube o ajustes en YAML, obligando a subir commits extra para corregirlos.

### Mejora que implementaríamos
**Ejecutar validaciones locales (`mvn test` y `terraform validate`) mediante `pre-commit` hooks antes de hacer `push`, acompañadas de Pull Requests más pequeños.**

* **Impacto en Change Failure Rate:** Detecta errores de sintaxis o falta de cobertura (<80%) antes de llegar a GitHub Actions, reduciendo los pipelines fallidos.
* **Impacto en Lead Time y Deployment Frequency:** Al llegar el código ya validado y en cambios más acotados, la revisión entre compañeros y el merge a `main` son mucho más rápidos.
