# full unit test migration

## What needs to change

- Split the old monolithic `forms.test.tsx` into a component-local Checkbox, Switch, etc. suite.
- Replace mounted runtime harness usage with a full `renderToString()` based render coverage as implemented EXACTLY as in `tests/unit/components/forms/checkbox/Checkbox.test.tsx`.
- Keep pure helper coverage for toggle behavior and error mapping.

We already added a small pure predicate, `shouldToggleCheckboxInput`, so key handling is testable without a mounted terminal renderer inside the Checkbox.tsx source code.

## What this removes for each converted test

- `renderWithRuntime`
- `runWithAct`
- `waitForAsyncWork`
- shared form-wide fixtures for unrelated components

## **This will bring down our total test run time massively, EXTREMELY IMPORTANT**
