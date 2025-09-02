# Gunakan Node.js LTS
FROM node:20-alpine

# Set working dir
WORKDIR /app

# Copy package.json & install deps
COPY package*.json ./
RUN npm install --production

# Copy source code
COPY . .

# Expose port (ubah sesuai service)
EXPOSE 3000

# Start service
CMD ["node", "app.js"]
