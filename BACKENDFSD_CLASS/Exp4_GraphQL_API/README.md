# Experiment 4 – Basic GraphQL API

## Objective
To set up a basic GraphQL API using Express and express-graphql.

## Requirements
- Node.js
- VS Code

## Setup and Run
```
npm install
npm start
```
Open http://localhost:4000/graphql in the browser. The GraphiQL page opens and queries can be written there.

## Folder Structure
```
Exp4_GraphQL_API/
├── server.js
├── package.json
├── .gitignore
├── README.md
└── screenshots/
```

## Queries to Test

Hello query:
```
{
  hello
}
```

Get all students:
```
{
  students {
    id
    name
    age
    course
  }
}
```

Get one student by id:
```
{
  student(id: 2) {
    name
    course
  }
}
```

Add a student (mutation):
```
mutation {
  addStudent(name: "Neha Kapoor", age: 20, course: "CSE") {
    id
    name
    age
    course
  }
}
```

## Result
A GraphQL API was created with queries to read students and a mutation to add a student.
