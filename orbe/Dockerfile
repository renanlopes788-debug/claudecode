# ORBE — demo/test deployment image (API + built front end on one port).
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# VITE_DEMO=1 shows the demo accounts on the login screen.
RUN VITE_DEMO=1 npm run build && npm prune --omit=dev
ENV NODE_ENV=production \
    DEMO_MODE=1 \
    PORT=10000
EXPOSE 10000
CMD ["node", "--no-warnings", "server/index.js"]
