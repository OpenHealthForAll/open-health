# RFC: Validated Health Data Engine for OpenHealth

## Proposal

HealthOS should enter OpenHealth as a validated health-data engine, not as a
parallel app. OpenHealth keeps the product surface: onboarding, auth, chat,
model/provider setup, and community. HealthOS contributes a system-of-record
layer for staged ingestion, validation, quarantine, source freshness,
provenance, current views, synthetic fixtures, and source-cited summaries.

## Licensing

Code contributed to OpenHealth is expected to be AGPL-3.0-compatible.

## Privacy Boundary

No private runtime data, raw exports, generated health reports, real fixtures,
credentials, local paths, personal provider labels, or personal clinical facts
should be contributed. All examples must be synthetic.

## First Integration Slice

The first code slice adds a `HealthOS Bundle v1` import boundary using the
existing `HealthData` table. It avoids a Prisma schema migration while giving
OpenHealth a structured way to ingest validated HealthOS summaries.

The bundle import route stores `type = "HEALTHOS_BUNDLE"` and chat context uses
a concise source-aware summary instead of dumping raw JSON into prompts.

## Follow-Up Work

After maintainers accept this direction, future PRs can add a stdlib-only
Python sidecar for the sanitized HealthOS core, then connector families one at
a time using synthetic fixtures.
