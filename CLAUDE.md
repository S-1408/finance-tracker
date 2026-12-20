# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project context

Starter project for a Claude Code course (codewithmosh.com). Per the README, it intentionally contains a bug, poor UI, and messy code, which are fixed step by step during the course. When you notice one of these outside the scope of the current request, point it out rather than silently fixing it.

## Commands
f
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

React 19 + Vite, tt (JSX, no TypeScript), with no router, state library, or backend.

The whole app lives in the single `App` component in `src/App.jsx`:

- All state is local `useState`: the `transactions` array (seeded with hardcoded sample data), the add-form fields, and the two list filters. Nothing is persisted, so a page reload resets to the seed data.
- Totals, balance, and the filtered list are derived during render, not stored in state. Totals are computed from all transactions, so the filters affect only the table.
- A transaction is `{ id, description, amount, type, category, date }`, where `type` is `"income"` or `"expense"`, `category` is one of the `categories` array in `App`, and `date` is a `YYYY-MM-DD` string.
- `amount` is a **string** in both the seed data and newly added transactions (it comes straight from the input), so it must be converted to a number before arithmetic. The current total calculations don't do this and concatenate instead.

Styling is plain CSS: `src/index.css` for global styles, `src/App.css` for the app. `App.css` also uses bare element selectors (`form`, `h1`), so its rules apply to any component added later.

## Lint

`no-unused-vars` is an error but ignores variables whose names start with a capital letter or underscore.
