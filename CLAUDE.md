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
- Plan first if more than 2 files change
- Use functional components and hooks.
- Don't add libraries without asking.
- Before saying "done", run `lint`, `typecheck`, `test` and `build`.
- Never touch .env files or the `legacy/` folder
- Keep every file upto 100 lines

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
- Put types used by one feature in that feature's `types/` folder. Put types shared by several features in `src/types`.
- Run `npm test` after writing tests

## Architecture

React 19 + Vite, with TanStack Query for server data and axios for HTTP. No router or global state library. MSW (`src/mocks`) fakes the API until the Node.js backend exists.

### Feature-based structure (follow this for all new code)

```
src/
  App.tsx                  app shell: layout and title only
  main.tsx                 starts MSW in development, QueryClientProvider
  components/              shared UI used by more than one feature
    index.ts               exports every shared component
    ConfirmDialog/
      ConfirmDialog.tsx
      ConfirmDialog.test.tsx
  lib/                     shared setup: apiClient (axios), queryClient, currency
  mocks/                   MSW handlers and in-memory data
  test/                    shared test helpers
  types/                   types shared by several features (create when needed)
  features/
    <feature>/
      index.ts             public API: the only file imported from outside the feature
      pages/               page components: call hooks, handle loading and errors
      components/          presentational components, one folder each
        index.ts           exports every component in this folder
        <Component>/
          <Component>.tsx
          <Component>.test.tsx
      hooks/               keys.ts (key factory), queries.ts (queryOptions + useQuery hooks), mutations.ts (useMutation hooks)
      services/            API calls with apiClient; return data, no React
      types/               types for this feature only (<feature>.types.ts)
      constants/           fixed values for this feature only
```

Rules:

- One folder per feature under `src/features`. Everything only that feature uses lives inside it.
- Outside a feature, import only from its `index.ts`. Never import another feature's internal files.
- Code needed by two or more features moves up to `src/components`, `src/lib` or `src/types`.
- Each component gets its own folder, with its test next to it.
- Each `components/` folder has one `index.ts` that exports all its components. Don't add an `index.ts` inside a component's folder. Import components from the `components` folder, for example `import { Summary } from '@/features/transaction/components'`.
- Use the `@/` alias (`@/` is `src/`) for any import outside the current folder. Use `./` only within the same folder. Never use `../`. The alias is set in both `tsconfig.json` (`paths`) and `vite.config.js` (`resolve.alias`): keep them in sync.
- Data flows one way: page -> hooks -> services -> `lib/apiClient`. Components never call axios or services directly.
- Pages own server data (queries and mutations). Components receive data and callbacks as props.
- Keep query keys in the feature's `hooks/` folder and reuse them for invalidation.

### Transactions feature (`src/features/transaction`)

`TransactionsPage` loads the transactions and handles loading, first-load errors, refresh errors and failed saves. It renders:

- `Summary`: income, expense and balance totals for all transactions.
- `TransactionForm`: owns form state and sends new transactions through `onAdd`.
- `TransactionList`: owns the two filters and the table. Delete opens `ConfirmDialog`, and confirming calls `onDelete(id)`.

## Data

- A transaction is `{ id, description, amount, type, category, date }`.
- `type` is `"income"` or `"expense"`.
- `category` comes from the `categories` list in `src/features/transaction/constants/categories.ts`.
- `date` is a `YYYY-MM-DD` string.
- `amount` must be a **number**. Convert the form's string value before storing.
- Server data lives in the TanStack Query cache, never copied into `useState`. The server (MSW for now) creates the `id`. Data resets to sample data on reload, because MSW keeps it in memory.
- Calculate totals and filtered rows during render. Don't store them in state.

## Styling

Plain CSS in `src/index.css` (global) and `src/App.css` (app). `App.css` styles bare elements (`form`, `h1`), so these rules affect new components too. Use class names for new styles.

## Lint

`no-unused-vars` is an error, except for names starting with a capital letter or underscore.