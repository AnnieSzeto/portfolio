FROM node:lts
WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Use yarn instead
RUN corepack enable && yarn install

# Copy source
COPY . .

# Build
RUN yarn build

# Runtime
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080

CMD ["node", "./dist/server/entry.mjs"]