import prisma from "../config/prisma.js";

import {
    isValidDate,
    isFutureDate,
    isValidReadingValue,
    isValidSlot,
} from "../utils/readingValidation.js";

const SLOT_LABELS = {
    MORNING: "Morning",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner",
};

const duplicateReadingMessage = (slot) => {
    const label = SLOT_LABELS[slot];
    const article = label?.startsWith("After") ? "an" : "a";

    return label
        ? `You already have ${article} ${label} reading for this date.`
        : "A reading already exists for this date and slot.";
};

export const createReading = async (req, res, next) => {
    const { date, slot, value} = req.body;

    try {
            if(!date || !slot) {
                return res.status(400).json({
                    success: false,
                    message: "Date and slot are required.",
                });
            }

            if(value === undefined || value === null || value === "") {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a glucose value.",
                });
            }

            if(!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Date must be in YYYY-MM-DD format",
                });
            }

            if(isFutureDate(date)) {
                return res.status(400).json({
                    success: false,
                    message : "Date cannot be in the future.",
                });
            }

            if(!isValidSlot(slot)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid reading slot",
                });
            }

            if(!isValidReadingValue(value)) {
                return res.status(400).json({
                    success: false,
                    message: "Value must be between 40 and 600 mg/dl.",
                });
            }

            const readingDate = new Date(`${date}T00:00:00.000Z`);
            const dailyReadingCount = await prisma.reading.count({
                where: {
                    userId: req.user.userId,
                    date: readingDate,
                },
            });

            if(dailyReadingCount >= 4) {
                return res.status(400).json({
                    success: false,
                    message: "You can add only 4 readings per day.",
                });
            }

            const reading= await prisma.reading.create({
                data: {
                    userId: req.user.userId,
                    date: readingDate,
                    slot,
                    value,
                },
            });

            return res.status(201).json({
                success: true,
                message: "Reading created successfully",
                reading,
            });
    }catch(error) {
        if(error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: duplicateReadingMessage(req.body.slot),
            });
        }

        next(error);
    }
};

export const getReadings = async (req, res, next) => {
    try{
        const {date, from, to} = req.query;

        const where = {
            userId: req.user.userId,
        };

        if(date) {
            if(!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date format. use YYYY-MM-DD",
                });
            }
            where.date = new Date(`${date}T00:00:00.000Z`);
        } else if (from || to) {
            if(from && !isValidDate(from)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid from date",
                });
            }

            if(to && !isValidDate(to)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid to date",
                });
            }

            where.date={};

            if(from) {
                where.date.gte=new Date(`${from}T00:00:00.000Z`);
            }
            if(to) {
                where.date.lte=new Date(`${to}T00:00:00.000Z`);
            }
        }

        const readings = await prisma.reading.findMany({
            where,
            orderBy: [
                {date: "desc"},
                {createdAt: "asc"},
            ],
        });

        return res.status(200).json({
            success: true,
            count: readings.length,
            readings,
        });
    }catch(error) {
        next(error);
    }
};


export const updateReading = async (req, res, next) => {
    let conflictingSlot = req.body.slot;

    try{
        const {id} = req.params;
        const{date, slot, value} = req.body;

        if(date === undefined && slot === undefined && value === undefined) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required to update",
            });
        }

        const existingReading=await prisma.reading.findFirst({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if(!existingReading) {
            return res.status(404).json({
                success: false,
                message: "Reading not found",
            });
        }

        conflictingSlot = slot ?? existingReading.slot;
        const data={};

        if(date !== undefined){
            if(!isValidDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Date must be in YYYY-MM-DD format",
                });
            }

            if(isFutureDate(date)) {
                return res.status(400).json({
                    success: false,
                    message: "Date cannot be in the future.",
                });
            }
            data.date=new Date(`${date}T00:00:00.000Z`);
        }
        
        if(slot !== undefined) {
            if(!isValidSlot(slot)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid reading slot",
                });
            }
            data.slot=slot;
        }

        if(value!== undefined) {
            if(!isValidReadingValue(value)) {
                return res.status(400).json({
                    success: false,
                    message: "Value must be between 40 and 600 mg/dl.",
                });
            }
            
            data.value=value;
        }
        const updateReading = await prisma.reading.update({
            where: {id},
            data,
        });

        return res.status(200).json({
            success: true,
            message: "Reading updated successfully",
            reading: updateReading,
        });
    } catch(error) {
        if(error.code == "P2002" ) {
            return res.status(409).json ({
                success: false,
                message: duplicateReadingMessage(conflictingSlot),
            });
        }
        next(error);
    }
};


export const deleteReading= async (req, res,next) => {
    try {
        const {id} =req.params;

        const result = await prisma.reading.deleteMany({
            where: {
                id,
                userId: req.user.userId,
            },
        });

        if(result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Reading deleted successfully",
        });
    } catch(error) {
        next(error);
    }
};