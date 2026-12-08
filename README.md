# ApplyTrack — AI-Powered Job Application Tracker

ApplyTrack is a full-stack SaaS web application that helps students and job seekers manage job applications, visualize pipeline stages, track interview reminders, analyze PDF resumes, and match skills against job descriptions using Google Gemini AI.

## Features

- **JWT Authentication & Security**: Registration, login, bcrypt password hashing, protected React & Express routes, Helmet headers, CORS, and rate limiting.
- **Interactive Dashboard**: KPI cards (Total, In Progress, Interviews, Offers, Rejections, Success Rate), Recharts activity & status distribution charts, recent applications, and upcoming reminders.
- **Job Application Management**: Create, edit, view, delete, search, filter (by company, role, status), and sort applications by date.
- **Kanban Application Pipeline**: 6-stage board (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`) with drag-and-drop and quick stage selectors.
- **AI Resume Analyzer**: Upload PDF resumes (`<= 5 MB`), extract text with `pdf-parse`, and generate structured insights (skills, education, experience, missing skills, improvement tips) via Gemini AI.
- **AI Job Matcher**: Compare any pasted job description against your uploaded resume to get a match percentage, matching skills, missing skills, learning recommendations, and tailoring tips.
- **Reminders & Settings**: Interview/follow-up reminders linked to applications, profile updates, password changes, dark/light mode, and account deletion.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React
- **Backend**: Node.js, Express.js, MongoDB + Mongoose, JWT, bcryptjs, Multer, pdf-parse
- **AI**: Google Gemini API (`@google/genai`)

## Project Structure

```text
ApplyTrack/
├── frontend/
│   ├── vercel.json
│   ├── .env.example
│   └── src/
│       ├── api/            # Axios client & domain API modules
│       ├── components/     # Reusable UI, layout, charts, and modals
│       ├── context/        # AuthContext & ThemeContext
│       ├── pages/          # Dashboard, Applications, Pipeline, AI tools, Reminders, Settings
│       └── utils/          # Constants & formatters
├── backend/
│   ├── .env.example
│   ├── tests/              # Node API test suite
│   └── src/
│       ├── config/         # Environment & MongoDB connection
│       ├── controllers/    # Route handlers with user-ownership checks
│       ├── middleware/     # JWT auth, PDF upload, error handling
│       ├── models/         # User, JobApplication, Resume, Reminder
│       ├── routes/         # Express API routes
│       ├── services/       # PDF text extraction & Gemini AI integration
│       └── utils/          # ApiError & asyncHandler
└── render.yaml             # Render backend deployment blueprint
```

## Local Setup

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Google Gemini API key from [Google AI Studio](https://aistudio.google.com/) (required for AI Resume Analyzer & AI Job Matcher)

### 1. Install Dependencies

```powershell
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your credentials:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

**`backend/.env`**

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/applytrack
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3-flash-preview
```

**`frontend/.env`**

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run Locally

Start the backend API and frontend dev server in separate terminals:

```powershell
npm --prefix backend run dev
```

```powershell
npm --prefix frontend run dev
```

- Frontend: `http://localhost:5173` (Vite proxy forwards `/api` to `http://localhost:5000`)
- Backend health check: `http://localhost:5000/api/health`

### 4. Run Tests & Build

```powershell
npm --prefix backend test
npm --prefix frontend run build
```

## API Overview

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Service, database & AI status |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | JWT | Fetch current user profile |
| `PUT` | `/api/auth/profile` | JWT | Update profile & theme preference |
| `PUT` | `/api/auth/password` | JWT | Change account password |
| `DELETE` | `/api/auth/account` | JWT | Delete user & all owned records |
| `GET` / `POST` | `/api/applications` | JWT | List (search/filter/sort) or create applications |
| `GET` | `/api/applications/stats` | JWT | Dashboard KPIs, chart data & recent apps |
| `GET` / `PUT` / `DELETE` | `/api/applications/:id` | JWT | Read, update, or delete an application |
| `PATCH` | `/api/applications/:id/status` | JWT | Move application status in pipeline |
| `GET` / `POST` | `/api/resumes` / `/api/resumes/analyze` | JWT | List resumes or upload & analyze PDF |
| `POST` | `/api/resumes/match` | JWT | Compare resume against a job description |
| `DELETE` | `/api/resumes/:id` | JWT | Delete a saved resume |
| `GET` / `POST` | `/api/reminders` | JWT | List or create reminders |
| `PUT` / `DELETE` | `/api/reminders/:id` | JWT | Update or delete a reminder |

## Deployment

### Database (MongoDB Atlas)
1. Create a free M0 cluster on MongoDB Atlas.
2. Allow network access for your backend host and create a database user.
3. Copy the connection string into `MONGODB_URI`.

### Backend (Render)
1. Push this repository to GitHub and create a Blueprint or Web Service on [Render](https://render.com) using `render.yaml` (`rootDir: backend`, `buildCommand: npm install`, `startCommand: npm start`).
2. Set `MONGODB_URI`, `CLIENT_URL` (your Vercel frontend URL), `GEMINI_API_KEY`, and `JWT_SECRET`.

### Frontend (Vercel)
1. Import the repository on [Vercel](https://vercel.com) with **Root Directory** set to `frontend`.
2. Framework preset: `Vite`, Build command: `npm run build`, Output directory: `dist`.
3. Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
4. `frontend/vercel.json` handles client-side SPA routing rewrites automatically.
