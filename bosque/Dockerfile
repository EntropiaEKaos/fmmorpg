FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --chown=node:node *.mjs *.js *.css *.html mounts.png ./
USER node
EXPOSE 3000
CMD ["node","server.mjs"]
