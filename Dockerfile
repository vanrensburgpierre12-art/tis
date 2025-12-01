FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Set environment variables
ENV PORT=3000
ENV TARGET_URL=https://bigwinner.pro

# Start the server
CMD ["node", "server.js"]
