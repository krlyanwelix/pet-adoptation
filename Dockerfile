FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY server ./server

ENV NODE_ENV=production
ENV PORT=8080
ENV SERVE_STATIC=false

EXPOSE 8080

CMD ["npm", "run", "start:api"]
