# Personal Expense Tracker

This is a personal project I built as a second-year university student to practice **vibe coding** and strengthen my front-end development skills. I used **GitHub Copilot** as an AI coding assistant during development, while learning how to turn an idea into a useful web application.

## About the Project

The app works like a simple monthly ledger. Users can record income and expenses, review their finances for a selected month, and export a report. It is built with plain HTML, CSS, and JavaScript. Transaction data is stored in the browser, so no backend is needed.

## Features

- Add and delete income or expense transactions, including a transaction date.
- Choose from separate categories for income and expenses.
- Select a reporting month or view all months.
- View monthly income, expenses, balance, and cumulative balance through the selected month.
- Explore spending for the selected period with a Doughnut chart.
- Search transactions by name and filter by income/expense type or category.
- Export a CSV report for the selected month or all months.
- Switch between Vietnamese and English, or between light and dark themes.
- Save transactions and preferences in `localStorage`, with recovery for malformed transaction data.
- Synchronize transaction changes across open tabs.
- Install the app as a PWA and use its cached core files offline.
- Use a responsive layout on desktop and mobile.

## Built With

- HTML
- CSS
- JavaScript
- [Chart.js](https://www.chartjs.org/) via CDN

## Run Locally

1. Download or clone this repository.
2. Serve the project root with VS Code Live Server, or deploy it to GitHub Pages.
3. Keep an internet connection available so Chart.js can load from its CDN.

The app uses native browser ES modules, so opening `index.html` directly with a `file://` URL is not supported. No build step or backend setup is required.
