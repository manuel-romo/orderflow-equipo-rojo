# OrderFlow · Frontend

SPA en React 18 + Vite para `orders-api`. Todas las llamadas usan rutas relativas (`/api/...`, `/actuator/...`) y un proxy (Vite en desarrollo, nginx en Docker) las reenvía al backend, así que no se necesita CORS.

## Requisitos

- Node.js 20 y npm
- `orders-api` corriendo (local, Docker o Minikube)
- Docker, solo si quieres construir la imagen

## Contra el backend local

```bash
mvn -pl orders-api spring-boot:run   # en la raíz del repo
cd frontend
npm install
npm run dev                          # abre http://localhost:5173
```

Por defecto el proxy apunta a `http://localhost:8080`.

## Contra Minikube

```bash
minikube service orders-api --url    # copia la URL (deja esta terminal abierta si usas el driver docker)
cd frontend
VITE_API_TARGET=<url de minikube service> npm run dev
```

## Con Docker

```bash
cd frontend
docker build -t orderflow-frontend .
docker run --rm -p 3000:80 --add-host=host.docker.internal:host-gateway orderflow-frontend
# abre http://localhost:3000
```

Por defecto nginx envía `/api/` y `/actuator/` a `http://host.docker.internal:8080`. En Docker Desktop (Windows/macOS) `--add-host` es opcional; en Linux es necesario. Para otro backend:

```bash
docker run --rm -p 3000:80 -e API_URL=http://otro-host:8080 orderflow-frontend
```
