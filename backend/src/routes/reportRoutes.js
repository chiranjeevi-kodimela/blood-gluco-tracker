import express from "express";
import {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport,
} from "../controllers/reportController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router=express.Router();

router.use(authMiddleware);

router.get("/daily", getDailyReport);
router.get("/month-to-date", getMonthToDateReport);
router.get("/monthly", getMonthlyReport);

export default router;