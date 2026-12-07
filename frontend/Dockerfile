# Etapa 1: compilar la SPA
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etapa 2: servir con nginx
FROM nginx:alpine
# nginx:alpine procesa con envsubst las plantillas de /etc/nginx/templates/
# y genera /etc/nginx/conf.d/default.conf al arrancar.
ENV API_URL=http://host.docker.internal:8080
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
