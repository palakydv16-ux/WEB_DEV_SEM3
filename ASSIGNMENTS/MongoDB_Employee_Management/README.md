# MongoDB CRUD – Employee Management System

## Objective
To create a database `CompanyDB` with an `Employees` collection and perform insert, read, update, delete, sorting, filtering and aggregation operations on employee records using MongoDB Shell (mongosh).

## Software Requirements
- MongoDB Community Server (running on port 27017)
- MongoDB Shell (mongosh)
- Visual Studio Code (terminal is used to run the files)

## Database Details
- Database name: `CompanyDB`
- Collection name: `Employees`
- Extra collection: `Employees_backup` (copy of the original data, created by Q1, used by Q3 and Q4 to restore records)
- Fields: `empId`, `empName`, `age`, `department`, `designation`, `salary` (INR), `city`
- Records: 12 employees (empId 101 to 112) in IT, HR, Sales, Finance and Marketing

## Folder Structure
```
MongoDB_Employee_Management/
├── Q1_Create_Insert.js
├── Q2_Read_Records.js
├── Q3_Update_Records.js
├── Q4_Delete_Records.js
├── Q5_Sorting_Filtering.js
├── Q6_Aggregation_Analysis.js
├── README.md
└── screenshots/
```

## How to Run
1. Start the MongoDB server (check that `mongosh "mongodb://127.0.0.1:27017"` connects).
2. Open the `MongoDB_Employee_Management` folder in VS Code.
3. Open the terminal in VS Code (`Ctrl + ~`) and run the files **from inside this folder**.
4. Run Q1 first. After that Q2 to Q6 can be run in any order.

```
mongosh "mongodb://127.0.0.1:27017" Q1_Create_Insert.js
mongosh "mongodb://127.0.0.1:27017" Q2_Read_Records.js
mongosh "mongodb://127.0.0.1:27017" Q3_Update_Records.js
mongosh "mongodb://127.0.0.1:27017" Q4_Delete_Records.js
mongosh "mongodb://127.0.0.1:27017" Q5_Sorting_Filtering.js
mongosh "mongodb://127.0.0.1:27017" Q6_Aggregation_Analysis.js
```

Q1 can be run again at any time. It drops the old data and inserts the 12 records again.

**Important:** delete queries remove records permanently. Q3 and Q4 first copy the original data from `Employees_backup` and restore it again at the end, so Q5 and Q6 always work on the full 12 records. If `Employees_backup` is empty, these files ask you to run Q1 first.

## Questions

**Q1 – Create and Insert.** Switches to CompanyDB, creates the Employees collection, inserts 12 records with `insertMany()`, saves a backup copy and displays all records.
Expected output: all 12 employee records and "Total records: 12".

**Q2 – Read.** Uses `find()` to show all records, IT employees, employees with salary more than 50000 (`$gt`) and employees with designation Manager.
Expected output: 12 records; 3 IT employees (Amit, Vikas, Arjun); 4 employees above 50000 (Priya, Vikas, Suresh, Ritu); 4 Managers (Priya, Vikas, Suresh, Ritu).

**Q3 – Update.** Uses `updateOne()` to change the salary of empId 104 to 42000, the department of empId 112 to Marketing and the designation of empId 112 to Marketing Executive. Uses `updateMany()` with `$mul: 1.1` to increase IT salaries by 10%. The data is restored at the end.
Expected output: matchedCount 1 and modifiedCount 1 for the three updateOne queries; for updateMany matchedCount 3 and modifiedCount 3. IT salaries change from 31000, 62000, 30000 to 34100, 68200, 33000.

**Q4 – Delete.** Uses `deleteOne()` for empId 103, `deleteMany()` for salary less than 20000 (`$lt`) and `deleteMany()` for the HR department. The data is restored at the end.
Expected output: deletedCount 1, then 2 (Neha Kapoor and Aman Tiwari, because Rahul is already deleted), then 2 (Priya Verma and Pooja Mishra). Record count goes 12, 11, 9, 7 and then returns to 12 after the restore.

**Q5 – Sorting and Filtering.** Uses `sort()`, `limit()`, `$gte`, `$lte` and the regular expression `/^A/`.
Expected output: all 12 records from highest salary (Ritu Jain, 70000) to lowest (Aman Tiwari, 15000); top 5 are Ritu, Suresh, Vikas, Priya and Anjali; 8 employees aged 25 to 35; 4 names starting with A (Amit, Anjali, Arjun, Aman).

**Q6 – Aggregation.** Uses `aggregate()` with `$group`, `$avg`, `$max`, `$sum`, `$sort` and `$limit`.
Expected output: average salary 38750; highest salary 70000 (Ritu Jain); department-wise count Finance 2, HR 2, IT 3, Marketing 2, Sales 3; department-wise average salary Finance 54000, HR 41000, IT 41000, Marketing 17000, Sales about 39333.33.

## Screenshots
Save the screenshots of the terminal output in the `screenshots` folder (for example `Q1_output.png`).

## Result
The Employees collection was created in CompanyDB and all CRUD, sorting, filtering and aggregation operations were completed successfully using mongosh.
