# Beginning Concepts Learning Studio — client deployment template

This directory is **unprovisioned production source**, not a running account service. The existing public Design Studio is a sample builder, and its certificates are deliberately labelled samples. Never put client manuals, learner records, tokens, or production JSON containing answer keys into the public GitHub repository.

## Deliverable

- Learner invitation, registration, password sign-in and private session
- Enrolment-specific modules and server-side assessment scoring with attempt limits
- Central D1 progress, certificate issuance and revocation
- Private R2 manuals and learner-facing PDF.js reader with English narration, search, zoom, bookmarks and download
- Direct landscape PDF certificate download with a real QR to the registry, issued only after completion
- Public verification page with private name comparison rather than public learner names
- Per-client domain and deployment configuration

## Provisioning (requires the client's authorised Cloudflare account)

1. Copy this directory to a private project. Install Wrangler. Create a fresh D1 database and **private** R2 bucket for each client. Do not enable R2 public access.
2. Copy wrangler.example.jsonc to wrangler.jsonc, replace the database name, database UUID, bucket and Worker name. Choose an appropriate rate-limit namespace. Verify current Workers plan, CPU and storage limits before agreeing costs.
3. Apply schema.sql: npx wrangler d1 execute CLIENT_DATABASE --remote --file=schema.sql
4. Set two separately generated high-entropy secrets using npx wrangler secret put ADMIN_TOKEN and npx wrangler secret put PASSWORD_PEPPER. Keep the latter stable; rotating it requires a password migration or reset. Do not commit either secret.
5. Deploy with npx wrangler deploy. Attach the client-owned domain under Worker settings. Use HTTPS only. The /health endpoint checks bindings/secrets, not an end-to-end deployment test.
6. Export the finished course design JSON privately from the Design Studio. Run publish.mjs with the Worker origin, admin token in the environment and a course ID. It uploads course configuration via the admin API and document bytes separately to R2; do not commit the design file. The API supports PDFs up to 80 MB per document subject to plan limits.
7. POST /admin/invite/COURSE_ID with administrator bearer token and JSON email. Send the one-time invitation securely to that intended learner. Invitations expire after seven days. The learner activates at the client domain. POST /admin/revoke/CERTIFICATE_ID to revoke a credential. Do not publish credentials via email or public issue.

## Required before client launch

This template has not been deployed or security-audited. Conduct a full staging test using fictitious accounts: invitation redemption and expiry, session expiry/logout, credential throttling, account recovery process, data deletion/retention, isolation between courses and clients, concurrent assessment attempts, inaccessible unassigned documents, PDF access and large documents on Android/iOS, certificate gating and QR scanning, revoked certificates, accessibility and backup/restore. Configure operational rate limiting and monitoring, dependency pinning/review, privacy notice, support contact and domain ownership. Password recovery and an administrator GUI are not implemented; use a reviewed account recovery process before accepting real learners. Course publishing currently creates a new course ID for curriculum revisions; it does not migrate existing learner results. Certificates are evidence of completion, not accreditation.

The public preview supports PDF uploads up to 25 MB each, 40 MB total; large design files remain local and may be exported. The quote service receives document metadata instead of large PDFs. Arrange secure transfer for final production. PDF read-aloud/search require selectable text; scanned files require separate OCR. The preview uses the module question bank for its final assessment; for high-stakes courses provide a reviewed question bank and assessment policy before launch.

Cloudflare static assets use the ASSETS binding, with the Worker handling routes first. Reference: https://developers.cloudflare.com/workers/static-assets/binding/
