// Q2: Read employee records
// Run Q1 first. Run: mongosh "mongodb://127.0.0.1:27017" Q2_Read_Records.js

db = db.getSiblingDB("CompanyDB");

// 1. display all employee records
console.log("Q2.1 All employees:");
console.log(db.Employees.find().toArray());

// 2. employees working in IT department
console.log("Q2.2 IT department employees:");
console.log(db.Employees.find({ department: "IT" }).toArray());

// 3. employees earning more than 50000
console.log("Q2.3 Salary more than 50000:");
console.log(db.Employees.find({ salary: { $gt: 50000 } }).toArray());

// 4. employees whose designation is Manager
console.log("Q2.4 Managers:");
console.log(db.Employees.find({ designation: "Manager" }).toArray());
