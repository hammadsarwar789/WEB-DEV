# Lab 4 – Your First API Endpoint

**Muhammad Hammad Sarwar – FA24-BCS-068**

A minimal **FastAPI** server with one route, `GET /api/products`, that returns 6 hardcoded products as JSON
with status **200**, plus a plain HTML page that fetches that endpoint and lists the products.

## Folder

| Path | What it is |
|---|---|
| `server/main.py` | The FastAPI app: `GET /api/products` and the static page |
| `server/requirements.txt` | Python packages needed |
| `public/index.html`, `public/app.js`, `public/style.css` | The page that calls the API with `fetch()` |
| `screenshots/` | The page running and the raw JSON response |
| `FA24-BCS-068_Lab4_Completion.pdf` | Completion PDF |

## How to run

```bash
cd "lab task/lab-4/server"
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt     # Windows: .venv\Scripts\pip install -r requirements.txt
.venv/bin/uvicorn main:app --reload --port 8000
```

Then open:

- <http://localhost:8000/> – the page that fetches and lists the products
- <http://localhost:8000/api/products> – the raw JSON
- <http://localhost:8000/docs> – FastAPI's automatic API docs

The products are a hardcoded array (the optional database step is done in Assignment 4, which uses MongoDB).
