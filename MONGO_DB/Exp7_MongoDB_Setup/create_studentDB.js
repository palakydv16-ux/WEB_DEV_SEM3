// Exp 7: create studentDB database and students collection
// run: mongosh "mongodb://127.0.0.1:27017" create_studentDB.js

// switch to studentDB (it is created when we add a collection in it)
db = db.getSiblingDB("studentDB");

// create the students collection
db.createCollection("students");

// check the database and collection
console.log("Current database: " + db.getName());
console.log("Collections in studentDB:");
console.log(db.getCollectionNames());
