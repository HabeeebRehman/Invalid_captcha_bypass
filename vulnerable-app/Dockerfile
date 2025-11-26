FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy application source
COPY server.js ./

# Copy static assets
COPY public ./public

# Expose port
ENV PORT=3000
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]
