FROM node:20-slim

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
COPY src ./src
COPY tsconfig.json ./

RUN npx prisma generate && npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["sh", "-c", "if [ -n \"$DIRECT_URL\" ]; then DATABASE_URL=\"$DIRECT_URL\" npx prisma migrate deploy; else npx prisma migrate deploy; fi && node dist/index.js"]
