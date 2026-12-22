# GlucoTrack Frontend

A modern, responsive React frontend for **GlucoTrack**, a Blood Glucose Tracking Application that helps users record, monitor, and review their daily blood glucose readings and reports.

---

## Project Overview

GlucoTrack is a full-stack healthcare tracking application. This repository contains the **React + Vite** frontend client, designed with a clean medical dashboard UI and integrated with the GlucoTrack REST API for authentication, blood glucose reading management, and SQL-aggregated reporting.

---

## Features

- User registration and login with form validation
- JWT-based authentication with persistent session verification (`GET /api/auth/me`)
- Protected routes for authenticated views and automatic redirects for expired/invalid tokens
- Healthcare dashboard with daily glucose summary cards (Average, Minimum, Maximum, Reading Count)
- Add glucose readings across four daily time slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`)
- View, edit, and delete glucose readings with confirmation dialogs
- Date and time-slot filters on the Readings page
- Daily glucose reports with individual reading breakdown
- Month-to-date glucose reports with customizable end date
- Previous calendar month glucose reports
- Responsive layout across desktop, laptop, tablet, and mobile viewports
- Centralized Axios API client with request/response interceptors

---

## Technologies Used

- **React 19**
- **Vite 6**
- **JavaScript (ES6+)**
- **Axios**
- **React Router DOM**
- **CSS3** (Custom properties & responsive grid/flexbox)
- **Node.js & Express** *(backend API integration)*
- **PostgreSQL** *(backend database)*

---

## Project Structure

```text
GlucoTrack-Frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── AlertBanner.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── PublicRoute.jsx
│   │   ├── dashboard/
│   │   │   └── SummaryCard.jsx
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   └── readings/
│   │       ├── ReadingForm.jsx
│   │       ├── ReadingModal.jsx
│   │       └── ReadingsTable.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useReadings.js
│   ├── pages/
│   │   ├── DashboardPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── ReadingsPage.jsx
│   │   ├── RegisterPage.jsx
│   │   └── ReportsPage.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── readingService.js
│   │   └── reportService.js
│   ├── styles/
│   │   ├── global.css
│   │   └── variables.css
│   ├── utils/
│   │   ├── constants.js
│   │   ├── dateUtils.js
│   │   └── errorUtils.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## Installation Instructions

1. **Clone the repository:**
   ```bash
   git clone https://github.com/veekshan-rai/GlucoTrack-Frontend.git
   cd GlucoTrack-Frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` (see [Environment Configuration](#environment-configuration)).

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open the application in your browser:**
   Navigate to `http://localhost:5173/`.

---

## Environment Configuration

Create a `.env` file in the project root by copying `.env.example`:

```bash
cp .env.example .env
```

Set the backend API base URL in `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Note:** Never commit `.env` or any sensitive credentials to version control.

---

## Backend Integration

This frontend integrates with the completed GlucoTrack backend service:

- **Backend Repository:** [https://github.com/veekshan-rai/GlucoTrack-Backend](https://github.com/veekshan-rai/GlucoTrack-Backend)

The backend server must be running locally (default `http://localhost:5000`) for user authentication, glucose reading CRUD operations, and reports to function.

---

## Available Scripts

From `package.json`:

- `npm run dev` — Start the Vite development server (`http://localhost:5173`)
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally

---

## Screenshots

> *Placeholders — actual application screenshots will be added here.*

- **Login Page:** `<!-- Add login page screenshot here -->`
- **Registration Page:** `<!-- Add registration page screenshot here -->`
- **Dashboard:** `<!-- Add dashboard screenshot here -->`
- **Readings Page:** `<!-- Add readings page screenshot here -->`
- **Reports Page:** `<!-- Add reports page screenshot here -->`

---

## Author

**Veekshan Rai**  
GitHub: [https://github.com/veekshan-rai](https://github.com/veekshan-rai)
