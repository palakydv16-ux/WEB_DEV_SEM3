// Q6: Employee data analysis using aggregation
// Run Q1 first. Run: mongosh "mongodb://127.0.0.1:27017" Q6_Aggregation_Analysis.js

db = db.getSiblingDB("CompanyDB");

// 1. average salary of all employees
console.log("Q6.1 Average salary:");
console.log(db.Employees.aggregate([
  { $group: { _id: null, averageSalary: { $avg: "$salary" } } }
]).toArray());

// 2. highest paid employee
// highest salary value using $max
console.log("Q6.2 Highest salary:");
console.log(db.Employees.aggregate([
  { $group: { _id: null, highestSalary: { $max: "$salary" } } }
]).toArray());

// full details of the highest paid employee using $sort and $limit
console.log("Q6.2 Highest paid employee details:");
console.log(db.Employees.aggregate([
  { $sort: { salary: -1 } },
  { $limit: 1 }
]).toArray());

// 3. department-wise employee count
console.log("Q6.3 Employees in each department:");
console.log(db.Employees.aggregate([
  { $group: { _id: "$department", totalEmployees: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]).toArray());

// 4. department-wise average salary
console.log("Q6.4 Average salary of each department:");
console.log(db.Employees.aggregate([
  { $group: { _id: "$department", avgSalary: { $avg: "$salary" } } },
  { $sort: { _id: 1 } }
]).toArray());
