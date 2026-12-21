# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project context

Expense tracker, the starter project for a Claude Code course (codewithmosh.com). It intentionally contains a bug, poor UI and messy code, which are fixed step by step. If you notice a problem outside the current request, point it out. Don't silently fix it.

## Commands

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # type check + production build
npm run preview    # serve the production build
npm run lint       # ESLint on the whole repo
npm run typecheck  # TypeScript check
npm run test:run         # Vitest
```

## Working rules

- Make small changes, only for what was asked.
- Explain the plan before changing more than one file.
- Use functional components and hooks.
- Don't add libraries without asking.
- Before saying "done", run `lint`, `typecheck`, `test` and `build`.

## TypeScript

- The project is moving from JavaScript to TypeScript.
- New files must be `.ts` or `.tsx`.
- Use Vitest and React testing Library
- Put test files next to the component
- test what the user sees, not internal state
- Cover normal, empty and edge cases
- Dont change the source code just to make test pass
- if a test finds a bug, report it
- No `any` and no `@ts-ignore`.
- Put shared types in `src/types`.
- Run `npm test` after writing tests

## Accessibility (WCAG 2.2 AA)
- user real HTML elements:button,label,table
- every input and select has a label
- Everything works with a keyborad, with visible focus
- Dont use colour alone to show meaning


## Architecture

React 19 + Vite. No router, state library or backend.

`App` owns the `transactions` array and renders:

- `Summary`: income, expense and balance totals for all transactions.
- `TransactionForm`: owns form state and sends new transactions through `onAdd`.
- `TransactionList`: owns the two filters and the table. Delete opens `ConfirmDialog`, and confirming calls `onDelete(id)`.

## Data

- A transaction is `{ id, description, amount, type, category, date }`.
- `type` is `"income"` or `"expense"`.
- `category` comes from the `categories` list in `src/`.
- `date` is a `YYYY-MM-DD` string.
- `amount` must be a **number**. Convert the form's string value before storing.
- State is local `useState`. Data resets to sample data on reload.
- Calculate totals and filtered rows during render. Don't store them in state.

## Styling

Plain CSS in `src/index.css` (global) and `src/App.css` (app). `App.css` styles bare elements (`form`, `h1`), so these rules affect new components too. Use class names for new styles.

## Lint

`no-unused-vars` is an error, except for names starting with a capital letter or underscore.