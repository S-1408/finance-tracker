---
name: write-tests
description: Write Vitest and React Testing Library tests for a component or function. Use when asked to write or add tests.
---

File: $ARGUMENTS

## 1. Understand

- Read the target fil, the files it imports and existing tests
- Work out what it should do from the request, docs and data rules
- if the expected behaviour is unclear, ask

## 2. List Test Cases

Show the list and wait for the approval. Cover,where relevant:

- Normal Flow
- Empty data
- invalid input
- Edge values:zero,negative,decimal,large
- user actions:type,select,click,submit

## 3. Write

- Put the test next to the file:"`Name.test.tsx`
- Find the element by role,lable or visible text
- use `userEvent` for user actions
- test behaviour, not internal state
- keep each test independent
- give each test a clear name
- Mock only things outside the app, such as API calls
- Avoid snapshot tests

## 3. Run

- Run `npm run test:run`
- Fix mistake in the tests
- if the source code has bug, report it,Dont change the source code or expected value to make the test pass

## 4. Report

- tests added and what they cover
- Pass and fail results
- Bugs found
- Cases not covered
