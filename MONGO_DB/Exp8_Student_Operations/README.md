# Experiment 8 – Operations on studentDB.students

## Aim
To perform insert, find, update and delete operations on the `students` collection of `studentDB`.

## Software Used
- MongoDB Community Server
- MongoDB Shell (mongosh)
- VS Code

## Database Details
- Database: `studentDB`
- Collection: `students`
- Fields: `rollNo`, `name`, `age`, `course`, `city`

## How to Run
Start MongoDB, open the terminal inside this folder and run:
```
mongosh "mongodb://127.0.0.1:27017" student_operations.js
```
The file deletes old records at the start, so it can be run again.

## Operations
1. Insert 5 student records using `insertMany()`.
2. Find students older than 20 using `find({ age: { $gt: 20 } })`.
3. Update the age of Anjali Singh (rollNo 104) from 20 to 21 using `updateOne()` and `$set`.
4. Delete one student (rollNo 101) using `deleteOne()`.

## Expected Output
- Insert: "Students inserted: 5" and all 5 records.
- Age more than 20: Priya Verma (21), Rahul Gupta (22) and Vikas Yadav (23).
- Update: matchedCount 1 and modifiedCount 1, and Anjali's age shows 21.
- Delete: deletedCount 1 and "Remaining students: 4" (Priya, Rahul, Anjali, Vikas).

## Folder Structure
```
Exp8_Student_Operations/
├── student_operations.js
├── README.md
└── screenshots/
```

## Result
Insert, find, update and delete operations were done successfully on the students collection of studentDB.
