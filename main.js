const express = require("express");
const fs = require("fs");
const app = express();
const PORT = 3000;
const FILE_PATH = "./users.json";

app.use(express.json());

const readData = () => JSON.parse(fs.readFileSync(FILE_PATH, "utf-8"));
const writeData = (data) =>
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2));

// 1. Create a new user (POST /user)
app.post("/user", (req, res, next) => {
  const { id, name, email, age } = req.body;
  const users = readData();

  if (users.find((u) => u.email === email)) {
    return res.status(400).send("Email already exists.");
  }

  users.push({ id, name, email, age });
  writeData(users);
  res.status(201).send("User added successfully.");
});

app.patch("/user/:id", (req, res, next) => {
  const { id } = req.params;
  const { name, age, email } = req.body;
  let users = readData();
  const index = users.findIndex((u) => u.id == id);

  if (index === -1) return res.status(404).send("User not found.");

  users[index] = { ...users[index], ...req.body };
  writeData(users);
  res.send("User updated.");
});

app.delete("/user/:id?", (req, res, next) => {
  const id = req.params.id || req.body.id;
  let users = readData();
  const newUsers = users.filter((u) => u.id != id);

  if (users.length === newUsers.length)
    return res.status(404).send("User not found.");

  writeData(newUsers);
  res.send("User deleted.");
});

app.get("/user/getByName", (req, res, next) => {
  const { name } = req.query;
  const users = readData();
  const user = users.find((u) => u.name.toLowerCase() === name.toLowerCase());

  user ? res.json(user) : res.status(404).send("User not found.");
});

app.get("/user", (req, res, next) => {
  res.json(readData());
});

app.get("/user/filter", (req, res) => {
  const { minAge } = req.query;
  const users = readData();
  const filtered = users.filter((u) => u.age >= parseInt(minAge));
  res.json(filtered);
});

app.get("/user/:id", (req, res, next) => {
  const { id } = req.params;
  const users = readData();

  // Using == to allow string/number comparison
  const user = users.find((u) => u.id == id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
