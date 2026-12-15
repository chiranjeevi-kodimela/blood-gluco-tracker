# Blood Glucose Tracker

A full-stack web application for tracking daily blood glucose readings, managing records, and viewing reports over different time periods.

## Tech Stack

**Frontend**

- React
- Vite
- JavaScript
- React Router
- Axios
- Lucide React

**Backend**

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT Authentication
- bcrypt

**Testing**

- Vitest
- Supertest

## Features

- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Create, view, update, and delete glucose readings.
- Four daily reading slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner
- Input validation for glucose values and dates.
- Prevention of duplicate readings for the same slot and date.
- User-specific data access.
- Daily glucose reports.
- Month-to-date reports.
- Previous-month reports.
- Highest, lowest, average, and total reading statistics.
- Responsive user interface.

## Project Structure

```text
blood-gluco-tracker/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
│
├── docs/
│   ├── login.png
│   ├── register.png
│   ├── dashboard.png
│   ├── readings.png
│   └── reports.png
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/chiranjeevi-kodimela/sweety-glucose-tracker.git

cd blood-gluco-tracker
```

### 2. Set up the PostgreSQL database

Start PostgreSQL and create the application database:

```sql
CREATE DATABASE sweety_db;
```

### 3. Configure the backend

Navigate to the backend:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET="replace_with_a_long_random_secret"
```

Replace the PostgreSQL username and password with your local database credentials. Use a strong, private JWT secret.

Generate the Prisma client and apply migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

For a fresh development database where migrations need to be created, use:

```bash
npx prisma migrate dev
```

### 4. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

## Running the Application

### Start the backend

From the `backend` directory:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### Start the frontend

From the `frontend` directory:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

Open the frontend URL in your browser.

## Running Tests

The backend includes automated API tests using Vitest and Supertest.

Configure a separate test database in `backend/.env.test`:

```env
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/sweety_test_db?schema=public"
JWT_SECRET="your_test_secret"
```

Create the test database in PostgreSQL:

```sql
CREATE DATABASE sweety_test_db;
```

Apply the migrations to the test database:

```bash
npx dotenv -e .env.test -- prisma migrate deploy
```

Run the backend tests:

```bash
npm test
```

The test suite covers authentication, reading operations, validation, and reporting.

### Frontend quality checks

From the `frontend` directory:

```bash
npm run lint
npm run build
```

## API Overview

All API endpoints use the `/api` prefix.

| Method | Endpoint                                     | Description            |
| ------ | -------------------------------------------- | ---------------------- |
| POST   | `/api/auth/register`                         | Register a user        |
| POST   | `/api/auth/login`                            | Log in                 |
| GET    | `/api/auth/me`                               | Get authenticated user |
| GET    | `/api/readings`                              | Get readings           |
| POST   | `/api/readings`                              | Create a reading       |
| PUT    | `/api/readings/:id`                          | Update a reading       |
| DELETE | `/api/readings/:id`                          | Delete a reading       |
| GET    | `/api/reports/daily?date=YYYY-MM-DD`         | Daily report           |
| GET    | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month-to-date report   |
| GET    | `/api/reports/monthly?date=YYYY-MM-DD`       | Previous-month report  |
| GET    | `/api/health`                                | Health check           |

Protected endpoints require a valid JWT access token.

## Validation Rules

- Glucose values must be integers between 40 and 600 mg/dL.
- A reading requires a date, slot, and glucose value.
- Future dates are not allowed.
- Only one reading is permitted per slot per day.
- A maximum of four readings is permitted per user per day.
- Users can only access their own readings.

## Notes

### Assumptions

- Glucose readings are recorded in mg/dL.
- Each user can record one reading in each of the four predefined daily slots.
- A maximum of four readings can be recorded per day.
- Reports use the selected date as their reference date.
- The monthly report represents the complete previous calendar month.
- Average glucose values are rounded to one decimal place.
- Each user's records remain private and inaccessible to other users.

### Future Improvements

With more development time, I would improve the application by adding:

- Interactive glucose trend charts and visual analytics.
- Exportable reports in PDF and CSV formats.
- Custom date-range reports.
- Reminders for scheduled glucose readings.
- More advanced filtering and search.
- Additional automated frontend tests.
- Deployment with production database hosting and monitoring.

## Screenshots

### 1. Login Page

![Login Page](docs/login.png)

### 2. Registration Page

![Registration Page](docs/register.png)

### 3. Dashboard

![Dashboard](docs/dashboard.png)

### 4. Glucose Readings

![Glucose Readings](docs/readings.png)

### 5. Reports

![Reports](docs/reports.png)

## Author

**Chiranjeevi Kodimela**

GitHub: [chiranjeevi-kodimela](https://github.com/chiranjeevi-kodimela)
