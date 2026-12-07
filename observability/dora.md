# Métricas DORA — OrderFlow (Equipo Rojo)

Este documento presenta las **5 métricas DORA**, calculadas a partir de las ejecuciones del workflow **`infra.yml` en `main`** del repositorio `orderflow-equipo-rojo`. Se considera un *deploy* cada run de `infra.yml` en `main`, porque es el único que modifica producción (ejecuta `terraform apply` sobre la Lambda `notifications-default`). Los workflows `ci.yml` y `calidad.yml` no se cuentan porque solo compilan y prueban.

---

## 1. Resumen de Métricas DORA

| Métrica DORA | Tipo | Valor Calculado | Fuente en el Repositorio |
| :--- | :--- | :--- | :--- |
| **Deployment Frequency** | Throughput | **2 deploys por semana** (2 deploys exitosos entre el 3 y el 7 de diciembre) | **Actions** → *Infraestructura (Terraform)* filtrado por `branch:main`: runs `#4` y `#6`. |
| **Change Lead Time** | Throughput | **~12.5 horas en promedio** (8.3 h y 16.7 h) | Historial de commits de los PRs `#6` y `#9`: del primer commit del PR al merge en `main`, momento en que corre el `apply`. |
| **Failed Deployment Recovery Time** | Throughput | **No aplica** (no hubo deploys fallidos) | **Actions**: ningún run de `infra.yml` en `main` terminó en rojo. |
| **Change Fail Rate** | Estabilidad | **0 % (0 de 2 deploys)** | Runs fallidos de `infra.yml` en `main` ÷ total de runs en `main`. |
| **Deployment Rework Rate** | Estabilidad | **0 % (0 de 2 deploys)** | Ningún deploy se hizo solo para corregir otro (no hay merges `fix:` ni `revert:` que dispararan `infra.yml`). |

*Nota: con solo 2 deploys la muestra es pequeña. El 0 % de fallos indica que los errores se detectaron antes de llegar a `main`, en los runs del Pull Request (`fmt`, `validate`, `plan`), no que el proceso nunca falle.*

---

## 2. Desglose de Evidencia (Deploys en `main`)

| Run de `infra.yml` | Fecha (GMT-7) | Resultado | PR que lo disparó                                       | Primer commit del PR | Lead time |
| :--- | :--- | :--- |:--------------------------------------------------------| :--- | :--- |
| `#4` | 3 dic 2026, 12:12 | Exitoso (Lambda, rol e IAM: 3 to add) | PR `#6` - Infraestructura con Terraform y pipeline OIDC | 3 dic, 03:52 | ~8.3 h |
| `#6` | 6 dic 2026, 23:16 | Exitoso (alarma y SNS) | PR `#9` - Alarma para lambda                            | 6 dic, 06:37 | ~16.7 h |

* **Por qué solo estos 2 PRs:** `infra.yml` solo se ejecuta cuando un cambio toca `infra/`, `notifications-lambda/`, `pom.xml` o el propio workflow (sección `paths`). Los PRs `#7` (Kubernetes) y `#8` (documentación) se fusionaron sin desplegar nada, y los PRs `#1` a `#5` son anteriores al pipeline de despliegue.
* **Sobre el incidente de la alarma:** el regreso de la alarma a `OK` (~5 min, ver `logs-insights.md`) corresponde a un error provocado en la Lambda ya desplegada, no a un deploy fallido; por eso no se usa como *recovery time*.

---

## 3. Mejora Propuesta y Justificación

### Problema detectado
1. **Entregas concentradas al cierre:** la mayoría de los merges a `main` se acumulan cerca de las fechas de corte, en lotes grandes.
2. **Fallos detectados hasta el CI:** algunos runs de los PRs fallaron por la cobertura de SonarQube o por ajustes de YAML, lo que obligó a subir commits extra de corrección dentro del PR. No llegan a `main`, pero alargan el lead time.

### Mejora propuesta
**Antes de subir cambios, cada integrante corre en su computadora las pruebas (`mvn -B test`), `terraform fmt -check` y `terraform validate`, y los Pull Requests se hacen más pequeños, con un solo cambio cada uno.**

* **Change Lead Time:** al detectar los errores en la máquina del desarrollador, el PR no espera a que un run falle y a que se suba otro commit para corregirlo. Es la métrica que se busca mejorar primero (hoy de 8 a 17 horas).
* **Deployment Frequency:** un PR pequeño y ya validado se revisa y se fusiona más rápido, por lo que se despliega más seguido.
* **Change Fail Rate y Rework Rate:** hoy están en 0 %; la validación local ayuda a mantenerlos así cuando aumente la frecuencia de despliegue.
* **Cómo se verificará:** se recalcularán las métricas al cierre del siguiente sprint con los runs de `infra.yml` en Actions y se compararán contra esta tabla.

*Las métricas se usan para que el equipo se compare contra sí mismo, no como meta ni para compararse con otros equipos (Ley de Goodhart).*
