// Q4: Delete employee records
// WARNING: deleteOne() and deleteMany() delete records permanently.
// This file takes a copy of the data first (Employees_backup) and
// restores the original 12 records at the end, so it is safe to run again.
// Run Q1 first. Run: mongosh "mongodb://127.0.0.1:27017" Q4_Delete_Records.js

db = db.getSiblingDB("CompanyDB");

// Employees_backup is created by Q1
if (db.Employees_backup.countDocuments() == 0) {
  console.log("Employees_backup is empty. Please run Q1_Create_Insert.js first.");
  quit();
}

// start with the original data
db.Employees_backup.aggregate([ { $out: "Employees" } ]).toArray();
console.log("Records before delete: " + db.Employees.countDocuments());

// 1. delete one employee using empId (103)
var result1 = db.Employees.deleteOne({ empId: 103 });
console.log("Q4.1 deleteOne:");
console.log(result1);
console.log("Records now: " + db.Employees.countDocuments());

// 2. delete employees earning less than 20000
var result2 = db.Employees.deleteMany({ salary: { $lt: 20000 } });
console.log("Q4.2 deleteMany (salary < 20000):");
console.log(result2);
console.log("Records now: " + db.Employees.countDocuments());

// 3. delete employees of one department (HR)
var result3 = db.Employees.deleteMany({ department: "HR" });
console.log("Q4.3 deleteMany (department HR):");
console.log(result3);
console.log("Records now: " + db.Employees.countDocuments());

// remaining records
console.log("Remaining employees:");
console.log(db.Employees.find().toArray());

// put the original data back for Q5 and Q6
db.Employees_backup.aggregate([ { $out: "Employees" } ]).toArray();
console.log("Original data restored. Total records: " + db.Employees.countDocuments());
