# Image de dev et de build : toutes les commandes Node tournent ici
# (docker compose run --rm web npm run build, etc.).
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund
COPY . .
EXPOSE 4321
CMD ["npm", "run", "dev"]
