import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    createReading,
    getReadings,
    updateReading,
    deleteReading,
} from "../controllers/readingController.js";

const router = express.Router();

router.use(authMiddleware);

router.route("/")
    .post(createReading)
    .get(getReadings);

router.route("/:id")
    .put(updateReading)
    .delete(deleteReading);

export default router;
