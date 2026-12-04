# Budget Tracker

A small web app for recording income and spending, seeing your balance, and seeing where your money goes.

**Live site:** https://YOUR-USERNAME.github.io/budget-tracker/

## Features
- Add income or expense transactions with a description, amount and category
- Error message for a blank description or a zero/blank amount
- Income, expenses and balance update after every change (balance turns red when negative)
- Filter by All, Income or Expenses, and by category
- Bars show each category's share of your spending
- Delete a transaction
- Everything is saved in the browser with localStorage, so it survives a refresh
- Works on a phone-sized screen

## Components
- `SummaryCards`: balance, income and expenses
- `FilterTabs`: type tabs and category dropdown
- `TransactionItem` / `TransactionList`: one row and the full list, with empty states
- `CategoryBar`: spending share per category

State is kept in one `state` object. When it changes, `render()` redraws the page.

## Run it locally
Open `index.html` in a browser. No install needed.

## Built with
HTML, CSS and JavaScript (no frameworks).

## What I learned
