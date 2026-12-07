# Prompt utilizado para generar el frontend

El frontend de `frontend/` y el workflow `.github/workflows/frontend.yml` se generaron con inteligencia artificial a partir del siguiente prompt. Después se revisaron, probaron y ajustaron por el equipo (por ejemplo, se agregó `--ignore-scripts` a `npm ci` por una observación de SonarQube Cloud).

---

Actúa como desarrollador frontend senior. Genera, en una sola respuesta y sin solicitar aclaraciones, el frontend completo del sistema llamado OrderFlow, que se pueda ejecutar con `npm install && npm run dev`. Entrega cada archivo completo con su ruta; no omitas código ni uses puntos suspensivos "...".

Contexto del proyecto:

OrderFlow es un proyecto escolar de DevOps, que utiliza Maven y Java 21. El backend, llamado `orders-api` utiliza Spring Boot 3, guarda los pedidos en memoria y corre en la dirección `http://localhost:8080`; local con `mvn -pl orders-api spring-boot:run`, en Docker con `docker compose up`, o en Minikube con `minikube service orders-api --url`. El backend no tiene CORS habilitado y esto no se debe modificar. Todo lo que generes va dentro de una carpeta nueva `frontend/` en la raíz del repo; no consideres ningún otro archivo, únicamente el workflow de CI indicado abajo.

Contrato de la API (no debes inventar nuevos endpoints ni campos):

* `GET /actuator/health` responde `200 {"status":"UP"}`.
* `GET /api/orders` responde `200` con un arreglo de pedidos que está vacío al iniciar.
* `GET /api/orders/{id}` responde `200` con un pedido o `404` sin cuerpo si no existe
* `POST /api/orders` con `Content-Type: application/json` y cuerpo `{"customerId": "team-demo", "total": 150.00}`
* `201` con el pedido creado
* `400` con un mensaje en texto plano, no JSON: `customerId required` o `total must be positive`
* Pedido: `{"id": 1001, "customerId": "team-demo", "total": 150.00, "status": "CREATED"}`; `id` es numérico y secuencial desde 1001; `status` es `CREATED`, `CONFIRMED` o `CANCELLED`.

Stack y restricciones:

* React 18 + Vite, JavaScript sin TypeScript, `fetch` nativo, CSS propio en un solo archivo. Sin frameworks como Tailwind, sin librerías de componentes, sin router ni gestor de estado. Que tenga pocas dependencias.
* Para evitar CORS, todas las llamadas usan rutas relativas (`/api/...`, `/actuator/...`). En desarrollo, `vite.config.js` las redirige con `server.proxy` al destino de la variable `VITE_API_TARGET`, que por defecto es `http://localhost:8080`, así se puede referenciar a Minikube sin modificar código.
* Centraliza las llamadas en `src/api.js`, que lea el error como texto cuando la respuesta no sea OK y lo lance como `Error` con ese mensaje.
* Toda la interfaz en español. Montos en pesos mexicanos con `Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN'})`.

Pantalla, debe ser una sola página:

1. Encabezado "OrderFlow · Equipo Rojo" con un indicador de salud del backend (verde "API en línea" / rojo "API sin conexión") que consulta `/actuator/health` al cargar y cada 10 segundos.
2. Formulario "Nuevo pedido": `customerId` (texto, obligatorio) y `total` (número > 0, dos decimales). Valida en el cliente, deshabilita el botón mientras envía, muestra el mensaje de éxito con el id creado y, si el backend responde 400, muestra su texto tal cual.
3. Tabla "Pedidos": id, cliente, total y estado con una etiqueta de color por estado. Botón "Actualizar", estado de carga, mensaje cuando no hay pedidos, y la lista se refresca sola después de crear un pedido.
4. Buscar por id: campo numérico que llama a `GET /api/orders/{id}` y muestra el pedido o "No existe el pedido {id}" si responde 404.
5. Un aviso discreto: "Los pedidos viven en memoria: se pierden al reiniciar orders-api y, en Kubernetes, cada réplica tiene su propia lista."

Diseño limpio y responsivo (sirve en laptop y celular), accesible (labels en los inputs, contraste suficiente), sin imágenes externas.

Entregables:

* `frontend/Dockerfile` multi-stage: `node:20-alpine` hace `npm ci && npm run build` y `nginx:alpine` sirve `dist/`. Incluye `frontend/nginx.conf` (como plantilla en `/etc/nginx/templates/`) que sirve la SPA y hace proxy de `/api/` y `/actuator/` a `${API_URL}`, con `API_URL=http://host.docker.internal:8080` por defecto. Agrega `.dockerignore`.
* `.github/workflows/frontend.yml`: en cada pull request y push a `main` que toque `frontend/**`, corre `npm ci` y `npm run build` en `frontend/` con Node 20.
* `frontend/README.md` corto: requisitos, cómo correrlo contra el backend local, contra Minikube (`VITE_API_TARGET=<url de minikube service> npm run dev`) y con Docker (`docker build` + `docker run -p 3000:80`).

Al final, lista los comandos exactos para probarlo de punta a punta y explica en 5 líneas cómo el frontend se conecta al backend sin CORS.
