# TheLiveROOM Vault Architecture

## Production target

- **Frontend:** GitHub Pages
- **Repository and deployment:** GitHub
- **Authentication, database, and server functions:** Supabase
- **Audio and ZIP storage:** Private Google Drive
- **Administration:** Admin V3 portal

## Security boundary

The public GitHub Pages repository must never contain:

- Google Drive sharing links or file IDs intended to remain private
- Google OAuth secrets or refresh tokens
- Supabase service-role keys
- customer orders, payment proofs, or download logs
- Audio DB snapshots containing private file-system paths

Admin V3 will send authorized changes to Supabase. Supabase Edge Functions will validate the administrator, store private Drive file IDs, authorize customer downloads, and manage temporary Drive permissions.

## Product model

- `TRACK`: one MP3 or FLAC file
- `PACK`: one pre-created ZIP file for a Remix Services folder

Every product will use a permanent ID. Folder names and filenames remain display metadata, not security identifiers.
