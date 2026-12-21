---
name: convert-to-ts
description: Convert Javascript or jSX files to typeScript. Use when asked to migrate one files to TS.
---

Target: $ARGUMENTS( a file path, or "all" for every .js and .jsx files in src)

## Before
- Check that TypeScript, typescript-eslint and ESLint for .ts/.tsx are setu up. Ask before installing anything
- Run `npm run test:run` and not the result
- List the files in conversion order and wait for approval

## Convert one file at a time
Order:constansts -> small components -> large components -> App -> main
1- Renam with `git mv` (.tsx if it has JSX,otherwise .ts)
2- Add types. Put shared types in src/types
3- dont Change behaviour. No `any` or `@ts-ignore`
4- updateimports, including index.html for main
5- Run `npm run typecheck` and `npm run test:run`. Fix before the next file

## Finish
- Run `npm run typecheck`, `npm run lint` and `npm run build`
- Report converted files, problems and bugs found. Don't fix bugs without asking