# Avance Final — OrderFlow de Punta a Punta

**Equipo:** Equipo Rojo  
**Repositorio:** `orderflow-equipo-rojo`  
**Tag de entrega:** `avance-final`

---

## 1. Participación del Equipo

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
  * Plan visible en el Pull Request (run de `infra.yml` en el PR: solo `plan`, el `apply` se salta):
    ![Plan de Terraform en el Pull Request, parte 1](capturas/entregable-1-2-pr-plan.png)
    ![Plan de Terraform en el Pull Request, parte 2: apply saltado](capturas/entregable-1-2-pr-plan-2.png)
  * Apply después del merge a `main`:
    ![Apply de Terraform después del merge a main](capturas/entregable-1-2-actions.png)
  * La Lambda responde al invocarla (consola de Lambda, pestaña Probar):
    ![Invocación exitosa de notifications-default](capturas/entregable-1-lambda-invoke.png)

### Entregable 3: `orders-api` en Minikube (`docker-compose.yml` y `k8s/`)
* **Descripción:** Manifiestos generados con Kompose a partir de `docker-compose.yml` y corregidos a **2 réplicas** y sonda **readinessProbe** (`/actuator/health`) para asegurar disponibilidad antes de recibir tráfico en Minikube.
* **Evidencia:**
  ![Correcciones a lo generado por Kompose: 2 réplicas y readinessProbe](capturas/entregable-3-correcciones-kompose.png)
  ![2 réplicas listas y Service NodePort en Minikube](capturas/entregable-3-kubectl-pods.png)
  ![Pruebas de Health y API Orders en Minikube](capturas/entregable-3-minikube.png)

### Entregable 4: Alarma CloudWatch y Consultas en Logs Insights (`infra/` y `observability/`)
* **Descripción:** Alarma `notifications-default-errores` configurada en Terraform sobre la métrica `Errors` (`>= 1` en 60s), validación de transición `OK -> ALARM -> OK` tras provocar `IllegalArgumentException` con payload vacío (`{}`), y 3 consultas documentadas en [`observability/logs-insights.md`](../observability/logs-insights.md).
* **Evidencia Alarma (`ALARM` y regreso a `OK`):**
  ![Alarma en estado ALARM y notificación SNS](capturas/entregable-4-alarma-alarm.png)
  ![Alarma de regreso a OK](capturas/entregable-4-alarma-ok.png)
* **Evidencia Logs Insights:**
  ![Consulta 1: errores recientes](capturas/entregable-4-logs-insights.png)
  ![Consulta 2: latencia y memoria por invocación](capturas/entregable-4-consulta-2.png)
  ![Consulta 3: porcentaje de cold starts](capturas/entregable-4-consulta-3.png)

### Entregable 5: Métricas DORA y Mejora Propuesta (`observability/dora.md`)
* **Descripción:** Cálculo de las 5 métricas DORA respaldadas con datos reales del repositorio y propuesta de mejora continua. Ver detalle completo en [`observability/dora.md`](../observability/dora.md).

---
## 3. Uso de Inteligencia Artificial

Se utilizó inteligencia artificial como herramienta de apoyo en el desarrollo del frontend y en la redacción de parte de la documentación de este avance. Todo el contenido generado fue revisado exhaustivamente, probado y ajustado por el equipo.
El prompt utilizado para el frontend se encuentra en [prompt-frontend.md](prompt-frontend.md).