# Experiment 12 – Student Management System

## Aim
To create a Student Management System using Node.js, Express and MongoDB, with a simple web page to add, view, update and delete students.

## Software Used
- Node.js
- MongoDB Community Server (port 27017)
- Express and Mongoose
- VS Code and a web browser

## Features
- Add a new student
- View all students in a table
- Edit a student
- Delete a student
- Roll number must be unique

## Database Details
- Database: `studentDB`
- Collection: `students`
- Fields: `rollNo`, `name`, `age`, `course`, `city`

## Folder Structure
```
Exp12_Student_Management_System/
├── models/
│   └── Student.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── screenshots/
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## How to Run
Start MongoDB, then in the VS Code terminal:
```
npm install
npm start
```
Open http://localhost:3000 in the browser.

## API Routes

| Method | URL | Work |
|--------|-----|------|
| POST | /api/students | Add a student |
| GET | /api/students | Get all students |
| PUT | /api/students/:id | Update a student |
| DELETE | /api/students/:id | Delete a student |

## Working
- The page (`public/index.html`) uses `script.js` and `fetch()` to call the API.
- `server.js` handles the routes and uses the `Student` model to read and write data in MongoDB.
- Adding a roll number that already exists shows the message "Roll number already exists".

## Result
The Student Management System was created and the add, view, edit and delete operations worked on the students collection in MongoDB.
