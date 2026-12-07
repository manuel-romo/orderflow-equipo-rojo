# Avance Final — OrderFlow de Punta a Punta

**Equipo:** Equipo Rojo  
**Repositorio:** `orderflow-equipo-rojo`  
**Tag de entrega:** `avance-final`  

---

## 1. Participación del Equipo (Quién hizo qué)

| Integrante | Entregables asignados | Descripción de actividades realizadas |
| :--- | :--- | :--- |
| **Manuel Romo** | Entregables 1 y 2 | Creación de `notifications-default` con Terraform (`infra/`), configuración de estado remoto en S3 y pipeline CI/CD con OIDC en `.github/workflows/infra.yml` (plan en PR y apply en `main`). |
| **Fernando Garcés** | Entregable 3 | Contenerización de `orders-api` (`docker-compose.yml`), generación de manifiestos con Kompose y ajuste a 2 réplicas y sondas `readiness` en `k8s/` sobre Minikube. |
| **Robert Stewart** | Entregable 4 (Alarma) | Configuración de alarma `notifications-default-errores` en Terraform (`infra/`), provocación de fallo controlado y verificación de transición `OK -> ALARM -> OK`. |
| **Ángel Ruiz García** | Entregable 4 (Consultas) y Entregable 5 | Ejecución y documentación de 3 consultas en CloudWatch Logs Insights (`observability/logs-insights.md`), cálculo de las 5 métricas DORA (`observability/dora.md`) e integración de `docs/avance-final.md`. |

---

## 2. Evidencia por Entregable

### Entregables 1 y 2: `notifications-default` en Terraform, S3 State y Pipeline OIDC (`infra/` y `.github/workflows/infra.yml`)
* **Descripción:** Infraestructura definida como código en `infra/` con backend remoto en S3 (`tfstate-orderflow-226970430339`), autenticación federada OIDC (rol `orderflow-terraform`) y ejecución automática de `terraform plan` en PRs y `terraform apply` al fusionar en `main`.
* **Evidencia:**
  ![Pipeline Terraform Plan y Apply en GitHub Actions](capturas/entregable-1-2-actions.png)

### Entregable 3: `orders-api` en Minikube (`docker-compose.yml` y `k8s/`)
* **Descripción:** Manifiestos generados con Kompose a partir de `docker-compose.yml` y corregidos a **2 réplicas** y sonda **readinessProbe** (`/actuator/health`) para asegurar disponibilidad antes de recibir tráfico en Minikube.
* **Evidencia:**
  ![Pruebas de Health y API Orders en Minikube](capturas/entregable-3-minikube.png)

### Entregable 4: Alarma CloudWatch y Consultas en Logs Insights (`infra/` y `observability/`)
* **Descripción:** Alarma `notifications-default-errores` configurada en Terraform sobre la métrica `Errors` (`>= 1` en 60s), validación de transición `OK -> ALARM -> OK` tras provocar `IllegalArgumentException` con payload vacío (`{}`), y 3 consultas documentadas en [`observability/logs-insights.md`](../observability/logs-insights.md).
* **Evidencia Alarma (`ALARM` y regreso a `OK`):**
  ![Alarma en estado ALARM y notificación SNS](capturas/entregable-4-alarma-alarm.png)
  ![Alarma de regreso a OK](capturas/entregable-4-alarma-ok.png)
* **Evidencia Logs Insights:**
  ![Consulta de errores en CloudWatch Logs Insights](capturas/entregable-4-logs-insights.png)

### Entregable 5: Métricas DORA y Mejora Propuesta (`observability/dora.md`)
* **Descripción:** Cálculo de las 5 métricas DORA respaldadas con datos reales del repositorio y propuesta de mejora continua. Ver detalle completo en [`observability/dora.md`](../observability/dora.md).
