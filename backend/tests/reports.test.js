import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "crypto";

import app from "../app.js";
import prisma from "../src/config/prisma.js";

const testPrefix = `report-test-${randomUUID()}`;
const TEST_DATE = "2026-11-15";

let userCounter = 0;

const createAuthenticatedUser = async () => {
  userCounter += 1;

  const userData = {
    name: "Report Test User",
    email: `${testPrefix}-${userCounter}@example.com`,
    password: "Password123",
  };

  const response = await request(app).post("/api/auth/register").send(userData);

  return {
    token: response.body.token,
    user: response.body.user,
  };
};

const createReading = async (token, date, slot, value) => {
  return request(app)
    .post("/api/readings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      date,
      slot,
      value,
    });
};

describe("Glucose Reports API", () => {
  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        email: {
          startsWith: testPrefix,
        },
      },
    });
  });

  it("should generate a daily report with the selected date's readings", async () => {
    const user = await createAuthenticatedUser();

    await createReading(user.token, TEST_DATE, "MORNING", 100);
    await createReading(user.token, TEST_DATE, "AFTER_BREAKFAST", 150);

    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reportType).toBe("DAILY");
    expect(response.body.period.from).toBe(TEST_DATE);
    expect(response.body.period.to).toBe(TEST_DATE);
    expect(response.body.statistics.count).toBe(2);
    expect(response.body.readings).toHaveLength(2);
  });

  it("should calculate highest, lowest and average correctly", async () => {
    const user = await createAuthenticatedUser();

    await createReading(user.token, TEST_DATE, "MORNING", 100);
    await createReading(user.token, TEST_DATE, "AFTER_BREAKFAST", 111);
    await createReading(user.token, TEST_DATE, "AFTER_LUNCH", 120);

    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.statistics.highest).toBe(120);
    expect(response.body.statistics.lowest).toBe(100);
    expect(response.body.statistics.average).toBe(110.3);
    expect(response.body.statistics.count).toBe(3);
  });

  it("should generate a month-to-date report from the first day of the selected month", async () => {
    const user = await createAuthenticatedUser();

    await createReading(user.token, "2026-11-01", "MORNING", 90);
    await createReading(user.token, "2026-11-10", "MORNING", 110);
    await createReading(user.token, "2026-11-15", "MORNING", 130);

    const response = await request(app)
      .get(`/api/reports/month-to-date?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.reportType).toBe("MONTH_TO_DATE");
    expect(response.body.period.from).toBe("2026-11-01");
    expect(response.body.period.to).toBe(TEST_DATE);
    expect(response.body.statistics.count).toBe(3);
  });

  it("should generate a report for the entire previous month", async () => {
    const user = await createAuthenticatedUser();

    await createReading(user.token, "2026-10-01", "MORNING", 90);
    await createReading(user.token, "2026-10-15", "MORNING", 110);
    await createReading(user.token, "2026-10-31", "MORNING", 130);

    // November reading must not appear in the October report.
    await createReading(user.token, TEST_DATE, "AFTER_BREAKFAST", 200);

    const response = await request(app)
      .get(`/api/reports/monthly?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.reportType).toBe("MONTHLY");
    expect(response.body.period.from).toBe("2026-10-01");
    expect(response.body.period.to).toBe("2026-10-31");
    expect(response.body.statistics.count).toBe(3);
  });

  it("should return null statistics when there are no readings", async () => {
    const user = await createAuthenticatedUser();

    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(200);
    expect(response.body.statistics).toEqual({
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    });
    expect(response.body.readings).toHaveLength(0);
  });

  it("should reject an invalid report date", async () => {
    const user = await createAuthenticatedUser();

    const response = await request(app)
      .get("/api/reports/daily?date=invalid-date")
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject a future report date", async () => {
    const user = await createAuthenticatedUser();

    const futureDate = new Date();
    futureDate.setUTCDate(futureDate.getUTCDate() + 1);

    const date = futureDate.toISOString().slice(0, 10);

    const response = await request(app)
      .get(`/api/reports/daily?date=${date}`)
      .set("Authorization", `Bearer ${user.token}`);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
