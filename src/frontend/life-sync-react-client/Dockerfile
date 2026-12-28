# Stage 1: Build
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .

ENV VITE_APP_API_URL=/api/
RUN npm run build && chmod -R a+rX dist docker

# Stage 2: Serve
FROM nginx/nginx-unprivileged:stable-alpine AS production
ENV NGINX_ENTRYPOINT_LOCAL_RESOLVERS=1
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/docker/nginx /etc/nginx/templates
EXPOSE 8080
USER 101
