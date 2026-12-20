# FormSathi project status

## Current checkpoint

- Stack: React 18, TypeScript, Vite, Tailwind CSS.
- Existing app: English and Bengali navigation; portal, scheme, SSC and scholarship discovery; application guides, local checklists, eligibility and final review; tracker; official-site checker; browser-based image and PDF utilities.
- Current UI work: consistent typography, spacing, form controls and card layouts across pages; clearer mobile layouts; advanced field and correction guidance is collapsed until requested.
- Smart Document Checker: configurable starter requirements for scholarships, government services, college admission, examinations and jobs; document statuses and progress; local upload, preview, replacement and removal; file signature/size checks; PDF.js page/text checks; image dimension, blankness and cautious blur checks; optional Tesseract.js OCR in the browser; optional name/date text matching; advisory cross-file mismatch warnings; summary report.
- Privacy: uploaded files and extracted document text are held only in page memory and are not sent to FormSathi. OCR downloads its engine and language data from public CDNs; document bytes remain in the browser. No identity numbers, credentials or OTPs are requested.
- Validity rules: no expiration rules are configured until an official source and check date are verified. Application checklists are common starter lists, not a substitute for each provider's current notice.
- Verification: `npm run build` passes. The deployed checker rendered at a 390 px mobile viewport in English and Bengali without horizontal overflow. Synthetic PNG/JPG decoding and PDF page/text extraction passed; corrupt PDF, empty file, unsupported extension and size-limit cases were checked directly. Browser file-picker upload and live OCR could not be verified because the browser automation bridge timed out.

## Remaining work

- Add and source more form categories, including college admissions and employment.
- Add PDF compression, PDF splitting and merging of existing PDFs.
- Add Privacy Policy and Terms pages.
- Optional accounts, cloud-synced user dashboard and database are not implemented.
- Protected admin tools and a secure AI assistant are not implemented.
- Verify official eligibility and deadline data against each current provider cycle.
- Exact document rules and validity dates must be verified for each specific scheme, exam, college or employer before changing a starter checklist into an official requirement list.
- Verify the optional OCR button end to end in a browser with access to the Tesseract.js worker and language-data CDNs.
