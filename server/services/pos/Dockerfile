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
ENV GRADIENT_FROM=red-500
ENV GRADIENT_TO=orange-400

# Expose port for POS Service
EXPOSE 4005

# Start POS Service
CMD ["node", "index.js"]
