FROM node:20-alpine

WORKDIR /usr/src/app

# Install dependencies (none right now, but keeps layer for future packages)
COPY package.json ./
RUN npm install --only=production --ignore-scripts

# Copy application source
COPY server.js ./server.js
COPY src ./src

EXPOSE 8080

CMD ["npm", "start"]
