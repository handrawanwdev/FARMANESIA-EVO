FROM node:18-alpine

WORKDIR /app

# Copy package.json and package-lock.json
COPY ./server/services/schedules/package.json ./
COPY ./server/services/schedules/package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# Copy the rest of the application
COPY ./server/services/schedules ./
COPY ./server/monitoring ./monitoring

# UI environment - red-orange color scheme
ENV COLOR_SCHEME_NAME="red-orange"
ENV COLOR_GRADIENT_FROM="red-600"
ENV COLOR_GRADIENT_TO="orange-500"
ENV COLOR_BORDER="border-red-100"

EXPOSE 4007

CMD ["node", "index.js"]
