# File-based portfolio library

Only put files intended for public distribution here. Everything under `public/`
is publicly accessible; never put credentials, private keys, notes or drafts here.

- `resume/` — one current resume PDF. It powers the homepage download link.
- `reports/<Platform>/` — completed machine report PDFs, grouped by platform.
- `certificates/<Issuer>/` — certificate PDFs, grouped by issuer.

Add a PDF to the appropriate folder, then restart dev or build/deploy. The catalog
is regenerated automatically; no admin or database entry is needed. New category
folders automatically appear as filter options. Only PDFs enter the catalog.
Do not copy complete lab directories: they often contain sensitive working files.

The original file is downloaded without conversion. Use a readable filename, or
add an optional adjacent `Example.pdf.json` file containing:

```json
{ "title": "A readable document title" }
```

To remove a document from public access, remove its PDF and deploy again.
`{ "hidden": true }` only hides it from the catalog, NOT from public access.
Commit the PDFs and generated `src/generated/library.json` together. The build
regenerates the manifest as an additional safeguard. Run `pnpm library:index`
from `apps/web` to refresh it manually. Existing PDF bytes are never changed.
