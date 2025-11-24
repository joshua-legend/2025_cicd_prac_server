require("dotenv").config();
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Health check endpoint
app.get("/healthz", (req, res) => {
  res.json({ status: "ok" });
});

// Welcome endpoint
app.get("/welcome", (req, res) => {
  res.send("Hello, CI/CD World!");
});

// 간단한 GET endpoint 1
app.get("/ping", (req, res) => {
  res.send("pong");
});

// 간단한 GET endpoint 2
app.get("/time", (req, res) => {
  res.json({ time: new Date().toISOString() });
});

// 간단한 GET endpoint 3
app.get("/greet/:name", (req, res) => {
  const name = req.params.name;
  res.send(`Hello, ${name}!`);
});

// 간단한 GET endpoint 4
app.get("/goodbye", (req, res) => {
  res.send("Goodbye, CI/CD World!");
});

// Echo endpoint
app.post("/echo", (req, res) => {
  res.json(req.body);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
