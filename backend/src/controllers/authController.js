import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

const generateToken = (userId) => {
    return jwt.sign(
        {userId},
        process.env.JWT_SECRET,
        {expiresIn: "7d"}
    );
};

export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password} = req.body;

        if(!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password are required",
            });
        }

        const trimmedName=name.trim();
        const normalizedEmail=email.trim().toLowerCase();

        if(trimmedName.lenght<2) {
            return res.status(400).json({
                success: false,
                message: "Name must be at least 2 characters long",
            });
        }

        const emailRegex= /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address",
            });
        }

        if(password.length<8) {
            return res.status(400).json ({
                success: false,
                message: "password must be 8 characters long",
            });
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail},
        });

        const hashedPassword=await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: trimmedName,
                email: normalizedEmail,
                password: hashedPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        const token = generateToken(user.id);

        return res.status(201).json({
            success:true,
            message: "Registration successful",
            token,
            user,
        });
    } catch(error) {
        if(error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered",
            });
        }
        next(error);
    }
};

export const loginUser = async (req, res ,next) => {
    try {
        const { email, password } = req.body;

            if(!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and Password are required",
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            const user = await prisma.user.findUnique({
                where: {email: normalizedEmail},
            });

            if(!user) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password",
                });
            }

            const isPasswordValid = await bcrypt.compare(
                password,
                user.password
            );

            if(!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password",
                });
            }

            const token = generateToken(user.id);

            return res.status(200).json({
                success: true,
                message: "Login successful",
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    createdAt: user.createdAt,
                },
            });
        } catch(error){
            next(error);
        }
    };

export const getCurrentUser = async (req,res,next) => {
        try{
            const user=await prisma.user.findUnique({
                where: {id: req.user.userId},
                select: {
                    id: true,
                    name: true,
                    email: true,
                    createdAt: true,
                },
            });

            if(!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found",
                });
            }
            return res.status(200).json({
                success: true,
                user,
            });
        }catch(error) {
            next(error);
        }
};