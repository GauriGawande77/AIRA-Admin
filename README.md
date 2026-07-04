# AIRA Admin

Full-stack Education Platform Admin Panel built from the PRD.

## What is included

- React + Vite admin frontend
- Protected admin login
- Dashboard statistics and recent activity
- Product CRUD
- Course CRUD
- Gallery upload, preview, and delete
- Settings management
- Flask REST API
- MySQL schema and optional MySQL-backed store
- Seeded in-memory backend fallback for local development

## Demo Credentials

- Email: `admin@aira.com`
- Password: `admin123`

## Frontend

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173`.

The frontend talks to `http://127.0.0.1:5000/api` by default. If the backend is not running, it automatically falls back to seeded mock data.

To force mock mode:

```powershell
$env:VITE_USE_MOCK_API='true'
npm run dev
```

## Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
python app.py
```

The API runs at `http://127.0.0.1:5000/api`.

## MySQL Setup

1. Create the database and tables:

```powershell
mysql -u root -p < backend\schema.sql
```

2. Update `backend\.env`:

```env
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your-password
MYSQL_DATABASE=aira_admin
```

3. Start the backend:

```powershell
cd backend
python app.py
```

If `MYSQL_HOST` is empty, the backend uses seeded in-memory data so the project still runs without database setup.

## Production Build

```powershell
cd frontend
npm run build
```

The production files are emitted to `frontend\build`.
