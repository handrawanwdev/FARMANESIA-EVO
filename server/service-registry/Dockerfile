FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies
COPY package*.json ./
RUN npm install

# Bundle app source
COPY . .

# Expose port for Service Registry
EXPOSE 8500

# Start Service Registry
CMD ["node", "index.js"]
