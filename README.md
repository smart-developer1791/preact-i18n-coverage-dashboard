<div align="center">

# ✦ Preact I18n Coverage Dashboard

**A localization QA dashboard for missing keys, stale keys, coverage, and editable locale JSON.**

![Preact](https://img.shields.io/badge/Preact-10-673ab8?style=for-the-badge&logo=preact&logoColor=ffffff)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=for-the-badge&logo=typescript&logoColor=ffffff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=ffffff)
![I18n](https://img.shields.io/badge/I18n-coverage-0284c7?style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=ffffff)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

</div>

---

## Highlights

- **Locale JSON Parsing:** Flattens nested translation files into key paths.
- **Coverage Metrics:** Compares Spanish and German against English base keys.
- **Issue Queue:** Lists missing and stale translation keys.
- **Issue Filters:** Focus the queue on missing, stale, or all translation issues.
- **Missing Stub Export:** Copies a nested JSON stub for missing keys in the active locale.
- **Editable Locale Pane:** Edit the active locale JSON and see coverage update live.
- **Sample Locales:** Includes English, Spanish, and German fixtures.
- **Responsive QA UI:** Works on mobile while keeping a dense desktop workflow.

## Project Structure

```text
src/
|-- main.tsx
|-- app.tsx           # Locale parser, coverage metrics, issues, missing stubs
`-- index.css
```

## Tech Stack

- Preact 10, TypeScript 6, Vite 8
- Tailwind CSS 4
- `lucide-preact`

## Included Sample Data

- `public/sample-en.json`
- `public/sample-es.json`
- `public/sample-de.json`

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Extension Notes & Nuances

- English is treated as the base locale for coverage comparison.
- Nested JSON objects are flattened into dot-path keys for issue tracking.
- Add ICU message validation if pluralization and interpolation coverage become important.

## Build & Checks

```bash
npm run build
npm run preview
```

## Vercel Deployment

The repository includes a Vite-ready `vercel.json` with SPA rewrites.

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

## License

MIT License. See [LICENSE](./LICENSE).
