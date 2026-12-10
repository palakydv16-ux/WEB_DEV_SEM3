# Experiment 7 – MongoDB Installation and studentDB

## Aim
To install MongoDB locally and create a database named `studentDB` with a collection `students`.

## Software Used
- MongoDB Community Server
- MongoDB Shell (mongosh)
- MongoDB Compass (optional)
- VS Code

## Installation (Windows)
1. Download MongoDB Community Server (MSI) from the official MongoDB website.
2. Run the installer, choose "Complete" and keep "Install MongoDB as a Service" ticked.
3. Install MongoDB Compass when the installer asks (optional).
4. Install MongoDB Shell (mongosh) separately from the MongoDB downloads page if it is not already installed.
5. Open a new terminal and check:
```
mongod --version
mongosh --version
```
The MongoDB service runs on port 27017 by default.

(Another way: MongoDB Atlas can be used instead. Create a free cluster and connect with the connection string.)

## Steps to Create studentDB

### Method 1: Commands in mongosh
```
mongosh
show dbs
use studentDB
db.createCollection("students")
show collections
show dbs
```
A new database only shows in `show dbs` after it has a collection, so `studentDB` appears at the end.

### Method 2: Run the script file
```
mongosh "mongodb://127.0.0.1:27017" create_studentDB.js
```

### Method 3: MongoDB Compass
1. Connect to `mongodb://localhost:27017`.
2. Click "Create Database".
3. Database Name: `studentDB`, Collection Name: `students`.
4. Click Create.

## Folder Structure
```
Exp7_MongoDB_Setup/
├── create_studentDB.js
├── README.md
└── screenshots/
```

## Expected Output
- `mongosh --version` shows the installed version.
- After running the script, the terminal prints the database name `studentDB` and the collection list with `students` in it.
- `show collections` shows `students`.

## Result
MongoDB was installed on the local system and the database `studentDB` with the collection `students` was created.
