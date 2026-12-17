# Lab 4 – Your First API Endpoint

**Muhammad Hammad Sarwar – FA24-BCS-068**

A minimal **Express** (Node.js) server with one route, `GET /api/products`, that returns 6 hardcoded products as JSON
with status **200**, plus a plain HTML page that fetches that endpoint and lists the products.

## Folder

| Path | What it is |
|---|---|
| `server/server.js` | The Express app: `GET /api/products` and the static page |
| `server/package.json` | The package needed (`express`) and the `npm start` command |
| `public/index.html`, `public/app.js`, `public/style.css` | The page that calls the API with `fetch()` |
| `screenshots/` | The page running and the raw JSON response |
| `FA24-BCS-068_Lab4_Completion.pdf` | Completion PDF |

## How to run

```bash
cd "lab task/lab-4/server"
npm install
npm start
```

Then open:

- <http://localhost:8000/> – the page that fetches and lists the products
- <http://localhost:8000/api/products> – the raw JSON

The products are a hardcoded array (the optional database step is done in Assignment 4, which uses MongoDB).

> The first version of this server was written in Python (FastAPI). On 17 December 2026 it was rewritten in
> JavaScript (Express) with the same route and data. The old version is in the git history.
