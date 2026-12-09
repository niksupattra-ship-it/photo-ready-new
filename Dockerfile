FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=optional --no-audit --no-fund
COPY . .
RUN node scripts/prepare-vision-assets.mjs && node --check female-adaptive-long-hair-experiment.js && node --check female-adaptive-hair-lab-server.js
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node","female-adaptive-hair-lab-server.js"]
