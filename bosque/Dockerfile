FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --chown=node:node *.mjs *.js *.css *.html mounts.png ./
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node","server.mjs"]
