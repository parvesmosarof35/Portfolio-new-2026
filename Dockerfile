# Base image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all files
COPY . .

# Build the Next.js application
RUN npm run build

# Set port and host
ENV PORT=6556
ENV HOSTNAME="0.0.0.0"
EXPOSE 6556

# Start the application
CMD ["npm", "run", "start"]
