# Front da vitrine: compila a SPA (Vite) e serve por nginx, que tambem faz proxy de /api.
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json ./
RUN pnpm install
COPY . .
RUN pnpm build

FROM nginx:alpine AS prod
# O template vira /etc/nginx/conf.d/default.conf no arranque, com BACKEND_HOST/PORT do ambiente.
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
