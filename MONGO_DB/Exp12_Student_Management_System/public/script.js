// frontend code for Student Management System

const API = "/api/students";
let editId = null; // id of the student being edited

// get all students and show them in the table
async function loadStudents() {
  const res = await fetch(API);
  const students = await res.json();

  const table = document.getElementById("studentTable");
  table.innerHTML = "";

  for (let i = 0; i < students.length; i++) {
    const s = students[i];
    const row = document.createElement("tr");

    const values = [s.rollNo, s.name, s.age, s.course, s.city || ""];
    for (let j = 0; j < values.length; j++) {
      const cell = document.createElement("td");
      cell.textContent = values[j];
      row.appendChild(cell);
    }

    // edit and delete buttons
    const actionCell = document.createElement("td");

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = function () {
      editStudent(s);
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.onclick = function () {
      deleteStudent(s._id);
    };

    actionCell.appendChild(editBtn);
    actionCell.appendChild(deleteBtn);
    row.appendChild(actionCell);

    table.appendChild(row);
  }

  // show message if there is no student
  document.getElementById("emptyMsg").style.display =
    students.length === 0 ? "block" : "none";
}

// add or update a student
async function saveStudent() {
  const student = {
    rollNo: document.getElementById("rollNo").value,
    name: document.getElementById("name").value,
    age: document.getElementById("age").value,
    course: document.getElementById("course").value,
    city: document.getElementById("city").value
  };

  // simple check
  if (!student.rollNo || !student.name || !student.age || !student.course) {
    alert("Please fill roll no, name, age and course");
    return;
  }

  let url = API;
  let method = "POST";
  if (editId !== null) {
    url = API + "/" + editId;
    method = "PUT";
  }

  const res = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(student)
  });

  if (!res.ok) {
    const data = await res.json();
    alert(data.message);
    return;
  }

  resetForm();
  loadStudents();
}

// put the student data in the form for editing
function editStudent(s) {
  editId = s._id;
  document.getElementById("rollNo").value = s.rollNo;
  document.getElementById("name").value = s.name;
  document.getElementById("age").value = s.age;
  document.getElementById("course").value = s.course;
  document.getElementById("city").value = s.city || "";

  document.getElementById("formTitle").textContent = "Edit Student";
  document.getElementById("saveBtn").textContent = "Update Student";
  document.getElementById("cancelBtn").style.display = "inline";
}

// delete a student
async function deleteStudent(id) {
  if (!confirm("Delete this student?")) {
    return;
  }
  await fetch(API + "/" + id, { method: "DELETE" });
  loadStudents();
}

// clear the form
function resetForm() {
  editId = null;
  document.getElementById("rollNo").value = "";
  document.getElementById("name").value = "";
  document.getElementById("age").value = "";
  document.getElementById("course").value = "";
  document.getElementById("city").value = "";

  document.getElementById("formTitle").textContent = "Add Student";
  document.getElementById("saveBtn").textContent = "Add Student";
  document.getElementById("cancelBtn").style.display = "none";
}

loadStudents();
