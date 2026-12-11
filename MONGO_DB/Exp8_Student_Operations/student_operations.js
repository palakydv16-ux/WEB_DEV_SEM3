// Exp 8: operations on studentDB.students collection
// run: mongosh "mongodb://127.0.0.1:27017" student_operations.js

db = db.getSiblingDB("studentDB");

// clear old records so the file can be run again
db.students.deleteMany({});

// 1. insert 5 student records
db.students.insertMany([
  { rollNo: 101, name: "Amit Sharma", age: 19, course: "CSE", city: "Delhi" },
  { rollNo: 102, name: "Priya Verma", age: 21, course: "IT", city: "Noida" },
  { rollNo: 103, name: "Rahul Gupta", age: 22, course: "CSE", city: "Ghaziabad" },
  { rollNo: 104, name: "Anjali Singh", age: 20, course: "ECE", city: "Lucknow" },
  { rollNo: 105, name: "Vikas Yadav", age: 23, course: "ME", city: "Gurgaon" }
]);
console.log("Students inserted: " + db.students.countDocuments());
console.log(db.students.find().toArray());

// 2. find all students older than 20
console.log("Students older than 20:");
console.log(db.students.find({ age: { $gt: 20 } }).toArray());

// 3. update age of a student using $set (Anjali, rollNo 104)
var updateResult = db.students.updateOne(
  { rollNo: 104 },
  { $set: { age: 21 } }
);
console.log(updateResult);
console.log("After update:");
console.log(db.students.find({ rollNo: 104 }).toArray());

// 4. delete one student (rollNo 101)
var deleteResult = db.students.deleteOne({ rollNo: 101 });
console.log(deleteResult);
console.log("Remaining students: " + db.students.countDocuments());
console.log(db.students.find().toArray());
