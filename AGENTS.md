# Guide for development Agents

This repository contains the frontend code for Open Scrobbler, a tool that allows users to scrobble tracks manually, from albums or from other musical sources.

## 1 · Project snapshot

| Area                | Choice                           |
| ------------------- | -------------------------------- |
| **Runtime**         | Node 24 (LTS)                    |
| **Frontend**        | React 19 + Vite 7 + TypeScript 5 |
| **Styling**         | Tailwind v4 + daisyUI v5         |
| **Component dev**   | Storybook 10                     |
| **Backend**         | Accessed through an API          |
| **Package manager** | yarn                             |
| **Testing**         | Vitest (unit), Playwright (E2E)  |
| **CI**              | GitHub Actions                   |

---

## 2 · Repo layout

```
/
├─ src/                # Frontend & shared client code
│  ├─ components/      # Common React components (PascalCase.tsx, .css)
│  ├─ domains/         # Feature domains
│  |  └─ ../           # Some domain (scrobbleAlbum, scrobbleSong, etc.)
│  |     └─ partials/  # Partial or-reused components
│  ├─ hooks/           # Custom React hooks (useX.ts)
│  ├─ stories/         # Shared Storybook stories (e.g. DesignSystem/ reference)
│  └─ utils/           # Utilities, helpers and types
│     └─ clients/      # API clients for backend and different services
├─ .storybook/         # Storybook config (main.ts, preview.tsx)
├─ public/             # Static assets (favicon, manifest, etc.)
│  └─ locales/         # Localization files (JSON)
├─ test/               # Playwright E2E tests, fixtures and unit test setup
│  ├─ e2e/             # End-to-end specs and shared helpers
│  └─ fixtures/        # Test data (mocked API responses)
├─ .github/            # GitHub configs
│  └─ workflows/       # CI pipelines (GitHub Actions)
├─ .husky/             # Git hooks (pre-commit, etc.)
├─ assets/             # Reference media and other stuff (not used in production)
```

Agents **must not** write to `public/` and **must refrain** from touching `.github/` unless the task explicitly requires CI changes.

---

## 3 · Coding standards

### 3.1 Language & syntax

- Use TypeScript for type safety, but implicit types are fine where intent is obvious.
- Prefer type annotations for function signatures, public APIs, and complex objects.
- TS strict mode is not required, but aim for clear and maintainable types.
- Use modern javascript features; transpilation targets modern evergreen browsers.

### 3.2 Style

- 2‑space indent, single quotes, trailing commas **where valid**.
- Format with **Prettier** (`yarn prettier:fix`).
  Check linting with `yarn lint:fix` before committing.
- Easy to understand is better than clever. Even if it's marginally less efficient.
- Style with **Tailwind** utility classes and **daisyUI** components; reach for co-located `*.css` only for what utilities can't express.

### 3.3 Naming

- Variables: `camelCase`; constants: `SCREAMING_SNAKE_CASE`.
- React components & files: `PascalCase`.
- Test files: `*.test.ts[x]` placed next to the implementation.

### 3.4 React

- Functional components with hooks only — *no class components*.
- Components and domains have their own directories, where there's an `index.ts` file that re-exports all the relevant components.
- If a view or component becomes too large, it should be split into smaller components or files.
  Store big parts not intended for reuse outside the view/component in a `partials/` subdirectory.
- **State**: TanStack Query for server data; React Context for client state. Client-state providers live in `hooks/` (e.g. `useScrobbleHistory`) or next to their component (e.g. `AlertContext`, `ToastContext`).
- Side effects inside `useEffect` with clear dependency arrays. Avoid useEffect if possible.

### 3.5 Dependencies

- Think twice before adding dependencies.
- Disallowed: moment.js
- Use native APIs where possible. Rely on `date-fns` for date manipulation.

### 3.6 Accessibility (a11y)

- Use semantic HTML elements where possible.
- Provide descriptive `aria-label`s or roles for custom components.
- Avoid using color as the only means of conveying information.

### 3.7 Internationalization (i18n)

- All user-facing text must use the translation system (`react-i18next`).
- Do not hardcode strings in components; use translation keys.
- Support pluralization and variable interpolation in translations.
- Ensure date, time, and number formats are localized using appropriate libraries (e.g., `date-fns` with locale).

### 3.8 Styling

- **Tailwind v4** with CSS-first config: theme/tokens live in `src/index.css`, not a large JS config (`tailwind.config.js` stays minimal).
- The app is **dark-themed** via the daisyUI `ows` theme defined in `src/index.css`, which sets the semantic slots (`primary`, `secondary`, `accent`, `base-100/200/300`, `neutral`, `info`, `success`, `warning`, `error` + their `-content` pairs).
- Prefer **semantic** classes/components (`bg-base-100`, `text-primary`, daisyUI `btn`/`card`) over raw hex values so theming stays centralized.

### 3.9 Storybook

- Stories are **co-located** next to the component as `Component.stories.tsx`, using `@storybook/react-vite` CSF (`Meta` / `StoryObj`, `satisfies Meta<typeof X>`).
- Shared/reference stories (e.g. the Design System overview) live under `src/stories/`.
- Global decorators (`MemoryRouter`, i18n `Suspense`), theming, and story sort order are configured in `.storybook/preview.tsx`; build tooling in `.storybook/main.ts`.
- Run the sandbox with `yarn storybook` (port 6006); build a static bundle with `yarn build-storybook`. `yarn start` runs the dev server and Storybook together.

---

## 4 · Testing

| Level     | Tool                           | Notes                            |
| --------- | ------------------------------ | -------------------------------- |
| **Unit**  | Vitest + React‑Testing‑Library | Aim > 90 % critical paths        |
| **E2E**   | Playwright                     | Runs on Chrome in CI             |

- Place unit tests in a `*.test.ts` right next to source files.
- E2E tests live in `test/e2e/`.
- All tests must be deterministic, idempotent, and clean up after themselves.
- Assume tests will run in different timezones.
- Avoid the "should" prefix in test names, start with verb phrases that describe the behavior being tested.
- Use real artists, albums, and track titles in tests instead of generic placeholders (when possible).

---

## 5 · Commit & PR rules

### Commits

Use **imperative** format: `Add feature`, `Fix bug`, `Refactor code`, etc.


### Pull Requests

- Title in imperative form, covering overall changes
- **Template sections**: *Motivation*, *Changes*, *Testing*

---

## 6 · Programmatic checks

CI executes:

```sh
yarn prettier:fix # Format code with Prettier
yarn test:unit    # Run all unit tests
yarn typecheck    # Ensure types are consistent
yarn lint         # Ensure code style is consistent
```

Agents **must run** these locally and push only green pipelines.


---

## 7 · Security & privacy

- Never commit `.env*` files or tokens.
- Sanitize all external input.
- Follow **OWASP Top‑10** recommendations.

---

## 8 · Documentation

- Update **README.md** when necessary.
- Keep inline comments to a minimum (only for complex logic).
- Use JSDoc for public functions and components.

---

Strict adherence to this guide ensures humans and AIs can collaborate efficiently and keep Open Scrobbler 🚀 performant and reliable.
