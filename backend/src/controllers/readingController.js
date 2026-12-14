import prisma from "../config/prisma.js";

import {
    isValidDate,
    isFutureDate,
    isValidReadingValue,
    isValidSlot,
} from "../utils/readingValidation.js";

export const createReading = async (req, res, next) => {
    try {
        const { date, slot, value} = req.body;

            if(!date || !slot || value === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "Date, slot, value are required",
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
                    message : "Future dates are not allowed",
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
                    message: "Reading must be an integer between 40 and 600",
                });
            }

            const reading= await prisma.reading.create({
                data: {
                    userId: req.user.userId,
                    date: new Date(`${date}T00:00:00.000Z`),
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
                message: "A reading already exists for this date and slot",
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
                where.date.gte=new Date(`${from}T00:00:00.000Z}`);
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
                    message: "Future Dates are not allowed",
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
                    message: "Reading must be an integer between 40 and 600,",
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
                message: "A reading already exists for this date and slot",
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