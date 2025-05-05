FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Bundle app source
COPY . .

# Set environment variables for red-orange color scheme
ENV COLOR_SCHEME=red-orange
ENV GRADIENT_FROM=red-600
ENV GRADIENT_TO=orange-500

# Expose port for Inventory Service
EXPOSE 4002

# Start Inventory Service
CMD ["node", "index.js"]
