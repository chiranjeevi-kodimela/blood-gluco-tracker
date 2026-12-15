import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "crypto";

import app from "../app.js";
import prisma from "../src/config/prisma.js";

const testPrefix = `reading-test-${randomUUID()}`;
let userCounter = 0;

const getYesterday = () => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
};

const createAuthenticatedUser = async () => {
  userCounter += 1;

  const userData = {
    name: "Reading Test User",
    email: `${testPrefix}-${userCounter}@example.com`,
    password: "Password123",
  };

  const response = await request(app).post("/api/auth/register").send(userData);

  return {
    token: response.body.token,
    user: response.body.user,
  };
};

const createReading = async (token, overrides = {}) => {
  return request(app)
    .post("/api/readings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      date: getYesterday(),
      slot: "MORNING",
      value: 110,
      ...overrides,
    });
};

describe("Glucose Readings API", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          startsWith: testPrefix,
        },
      },
    });
  });

  it("should create a valid glucose reading", async () => {
    const { token } = await createAuthenticatedUser();

    const response = await createReading(token);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.reading.value).toBe(110);
    expect(response.body.reading.slot).toBe("MORNING");
  });

  it("should reject a glucose value below 40", async () => {
    const { token } = await createAuthenticatedUser();

    const response = await createReading(token, {
      value: 39,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Value must be between 40 and 600 mg/dl."
    );
  });

  it("should require a glucose value", async () => {
    const { token } = await createAuthenticatedUser();

    const response = await createReading(token, {
      value: "",
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Please enter a glucose value.");
  });

  it("should reject a glucose value above 600", async () => {
    const { token } = await createAuthenticatedUser();

    const response = await createReading(token, {
      value: 601,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject decimal glucose values", async () => {
    const { token } = await createAuthenticatedUser();

    const response = await createReading(token, {
      value: 110.5,
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject future reading dates", async () => {
    const { token } = await createAuthenticatedUser();

    const futureDate = new Date();
    futureDate.setUTCDate(futureDate.getUTCDate() + 1);

    const response = await createReading(token, {
      date: futureDate.toISOString().slice(0, 10),
    });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject duplicate readings for the same date and slot", async () => {
    const { token } = await createAuthenticatedUser();

    const firstResponse = await createReading(token);

    expect(firstResponse.status).toBe(201);

    const secondResponse = await createReading(token, {
      value: 125,
    });

    expect(secondResponse.status).toBe(409);
    expect(secondResponse.body.success).toBe(false);
    expect(secondResponse.body.message).toBe(
      "You already have a Morning reading for this date."
    );
  });

  it("should allow at most four different reading slots per day", async () => {
    const { token } = await createAuthenticatedUser();

    const slots = ["MORNING", "AFTER_BREAKFAST", "AFTER_LUNCH", "AFTER_DINNER"];

    for (const slot of slots) {
      const response = await createReading(token, { slot });
      expect(response.status).toBe(201);
    }

    const response = await createReading(token, {
      slot: "MORNING",
      value: 150,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("You can add only 4 readings per day.");

    const readingsResponse = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${token}`);

    expect(readingsResponse.body.count).toBe(4);
  });

  it("should not allow one user to see another user's readings", async () => {
    const userA = await createAuthenticatedUser();
    const userB = await createAuthenticatedUser();

    await createReading(userA.token);

    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${userB.token}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.readings).toHaveLength(0);
  });

  it("should prevent another user from updating or deleting a reading", async () => {
    const owner = await createAuthenticatedUser();
    const anotherUser = await createAuthenticatedUser();

    const createResponse = await createReading(owner.token);
    const readingId = createResponse.body.reading.id;

    const updateResponse = await request(app)
      .put(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${anotherUser.token}`)
      .send({ value: 200 });

    expect(updateResponse.status).toBe(404);

    const deleteResponse = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${anotherUser.token}`);

    expect(deleteResponse.status).toBe(404);
  });
});
