import prisma from "../config/prisma.js";
import {
    isValidDate,
    isFutureDate,
} from "../utils/readingValidation.js";

const calculateStatistics = (readings) => {
    if(readings.length === 0) {
        return {
            count: 0,
            highest: null,
            lowest: null,
            average: null,
        };
    }

    const values = readings.map((reading) => reading.value);

    const total=values.reduce((sum, value) => sum+value, 0);

    return {
        count: readings.length,
        highest: Math.max(...values),
        lowest: Math.min(...values),
        average: Number((total /readings.length).toFixed(2)),
    };
};

const generateReport=async (req,res, startDate, endDate, reportType) => {
    try{
        const readings = await prisma.reading.findMany({
            where: {
                userId: req.user.userId,
                date: {
                    gte: new Date(`${startDate}T00:00:00.000Z`),
                    lte: new Date(`${endDate}T00:00:00.000Z`),
                },
            },
            orderBy: [
                {date: "asc"},
                {createdAt: "asc"},
            ],
        });

        const statistics =calculateStatistics(readings);

        return res.status(200).json({
            success: true,
            reportType,
            period: {
                from: startDate,
                to: endDate,
            },
            statistics,
            readings,
        });
    }catch(error) {
        console.log("Report generation failed:" , error.message);
        return res.status(500).json({
            success: false,
            message: "Failed to generate report",
        });
    }
};

const validateReportDate=(date) => {
    if(!isValidDate(date)) {
        return false;
    }

    if(isFutureDate(date)){
        return false;
    }
    return true;
};

export const getDailyReport = async(req,res) => {
    const {date} = req.query;

    if(!validateReportDate(date)) {
        return res.status(400).json({
            success:false,
            message: "Please provide a valid date that is not in the future",
        });
    }
    return generateReport(req, res, date, date, "DAILY");
};

export const getMonthToDateReport=async (req, res) => {
    const {date} = req.query;
    
    if(!validateReportDate(date)) {
        return res.status(400).json({
            success: false,
            message: "please provide a valid date that is not in the future",
        });
    }

    const selectedDate=new Date(`${date}T00:00:00.000Z`);

    const startDate=new Date(
        Date.UTC(
            selectedDate.getUTCFullYear(),
            selectedDate.getUTCMonth(),
            1
        )
    ).toISOString().slice(0, 10);

    return generateReport(req, res, startDate, date, "MONTH_TO_DATE");
};

export const getMonthlyReport=async (req, res) => {
    const {date}=req.query;

    if(!validateReportDate(date)) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid date that is not in the future",
        });
    }

    const selectedDate=new Date(`${date}T00:00:00.000Z`);

    const year=selectedDate.getUTCFullYear();
    const month=selectedDate.getUTCMonth();

    const startDate=new Date(
        Date.UTC(year, month - 1, 1)
    ).toISOString().slice(0, 10);

    const endDate=new Date(
        Date.UTC(year, month, 0)
    ).toISOString().slice(0, 10);

    return generateReport(req, res, startDate, endDate, "MONTHLY");
};