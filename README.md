# Quiz Master — Beginner JavaScript Practice Lab (Full-Stack)

Interactive JavaScript learning & practice platform covering **13 core beginner topics**, **5 interactive question modes** (65 graded exercises), **24 Read-Only Real-Time Homework problems**, a **Live JS Sandbox**, and a **Python FastAPI + SQLite backend**.

## Local Run (Full-Stack Python + Frontend)
```bash
pip install -r backend/requirements.txt
python run_server.py
```
Open `http://127.0.0.1:8000` in your browser.

---

## Deploying from GitHub (With Python Backend)

> **Important:** GitHub Pages (`github.io`) hosts **only static HTML/CSS/JS** and cannot run Python servers directly. Use one of the two GitHub-connected workflows below:

### Option A (Recommended): Push to GitHub -> Deploy Full-Stack on Render
1. Push the `quiz-master` folder to your own GitHub repository.
2. Sign in to [Render](https://render.com) with GitHub -> **New +** -> **Web Service** (or **Blueprint** using `render.yaml`).
3. Select your GitHub repo and set:
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
4. Render builds from GitHub automatically and gives you one live HTTPS URL serving both the UI and Python SQLite API!
   - *Note on free-tier SQLite:* Render Free restarts clear ephemeral local disk files. For permanent multi-day database retention, attach a Render Persistent Disk and set `QUIZ_MASTER_DB_PATH=/var/data/quiz_master.db`.

### Option B: GitHub Pages (Frontend) + Render (Python Backend)
1. Deploy the Python backend on Render using Option A above (e.g., `https://quiz-master-api.onrender.com`).
2. In `index.html`, set the backend URL inside `<meta name="quiz-master-api" content="https://quiz-master-api.onrender.com" />`.
3. Push to GitHub and enable **Settings -> Pages -> Deploy from branch**.
4. The backend already allows `https://<username>.github.io` CORS origins automatically.
