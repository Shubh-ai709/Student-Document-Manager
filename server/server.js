
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const documentRoutes = require("./routes/documentRoutes");

const express = require("express");
const cors = require("cors");

const app = express();
connectDB();

app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/documents", documentRoutes);

const PORT = 5000;

app.get("/",(req, res) => {
    res.send("Student Document Manager API is running");
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});