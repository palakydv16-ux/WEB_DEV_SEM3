# Experiment 9 – REST API using Express and MongoDB

## Aim
To create a REST API for students using Express and MongoDB.

## Software Used
- Node.js
- MongoDB Community Server (running on port 27017)
- Express and Mongoose
- Postman or Thunder Client (VS Code extension) for testing

## Database Details
- Database: `studentDB`
- Collection: `students` (created by Mongoose as `students`)
- Fields: `name`, `age`, `course`, `city`

## Folder Structure
```
Exp9_Students_REST_API/
├── models/
│   └── Student.js
├── server.js
├── package.json
├── .gitignore
├── README.md
└── screenshots/
```

## How to Run
Start MongoDB first, then in the VS Code terminal:
```
npm install
npm start
```
The terminal should show "MongoDB connected" and "Server running on http://localhost:3000".

## API Routes

| Method | URL | Work |
|--------|-----|------|
| POST | /students | Add a new student |
| GET | /students | Get all students |
| PUT | /students/:id | Update a student by id |
| DELETE | /students/:id | Delete a student by id |

## Testing (Postman / Thunder Client)

1. POST http://localhost:3000/students with JSON body:
```
{
  "name": "Amit Sharma",
  "age": 20,
  "course": "CSE",
  "city": "Delhi"
}
```
Response: status 201 and the new student with an `_id`.

2. GET http://localhost:3000/students
Response: array of all students.

3. PUT http://localhost:3000/students/<id> with body:
```
{
  "age": 21
}
```
Response: the updated student with age 21. Use the `_id` copied from the GET response.

4. DELETE http://localhost:3000/students/<id>
Response: `{ "message": "Student deleted" }`

If the id is not found, the API returns status 404 with "Student not found".

## Result
A REST API with POST, GET, PUT and DELETE routes was created and tested for the students collection using Express and MongoDB.
