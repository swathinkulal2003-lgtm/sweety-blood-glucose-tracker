# Sweety – Blood Glucose Tracker

A full-stack Blood Glucose Tracking application built using React, Node.js, Express.js and PostgreSQL.

## Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Add, view, edit and delete blood glucose readings.
- Users can access only their own readings.
- Daily glucose report.
- Month-to-date report.
- Previous month report.
- Highest, lowest, average and total reading statistics.
- Input validation and duplicate reading prevention.

## Technology Stack

**Frontend:** React.js, CSS, Axios, React Router

**Backend:** Node.js, Express.js

**Database:** PostgreSQL

**Authentication:** JWT and bcryptjs

## Project Structure

```text
sweety/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── seed.js
│   ├── schema.sql
│   └── server.js
│
├── frontend/
│   └── src/
│
├── .env.example
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/swathinkulal2003-lgtm/sweety-blood-glucose-tracker.git
cd sweety-blood-glucose-tracker
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Install frontend dependencies

```bash
cd frontend
npm install
cd ..
```

### 4. Create PostgreSQL Database

Create a database named:

```sql
CREATE DATABASE sweety_db;
```

Run the database schema:

```bash
psql -U postgres -d sweety_db -f backend/schema.sql
```

### 5. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Update the database credentials and JWT secret with your own values.

### 6. Run the Backend

From the project root:

```bash
node backend/server.js
```

Backend runs at:

`http://localhost:5000`

### 7. Run the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the Vite URL displayed in the terminal.

## Demo Login

Email: `demo@sweety.com`

Password: `Demo@123`

Run the seed script to insert demo user and sample readings:

```bash
node backend/seed.js
```

## API Endpoints

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |

### Blood Glucose Readings

| Method | Endpoint |
|---|---|
| POST | /api/readings |
| GET | /api/readings |
| PUT | /api/readings/:id |
| DELETE | /api/readings/:id |

### Reports

| Method | Endpoint |
|---|---|
| GET | /api/reports/daily |
| GET | /api/reports/month-to-date |
| GET | /api/reports/previous-month |

## Validation Rules

- Glucose values must be whole numbers between 40 and 600 mg/dL.
- All reading fields are required.
- Only four predefined time slots are accepted.
- Only one reading per time slot per day is allowed for each user.
- Future dates are not allowed.
- Users can access only their own readings.

## Assumptions

- Each user has a separate set of glucose readings.
- A maximum of four readings can be recorded per day.
- Each reading belongs to one of the four predefined time slots.
- Reports are generated based on the logged-in user's readings.

## Future Improvements

- Add graphical glucose reports.
- Add pagination for reading history.
- Add automated backend and frontend tests.
- Improve dashboard responsiveness and user experience.

## Author

Developed as a Junior Full Stack Developer take-home assignment.

**Project:** Sweety – Blood Glucose Tracker