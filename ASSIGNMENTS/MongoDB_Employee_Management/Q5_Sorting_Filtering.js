// Q5: Sorting and filtering
// Run Q1 first. Run: mongosh "mongodb://127.0.0.1:27017" Q5_Sorting_Filtering.js

db = db.getSiblingDB("CompanyDB");

// 1. employees in descending order of salary
console.log("Q5.1 Salary high to low:");
console.log(db.Employees.find().sort({ salary: -1 }).toArray());

// 2. top 5 highest paid employees
console.log("Q5.2 Top 5 highest paid:");
console.log(db.Employees.find().sort({ salary: -1 }).limit(5).toArray());

// 3. employees aged between 25 and 35
console.log("Q5.3 Age between 25 and 35:");
console.log(db.Employees.find({ age: { $gte: 25, $lte: 35 } }).toArray());

// 4. employees whose name starts with A
console.log("Q5.4 Name starts with A:");
console.log(db.Employees.find({ empName: /^A/ }).toArray());
