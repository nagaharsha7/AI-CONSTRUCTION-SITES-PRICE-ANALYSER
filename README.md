# StructAI - Construction Cost Estimator

StructAI is a premium, production-ready AI-powered SaaS web application designed for construction companies, builders, architects, civil engineers, and real-estate developers. It calculates baseline construction cost estimates instantly and uses the Google Gemini 2.5 Flash API to generate expert consulting advisory reports in PDF format.

## Features

- **Instant Estimation Form**: Inputs plot area, building type, floors, city, basement/parking options, and interior finishes.
- **Dynamic Cost Engine**: Custom rules calculations mapping base rates, regional multipliers, and additional factor adjustments.
- **AI Consulting Reports**: Detailed executive summary, budget analysis, cost drivers, cost-saving ideas, construction risks, and contingency buffer sizes powered by **Gemini 2.5 Flash**.
- **Interactive Analytics**: Dashboard summaries tracking aggregates (averages, maximums, minimums) and plotting Recharts data.
- **Branded ReportLab PDFs**: Elegant, print-ready document streams containing worksheets and consultant reports.
- **AI Construction Chatbot**: A slide-out conversational panel with full context awareness of active projects.
- **Glassmorphism Theme**: High-fidelity dark mode with gradients and responsive panels.

---

## Folder Structure

```text
construction-cost-estimator/
├── backend/
│   ├── routes/
│   │   ├── auth.py          # User registration & JWT login
│   │   ├── estimator.py     # Estimation worksheet operations & Chatbot
│   │   ├── dashboard.py     # Analytical aggregates & charts data
│   │   └── reports.py       # ReportLab PDF streaming
│   ├── services/
│   │   ├── cost_engine.py   # Base rates & multipliers calculations
│   │   ├── gemini_service.py# Google Generative AI integration
│   │   └── pdf_generator.py # ReportLab PDF canvas compilation
│   ├── database.py          # SQLAlchemy models and connection
│   ├── main.py              # Flask app entry point
│   └── requirements.txt     # Python backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/      # UI widgets (cards, forms, charts)
│   │   ├── pages/           # Landing, Auth, Dashboard, Estimator pages
│   │   ├── services/        # Axios API handlers & auth context
│   │   ├── App.jsx          # Route coordinator
│   │   └── index.css        # Glassmorphic dark styling & Google fonts
│   ├── index.html           # Document template
│   ├── vite.config.js       # Vite build configurations
│   └── package.json         # React dependencies
├── database_schema.sql      # Database initialization commands
└── .env                     # Global environment variables
```

---

## Setup & Local Installation

### 1. Database Setup (Supabase)
1. Go to your **Supabase Workspace** and open the **SQL Editor**.
2. Copy and paste the contents of `database_schema.sql` (located in the project root) into the editor.
3. Run the script to create the `users`, `estimates`, and `reports` tables, along with database indexes.

### 2. Environment Variables Configuration
Create a `.env` file in the project root and fill in the parameters:

```env
# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key

# Supabase Credentials
SUPABASE_URL=https://your_project.supabase.co
SUPABASE_ANON_KEY=your_anon_public_key

# JWT Token Secret (Generate a strong random string)
JWT_SECRET=your_jwt_secret_key_string

# Supabase PostgreSQL Connection String (Use port 6543 for transaction pooling)
DATABASE_URL=postgresql://postgres.your_project:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require
```

### 3. Backend Setup (Flask)
Navigate to the `backend/` directory, install packages, and boot the server:

```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python main.py
```
The backend API service will be available at `http://localhost:8000`.

### 4. Frontend Setup (React/Vite)
Navigate to the `frontend/` directory, install dependencies, and start the development server:

```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Deployment Guide

### Backend Deploy (Render)
1. Sign in to [Render](https://render.com) and click **New Web Service**.
2. Connect your Git repository.
3. Set the following attributes:
   - **Language**: `Python`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `python backend/main.py`
4. Add all values from `.env` in the Render **Environment Variables** tab.

### Frontend Deploy (Vercel)
1. Sign in to [Vercel](https://vercel.com) and import your Git repository.
2. Select the `frontend` folder as the root directory.
3. Configure settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Set the **Environment Variable** `VITE_API_URL` to point to your live Render backend API URL (e.g. `https://your-backend.onrender.com/api`).
5. Click **Deploy**.

#### Vercel Router Rewrites (SPA config)
In case of routing reloads leading to 404 errors on Vercel, create a `vercel.json` file in your `frontend/` directory:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```
