// Experiment 4: Basic GraphQL API using express-graphql

const express = require("express");
const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

const app = express();

// sample data (stored in an array)
const students = [
  { id: 1, name: "Amit Sharma", age: 20, course: "CSE" },
  { id: 2, name: "Priya Verma", age: 21, course: "IT" },
  { id: 3, name: "Rahul Gupta", age: 19, course: "CSE" },
  { id: 4, name: "Anjali Singh", age: 22, course: "ECE" }
];

// schema
const schema = buildSchema(`
  type Student {
    id: Int
    name: String
    age: Int
    course: String
  }

  type Query {
    hello: String
    students: [Student]
    student(id: Int!): Student
  }

  type Mutation {
    addStudent(name: String!, age: Int!, course: String!): Student
  }
`);

// resolvers
const root = {
  hello: () => {
    return "Hello World from GraphQL";
  },

  // get all students
  students: () => {
    return students;
  },

  // get one student by id
  student: (args) => {
    return students.find((s) => s.id === args.id);
  },

  // add a new student
  addStudent: (args) => {
    const newStudent = {
      id: students.length + 1,
      name: args.name,
      age: args.age,
      course: args.course
    };
    students.push(newStudent);
    return newStudent;
  }
};

// graphql endpoint (graphiql: true gives the browser testing page)
app.use(
  "/graphql",
  graphqlHTTP({
    schema: schema,
    rootValue: root,
    graphiql: true
  })
);

const PORT = 4000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT + "/graphql");
});
