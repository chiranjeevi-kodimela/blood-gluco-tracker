import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import errorMiddleware from "./src/middleware/errorMiddleware.js";
import notFoundMiddleware from "./src/middleware/notFoundMiddleware.js";

dotenv.config();

const app=express();

app.use(cors());
app.use(express.json());

app.get("/", (req,res) => {
    res.json({
        message: "Blood Glucode Tracker API is running",
    });
});

app.get("/api/health", (req,res) => {
    res.status(200).json({
        status: "OK",
        message: "Server is healthy",
    });
});

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});