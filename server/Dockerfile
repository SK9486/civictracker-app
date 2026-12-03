
FROM node:20-bookworm-slim

WORKDIR /app

# Install dependencies required by the backend
COPY server/package*.json ./
RUN npm install --omit=dev

# Copy backend source code
COPY server/ ./

EXPOSE 5000

CMD ["npm", "start"]
