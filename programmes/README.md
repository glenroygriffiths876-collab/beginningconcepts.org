# BC Digital Programmes

## Staff workflow
Open `/programmes/publish/`, connect with a short-lived fine-grained GitHub token limited to this repository (Contents read/write), enter an event title, upload an approved PDF up to 15 MB, confirm public publication, and publish. The publisher creates a PDF and per-event JSON manifest in one non-forced commit. Check live publication before sharing. Open the reader and choose QR code, then download the branded card or compact QR. The event URL is `/programmes/?event=SLUG`. Keep the slug unchanged to replace a programme and preserve its QR. Word documents must first be exported to PDF. No Railway service required. No token is stored by the publisher; only staff should use it. Revoke unused tokens. The reader loads libraries from CDNs.

## Public hosting
Only publish documents with explicit permission. The repository and approved documents are public; a hidden PDF download button is not access control. Local preview is not publication. Enquiries are submitted via email/WhatsApp. Downloaded PDFs retain their original pages and append a branded colophon with a homepage QR. QR cards retain a quiet zone and link directly to the event reader. The older `events.json` registry remains a compatibility fallback. Free launch access is enabled; no payments are collected.
