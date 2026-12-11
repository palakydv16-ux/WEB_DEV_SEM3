# Students REST API

A simple REST API built with Node.js, Express and MongoDB (Mongoose) to manage student records.
Made for Experiment 10 – pushing a MongoDB + Express project to GitHub.

## Features
- Add a new student
- Get all students
- Update a student by id
- Delete a student by id

## Tech Used
- Node.js
- Express.js
- MongoDB with Mongoose

## Folder Structure
```
students-rest-api/
├── models/
│   └── Student.js
├── screenshots/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Setup
1. Install Node.js and MongoDB Community Server. Start MongoDB (port 27017).
2. Clone the repository:
```
git clone https://github.com/YOUR_USERNAME/students-rest-api.git
cd students-rest-api
```
3. Install the packages and start the server:
```
npm install
npm start
```
The terminal shows "MongoDB connected" and "Server running on http://localhost:3000".

The database used is `studentDB` and the collection is `students`.

## API Routes

| Method | URL | Work |
|--------|-----|------|
| POST | /students | Add a new student |
| GET | /students | Get all students |
| PUT | /students/:id | Update a student by id |
| DELETE | /students/:id | Delete a student by id |

## Sample Request
POST http://localhost:3000/students
```
{
  "name": "Amit Sharma",
  "age": 20,
  "course": "CSE",
  "city": "Delhi"
}
```
The API replies with status 201 and the saved student (with an `_id`).

For PUT and DELETE, use the `_id` from the GET response in the URL, for example `/students/<id>`.
If the id is not found the API returns 404 with "Student not found".

## Testing
Routes were tested using Postman / Thunder Client. Screenshots are in the `screenshots` folder.

## .gitignore
`node_modules` and `.env` are not pushed to GitHub. Run `npm install` after cloning.
