import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import errorMiddleware from "./src/middleware/errorMiddleware.js";
import notFoundMiddleware from "./src/middleware/notFoundMiddleware.js";
import prisma from "./src/config/prisma.js";
import authRoutes from "./src/routes/authRoutes.js";
import readingRoutes from "./src/routes/readingRoutes.js";
import reportRoutes from "./src/routes/reportRoutes.js";


dotenv.config();

const app=express();

app.use(cors());
app.use(express.json());

app.get("/", (req,res) => {
    res.json({
        message: "Blood Glucose Tracker API is running",
    });
});

app.get("/api/health", async (req, res) => {
    try{
        await prisma.$queryRaw`SELECT 1`;

        res.status(200).json({
            success: true,
            status: "OK",
            message: "Server and database are healthy",
            database: "connected",
        });
    } catch(error) {
        console.error("Database health check failed:", error.message);

        res.status(503).json({
            success: false,
            status: "ERROR",
            message: "Database connection failed",
            database: "disconnected"
        });
    }
});

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);
app.use("/api/reports", reportRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});