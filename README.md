# TheLiveROOM Vault

TheLiveROOM Vault is a DJ music storefront and catalog-management project.

## Current prototype

- public homepage and music browser
- Collection, Series, Pack, and Track catalog hierarchy
- individual MP3/FLAC cart products
- Remix Services ZIP pack products
- checkout, receipt, and local order dashboard
- Snap2HTML catalog importer
- Admin V3 Library Builder and Download Manager

## Planned production architecture

- GitHub Pages for the static frontend
- Supabase for authentication, orders, products, payments, and secure server functions
- private Google Drive files and pre-created Remix Services ZIP packages
- temporary, customer-specific download authorization

## Local development

Use a local web server rather than opening the HTML files directly. In VS Code, Live Server is suitable for the current static prototype.

The catalog is loaded from:

```text
assets/data/songs.json
```

The generated pack hierarchy is loaded from:

```text
assets/data/library.json
```

## Important security rule

Do not commit Google Drive links, credentials, payment data, customer information, Audio DB snapshots, or private download mappings to this repository.

See `docs/ARCHITECTURE.md` for the production design and `docs/PHASE-1-REPORT.md` for the stabilization changes.
