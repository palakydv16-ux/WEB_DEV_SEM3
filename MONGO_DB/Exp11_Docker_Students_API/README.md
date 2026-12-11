# Experiment 11 – Dockerize Node.js + MongoDB App

## Aim
To dockerize the Students REST API (Node.js + Express + MongoDB), write a Dockerfile, build the image and run it locally.

## Software Used
- Docker Desktop
- Node.js (only for the project code)
- MongoDB (local installation, or the mongo image through docker compose)
- VS Code

## Files
```
Exp11_Docker_Students_API/
├── models/
│   └── Student.js
├── screenshots/
├── .dockerignore
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Changes in the app
The MongoDB url in `server.js` is now taken from the environment variable `MONGO_URL`. If it is not set, the app uses `mongodb://127.0.0.1:27017/studentDB` as before. This is needed because `127.0.0.1` inside a container means the container itself, not the computer.

## Dockerfile steps
1. `FROM node:20-alpine` – base image with Node.js.
2. `WORKDIR /app` – working folder in the container.
3. `COPY package*.json ./` and `RUN npm install` – install the packages.
4. `COPY . .` – copy the project code.
5. `EXPOSE 3000` – the app uses port 3000.
6. `CMD ["npm", "start"]` – start the app.

`.dockerignore` stops `node_modules` and other unwanted files from being copied into the image.

## Method 1: Build and run the image (MongoDB installed on the computer)
Check Docker and keep Docker Desktop running:
```
docker --version
```
Build the image:
```
docker build -t students-api .
docker images
```
Run the container:
```
docker run -d -p 3000:3000 -e MONGO_URL=mongodb://host.docker.internal:27017/studentDB --name students-api-container students-api
```
Check:
```
docker ps
docker logs students-api-container
```
Logs should show "MongoDB connected" and "Server running on http://localhost:3000".
Open Postman and send GET http://localhost:3000/students.

Stop and remove the container:
```
docker stop students-api-container
docker rm students-api-container
```
Note: `host.docker.internal` lets the container reach the MongoDB running on the computer (works on Docker Desktop for Windows/Mac). If the connection fails, use Method 2.

## Method 2: Docker Compose (app + MongoDB containers)
```
docker compose up --build
```
This starts a MongoDB container and the app container together. Test with Postman on http://localhost:3000/students.
Stop everything with:
```
docker compose down
```

## Testing
POST http://localhost:3000/students with body
```
{ "name": "Amit Sharma", "age": 20, "course": "CSE", "city": "Delhi" }
```
then GET http://localhost:3000/students to see the saved student.

## Result
The Node.js + MongoDB app was dockerized. The Docker image was built and the container ran successfully on the local system.
