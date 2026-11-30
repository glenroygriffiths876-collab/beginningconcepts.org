# Mandatory Beginning Concepts branding

Every existing and future browser-facing HTML page, including admin/sign-in pages, standalone tools, demos, shops, event readers, generated templates and error pages, MUST display the official Beginning Concepts logo as its browser-tab favicon, matching the main website. Use the same official assets, not a generic icon or a substitute. For pages on beginningconcepts.org, include the following in the HTML head:

```html
<link rel="icon" type="image/svg+xml" href="/assets/bc-app-icon.svg"><link rel="icon" type="image/avif" href="/assets/brand-logo-hd.avif"><link rel="apple-touch-icon" href="/assets/brand-logo-hd.avif">
```

On separately hosted Beginning Concepts admin/services, use absolute HTTPS URLs to the same assets. Keep the favicon on direct document views even when site navigation is intentionally hidden. The official logo should also remain in the established visual branding wherever appropriate; do not replace client branding on their event documents. Before publishing, run `python scripts/check_branding.py` and verify browser tabs in a real browser. The automated check runs on pushes and pull requests. Do not introduce new unbranded pages.
