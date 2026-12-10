// Q3: Update employee records
// Run Q1 first. Run: mongosh "mongodb://127.0.0.1:27017" Q3_Update_Records.js

db = db.getSiblingDB("CompanyDB");

// Employees_backup is created by Q1
if (db.Employees_backup.countDocuments() == 0) {
  console.log("Employees_backup is empty. Please run Q1_Create_Insert.js first.");
  quit();
}

// start with the original data
db.Employees_backup.aggregate([ { $out: "Employees" } ]).toArray();

// 1. update salary of one employee (empId 104)
console.log("Q3.1 Before:");
console.log(db.Employees.find({ empId: 104 }).toArray());
var result1 = db.Employees.updateOne(
  { empId: 104 },
  { $set: { salary: 42000 } }
);
console.log(result1);
console.log("Q3.1 After:");
console.log(db.Employees.find({ empId: 104 }).toArray());

// 2. change department of one employee (empId 112)
console.log("Q3.2 Before:");
console.log(db.Employees.find({ empId: 112 }).toArray());
var result2 = db.Employees.updateOne(
  { empId: 112 },
  { $set: { department: "Marketing" } }
);
console.log(result2);
console.log("Q3.2 After:");
console.log(db.Employees.find({ empId: 112 }).toArray());

// 3. update designation of one employee (empId 112)
var result3 = db.Employees.updateOne(
  { empId: 112 },
  { $set: { designation: "Marketing Executive" } }
);
console.log(result3);
console.log("Q3.3 After:");
console.log(db.Employees.find({ empId: 112 }).toArray());

// 4. increase salary of all IT employees by 10%
console.log("Q3.4 IT employees before:");
console.log(db.Employees.find({ department: "IT" }).toArray());
var result4 = db.Employees.updateMany(
  { department: "IT" },
  { $mul: { salary: 1.1 } }
);
console.log(result4);
console.log("Q3.4 IT employees after:");
console.log(db.Employees.find({ department: "IT" }).toArray());

// put the original data back so Q4, Q5 and Q6 work on the same records
db.Employees_backup.aggregate([ { $out: "Employees" } ]).toArray();
console.log("Original data restored. Total records: " + db.Employees.countDocuments());
