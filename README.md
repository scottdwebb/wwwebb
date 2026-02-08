# WorldWideWebb Portfolio

Professional developer portfolio built with semantic HTML, modern SCSS, and Bootstrap 5, focused on accessibility, responsiveness, and clean architecture.

## Features

- Responsive layout using Bootstrap 5 and custom SCSS.
- Accessible navigation with ScrollSpy and dynamic `document.title`.
- Themed logo switching (light/dark) based on active theme.
- Section-based single-page layout: Home, About, Services, Contact.
- Clean, production-ready Sass build pipeline.

## Tech Stack

- HTML5, ARIA, and WAI‑ARIA best practices
- SCSS (compiled with Dart Sass)
- Bootstrap 5.3
- Bootstrap Icons
- Vanilla JavaScript (no frameworks)

## Project Structure

```text
wwwebb/
  css/          # Compiled CSS output (from SCSS)
  js/           # Main JS (ScrollSpy + title + theme behavior)
  scss/         # Source styles (partials, components, layout)
  images/       # Logos and static imagery
  index.html    # Main single-page application
  package.json  # npm metadata and scripts
  .gitignore    # Repository ignore rules
```

(Other support folders like `dev/`, `doc/`, `uploads/`, and local configs are intentionally ignored from version control.)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run Sass in watch mode during development:

   ```bash
   npm run sass:watch
   ```

3. Open `index.html` directly in your browser or via your preferred local server.

## Build for Production

Generate a compressed CSS build:

```bash
npm run sass:prod
```

This compiles `scss/main.scss` to a minified `css/main.css` suitable for deployment.

## ScrollSpy & Dynamic Titles

- The `<body>` acts as the ScrollSpy container and uses `data-bs-target="#navbar-custom"` and `data-bs-offset` tuned to the header height.
- A small JS module:
  - Listens to `activate` events from ScrollSpy.
  - Finds the active nav link.
  - Updates `document.title` to `Section | WorldWideWebb`.

This keeps the browser tab title in sync with the section currently in view.

## Accessibility

- Landmarks (`<header>`, `<main>`, `<nav>`, `<section>`) for clear structure.
- Keyboard-focusable navigation with ARIA roles.
- Tooltip usage constrained to enhance, not replace, visible labels.
- Color and contrast tuned to remain readable in both light and dark themes.

## Development Scripts

Defined in `package.json`:

- `npm run sass` – One-off compile `scss/main.scss` → `css/main.css`.
- `npm run sass:watch` – Watch and recompile SCSS during development.
- `npm run sass:prod` – Compressed production build.

## Notes

- The repository is deliberately scoped to source and essential build artifacts only.
- All secrets and machine-specific settings live outside the repo (e.g., `.env`, `.vscode`, local configs).
