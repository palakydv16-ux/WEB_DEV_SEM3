# Dockerfile for Students REST API
FROM node:20-alpine

# working folder inside the container
WORKDIR /app

# copy package files and install packages first
COPY package*.json ./
RUN npm install

# copy the rest of the code
COPY . .

# app runs on port 3000
EXPOSE 3000

CMD ["npm", "start"]
