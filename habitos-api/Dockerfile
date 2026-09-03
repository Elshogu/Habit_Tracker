# Etapa de compilación
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig*.json nest-cli.json ./
COPY src ./src

RUN npm run build

# Etapa de ejecución: sin devDependencies y sin código fuente
FROM node:22-alpine AS runtime

ENV NODE_ENV=production

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist

# No correr como root dentro del contenedor
USER node

EXPOSE 5001

CMD ["node", "dist/main"]
