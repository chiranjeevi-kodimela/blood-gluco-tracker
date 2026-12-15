import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "crypto";

import app from "../app.js";
import prisma from "../src/config/prisma.js";

const testPrefix = `auth-test-${randomUUID()}`;
let userCounter = 0;

const createTestUser = () => {
    userCounter += 1;

    return {
        name: "Test User",
        email: `${testPrefix}-${userCounter}@example.com`,
        password: "Password123",
    };
};

describe("Authentication API", () => {
    afterAll(async () => {
        await prisma.user.deleteMany({
            where: {
                email: {
                    startsWith: testPrefix,
                },
            },
        });
    });

    it("should register a new user successfully", async () => {
        const userData = createTestUser();

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe(userData.email);
        expect(response.body.user.password).toBeUndefined();

        const storedUser = await prisma.user.findUnique({
            where: {email: userData.email},
        });
        expect(storedUser.password).not.toBe(userData.password);
        expect(storedUser.password).toMatch(/^\$2[aby]\$/);
    });

    it("should reject registration with an already registered email", async () => {
        const userData = createTestUser();

        await request(app)
            .post("/api/auth/register")
            .send(userData);

        const response = await request(app)
            .post("/api/auth/register")
            .send(userData);

        expect(response.status).toBe(409);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Email is already registered");
    });

    it("should reject registration with an invalid email", async () => {
        const userData = createTestUser();

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                ...userData,
                email: "invalid-email",
            });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    it("should log in a registered user successfully", async () => {
        const userData = createTestUser();

        await request(app)
            .post("/api/auth/register")
            .send(userData);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userData.email,
                password: userData.password,
            });

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.email).toBe(userData.email);
    });

    it("should reject login with an incorrect password", async () => {
        const userData = createTestUser();

        await request(app)
            .post("/api/auth/register")
            .send(userData);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: userData.email,
                password: "WrongPassword123",
            });

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid email or password");
    });

    it("should return the current user when a valid token is provided", async () => {
        const userData = createTestUser();

        const registerResponse = await request(app)
            .post("/api/auth/register")
            .send(userData);

        const token = registerResponse.body.token;

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.user.email).toBe(userData.email);
    });

    it("should reject access to the current user without a token", async () => {
        const response = await request(app)
            .get("/api/auth/me");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Authentication token is required");
    });
});