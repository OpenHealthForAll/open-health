# Security Policy

## Health Data and PHI

Do not attach real health records, raw exports, screenshots, PDFs, genetic files,
database files, tokens, or other private health information to public issues,
pull requests, discussions, or test fixtures.

Use synthetic fixtures only. Good examples are Synthea-generated records,
hand-authored fake lab results, and intentionally fake source names such as
`ehr_export_a` or `wearable_export_a`.

## Reporting Sensitive Data Exposure

If private health data or credentials are found in the public repository:

1. Stop sharing the affected branch, PR, or release.
2. Remove the public artifact or repository history containing the exposure.
3. Rotate any exposed credentials or tokens.
4. Replace the example with synthetic data.
5. Add a regression case to the privacy audit.

Do not preserve sensitive line contents in issue comments, logs, or review notes.
