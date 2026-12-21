# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project context

Starter project for a Claude Code course (codewithmosh.com). Per the README, it intentionally contains a bug, poor UI, and messy code, which are fixed step by step during the course. When you notice one of these outside the scope of the current request, point it out rather than silently fixing it.

## Commands

```bash
npm install
npm run dev      # Vite dev server at http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the production build
npm run lint     # ESLint over the whole repo
npx eslint src/App.jsx  # lint a single file
```

No test framework is configured.

## Architecture

React 19 + Vite, plain JavaScript (JSX, no TypeScript), with no router, state library, or backend.

`App` (`src/App.jsx`) owns the `transactions` array and renders three children, all in `src/`:

- `Summary` receives `transactions` and shows the income, expense, and balance totals.
- `TransactionForm` owns the form field state, builds the new transaction, and hands it to `App` through `onAdd`.
- `TransactionList` receives `transactions`, owns the two filters, and renders the table. Its Delete buttons open `ConfirmDialog` (a native `<dialog>`), and confirming calls `onDelete` with the transaction's id so `App` removes it.

Things to know:

- All state is local `useState`. `transactions` is seeded with hardcoded sample data and nothing is persisted, so a page reload resets to the seed data.
- Totals, balance, and the filtered list are derived during render, not stored in state. `Summary` receives all transactions, not the filtered list, so the filters affect only the table.
- A transaction is `{ id, description, amount, type, category, date }`, where `type` is `"income"` or `"expense"`, `category` is one of `categories` in `src/categories.js` (shared by the form and the list filter), and `date` is a `YYYY-MM-DD` string.
- `amount` is a **number** in `transactions`. The form input holds it as a string, so `TransactionForm` converts it before storing.

Styling is plain CSS: `src/index.css` for global styles, `src/App.css` for the app. `App.css` also uses bare element selectors (`form`, `h1`), so its rules apply to any component added later.

## Lint

`no-unused-vars` is an error but ignores variables whose names start with a capital letter or underscore.
