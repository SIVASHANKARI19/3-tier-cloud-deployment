const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

/* =========================
   MIDDLEWARE
========================= */
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

/* =========================
   MYSQL CONNECTION
   (Update values if needed)
========================= */
const db = mysql.createConnection({
  host: "project-db.cluster-cmpuwuo4cs2o.us-east-1.rds.amazonaws.com",
  user: "admin",
  password: "9080141427",
  database: "tododb",
});

db.connect((err) => {
  if (err) {
    console.error("DB connection failed:", err);
    return;
  }
  console.log("Connected to MySQL");
});

/* =========================
   HOME PAGE (UI)
========================= */
app.get("/", (req, res) => {
  db.query("SELECT * FROM tasks", (err, results) => {
    if (err) {
      return res.send("Error fetching tasks");
    }

    let taskList = results
      .map(
        (t) => `
        <li>
          ${t.task}
          <a href="/delete/${t.id}">❌</a>
        </li>
      `
      )
      .join("");

    res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Todo App</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background: #f4f6f8;
      display: flex;
      justify-content: center;
      padding-top: 50px;
    }
    .container {
      background: #fff;
      width: 400px;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }
    h2 {
      text-align: center;
      color: #333;
    }
    form {
      display: flex;
      gap: 10px;
    }
    input {
      flex: 1;
      padding: 8px;
      border-radius: 5px;
      border: 1px solid #ccc;
    }
    button {
      padding: 8px 15px;
      border: none;
      background: #007bff;
      color: white;
      border-radius: 5px;
      cursor: pointer;
    }
    button:hover {
      background: #0056b3;
    }
    ul {
      list-style: none;
      padding: 0;
      margin-top: 20px;
    }
    li {
      background: #f1f1f1;
      padding: 10px;
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
      border-radius: 5px;
    }
    a {
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="container">
    <h2>📝 Todo List</h2>
    <form method="POST" action="/add">
      <input name="task" placeholder="Enter new task" required />
      <button>Add</button>
    </form>
    <ul>
      ${taskList}
    </ul>
  </div>
</body>
</html>
    `);
  });
});

/* =========================
   ADD TASK
========================= */
app.post("/add", (req, res) => {
  const task = req.body.task;
  db.query("INSERT INTO tasks (task) VALUES (?)", [task], () => {
    res.redirect("/");
  });
});

/* =========================
   DELETE TASK
========================= */
app.get("/delete/:id", (req, res) => {
  db.query("DELETE FROM tasks WHERE id = ?", [req.params.id], () => {
    res.redirect("/");
  });
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Todo app running on port ${PORT}`);
});
