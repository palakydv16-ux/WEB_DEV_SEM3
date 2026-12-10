// Q1: Create database, collection and insert employee records
// Run: mongosh "mongodb://127.0.0.1:27017" Q1_Create_Insert.js

// switch to CompanyDB
db = db.getSiblingDB("CompanyDB");

// delete old data so this file can be run again and again
db.Employees.drop();
db.Employees_backup.drop();

// create the Employees collection
db.createCollection("Employees");

// insert 12 employee records
db.Employees.insertMany([
  { empId: 101, empName: "Amit Sharma", age: 28, department: "IT",
    designation: "Developer", salary: 31000, city: "Delhi" },
  { empId: 102, empName: "Priya Verma", age: 32, department: "HR",
    designation: "Manager", salary: 60000, city: "Noida" },
  { empId: 103, empName: "Rahul Gupta", age: 26, department: "Sales",
    designation: "Sales Executive", salary: 18000, city: "Ghaziabad" },
  { empId: 104, empName: "Anjali Singh", age: 29, department: "Finance",
    designation: "Accountant", salary: 38000, city: "Lucknow" },
  { empId: 105, empName: "Vikas Yadav", age: 35, department: "IT",
    designation: "Manager", salary: 62000, city: "Gurgaon" },
  { empId: 106, empName: "Neha Kapoor", age: 24, department: "Marketing",
    designation: "Marketing Executive", salary: 19000, city: "Delhi" },
  { empId: 107, empName: "Arjun Mehta", age: 31, department: "IT",
    designation: "Developer", salary: 30000, city: "Noida" },
  { empId: 108, empName: "Suresh Kumar", age: 40, department: "Sales",
    designation: "Manager", salary: 68000, city: "Meerut" },
  { empId: 109, empName: "Pooja Mishra", age: 27, department: "HR",
    designation: "HR Executive", salary: 22000, city: "Kanpur" },
  { empId: 110, empName: "Aman Tiwari", age: 23, department: "Marketing",
    designation: "Intern", salary: 15000, city: "Ghaziabad" },
  { empId: 111, empName: "Ritu Jain", age: 34, department: "Finance",
    designation: "Manager", salary: 70000, city: "Delhi" },
  { empId: 112, empName: "Deepak Chauhan", age: 45, department: "Sales",
    designation: "Sales Executive", salary: 32000, city: "Agra" }
]);

// keep a copy of the original data
// (Q3 and Q4 use this copy to get the records back)
db.Employees.aggregate([ { $out: "Employees_backup" } ]).toArray();

// display all records
console.log("All employee records:");
console.log(db.Employees.find().toArray());
console.log("Total records: " + db.Employees.countDocuments());
