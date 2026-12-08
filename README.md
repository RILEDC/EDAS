# EDAS V1

Engineering Design & Assurance System. A local-first React + TypeScript application designed for GitHub Pages.

## Requirements
- Node.js 20 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## GitHub Pages
1. Push this project to a GitHub repository.
2. In `vite.config.ts`, the base path is controlled by `VITE_BASE`.
3. Add a repository variable `VITE_BASE` with value `/<repository-name>/` for a project site.
4. Enable GitHub Pages using GitHub Actions.
5. Use the workflow in `.github/workflows/deploy.yml`.

## Local data and backups
- Project data is stored in IndexedDB in the current browser profile.
- UI preferences are stored in localStorage.
- Use **Data & Backup** to export a complete JSON backup or restore one.
- Browser-local data is not shared between engineers or devices. Clearing browser site data can remove it. Export backups regularly.
- The importer accepts the previous EDAS V3 JSON structure and maps its project, schedule, documents, BOM, DFM/EMC checks, FMEA, costing and Gerber records.

## V1 scope
The app provides a modular foundation and working local-first CRUD for projects, schedule, documents, BOM, DFM, EMC, FMEA, costing, Gerber release checks, reports and backups. The Gerber reader inspects limited RS-274X metadata only; it is not a geometric DRC tool or fabrication sign-off.
