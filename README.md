# WEB-DEV – CSC336 Web Technologies

**Muhammad Hammad Sarwar · FA24-BCS-068**

All my course work: the semester project, the lab final, the midterm, assignments, labs and practice pages.

## Semester project: LAMA Retail store

| | |
|---|---|
| **Live site** | <https://lama-store-seven.vercel.app> (the first visit can take a few seconds) |
| **Code** | [`web-app/`](web-app) |
| **Documentation** | [`web-app/README.md`](web-app/README.md): features, structure, how to run, API, checks, limits |
| **Built with** | Node.js, Express, EJS, MongoDB (Mongoose), Bootstrap 5; hosted on Vercel + MongoDB Atlas |

A clothing store where customers browse, search, fill a cart, register, log in and place orders. An admin manages
products, categories and orders. There is also a REST API protected with JWT.

![LAMA store home page](web-app/docs/screenshots/home.png)

```bash
cd web-app
npm install
node seed.js     # sample data; wipes the local lama-store database first
npm run dev      # http://localhost:5000 (MongoDB must be running)
```

## How the store grew through the course

| Step | What was added | Folder |
|---|---|---|
| Assignment 2 | Static home and product pages: HTML, CSS, Bootstrap, JavaScript | [`assignments/assignment 2`](assignments/assignment%202) |
| Midterm | Mega menu, validated checkout form, mini cart ([live](https://hammadsarwar789.github.io/WEB-DEV/)) | [`midterm`](midterm) |
| Assignment 3 | Cart page, regex validation, products loaded with `fetch` | [`assignments/assignment 3`](assignments/assignment%203) |
| Assignment 4 | Express + MongoDB store: REST API with JWT, login, protected orders, EJS pages, admin panel | [`assignments/assignment 4`](assignments/assignment%204) |
| **Semester project** | Rebuilt with server-rendered pages (EJS): sessions, admin panel, REST API, deployment | [`web-app`](web-app) |
| **Lab final** | Assignment 2 design on Express, EJS and MongoDB: search, pages of products, protected admin panel; cart, checkout and accounts adapted from the semester project | [`final`](final) |

## Everything in this repository

| Folder | Work |
|---|---|
| [`assignments/assignment 1`](assignments/assignment%201) | CV web page: semantic HTML and CSS |
| [`assignments/assignment 2`](assignments/assignment%202) – [`4`](assignments/assignment%204) | The store steps above; each has a README and a completion PDF |
| [`lab task/lab-1`](lab%20task/lab-1) | Semantic HTML page with W3C validation |
| [`lab task/lab-2`](lab%20task/lab-2) | Responsive navbar and grid |
| [`lab task/lab-3`](lab%20task/lab-3) | DOM and events: quantity stepper, live search, live email check |
| [`lab task/lab-4`](lab%20task/lab-4) | First API endpoint and a page that fetches it |
| [`midterm`](midterm) | Lab midterm with README, screenshots and PDF |
| [`final`](final) | Lab final with README, screenshots and PDF |
| [`practice`](practice) | Class practice pages and earlier lab tasks |
| [`web-app`](web-app) | Semester project |
