---
name: accessibility
description: Audit and fix web accessibility in react components. Use when asked to check or improve accessibility
---

Target:$ARGUMENTS

1- check labels,headings,keyboard use, focus, contrast,table headers, form errors and dialog
2- check that screen readers hear changes such as errors and deletions
3- list issues with severity, file and line, user impact and fix, wait for approval
4- Fix with native HTML first. Use ARIA only when HTML is not enough
5- Dont change behaviour or visual design more than needed
6- run `npm run lint`,`npm run typecheck`,`npm run test:run`,`npm run build`
7- List what i must check by hand
