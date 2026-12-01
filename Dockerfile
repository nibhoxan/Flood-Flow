# Flood Flow: build the Vite site, then serve it with nginx.
# The Supabase keys are read from your .env file at build time (see README).
#   docker build -t flood-flow .
#   docker run -d -p 8080:80 --name flood-flow flood-flow    -> http://localhost:8080

# ---- 1. Build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN test -f .env || (echo 'Missing .env file with your Supabase keys. See README.' && exit 1)
RUN npm run build

# ---- 2. Serve ----
FROM nginx:1.27-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
CMD ["nginx", "-g", "daemon off;"]
