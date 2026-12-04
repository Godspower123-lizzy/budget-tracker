# Budget Tracker

A small web app for recording income and spending, seeing your balance, and seeing where your money goes.

**Live site:** https://godspower123-lizzy.github.io/budget-tracker/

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
I learned that a component is a function that takes data and returns HTML, so I
built SummaryCards, FilterTabs, TransactionItem, TransactionList and CategoryBar
that way. All my data lives in one state object, and render() redraws the page
whenever the state changes. I used filter and reduce to calculate income, expenses
and the balance, and to group spending by category. I used localStorage so the
transactions are still there after a refresh, and I added validation so a blank
description or a zero amount shows an error. I also learned how to publish a
project on GitHub Pages and fix file paths so the site loads.
