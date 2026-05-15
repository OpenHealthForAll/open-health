import {findPrivacyIssues, PrivacyIssue} from "@/lib/healthos/privacy";

export const HEALTHOS_BUNDLE_TYPE = "HEALTHOS_BUNDLE";
export const HEALTHOS_BUNDLE_VERSION = "1";

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | {[key: string]: JsonValue};
export type JsonRecord = {[key: string]: JsonValue};

export interface HealthOsFreshnessRecord {
    source_family: string;
    freshness_status: string;
    last_successful_refresh?: string | null;
    last_attempted_refresh?: string | null;
    expected_cadence_hours?: number | null;
    notes?: string | null;
}

export interface HealthOsMetricSummary {
    label: string;
    value: string | number | null;
    unit?: string | null;
    as_of?: string | null;
    status?: string | null;
    source_family?: string | null;
}

export interface HealthOsClinicianPacket {
    generated_at?: string | null;
    summary?: string | null;
    sections?: Record<string, JsonValue>[];
}

export interface HealthOsBundleV1 {
    bundle_version: "1";
    generated_at: string;
    source_freshness: HealthOsFreshnessRecord[];
    landing_summary: HealthOsMetricSummary[];
    clinician_packet: HealthOsClinicianPacket;
    metrics: JsonRecord[];
    provenance: JsonRecord[];
    warnings: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function requireString(record: Record<string, unknown>, key: string): string {
    const value = record[key];
    if (typeof value !== "string" || value.trim() === "") {
        throw new Error(`HealthOS bundle is missing string field: ${key}`);
    }
    return value;
}

function requireArray(record: Record<string, unknown>, key: string): unknown[] {
    const value = record[key];
    if (!Array.isArray(value)) {
        throw new Error(`HealthOS bundle is missing array field: ${key}`);
    }
    return value;
}

function requireRecord(record: Record<string, unknown>, key: string): Record<string, unknown> {
    const value = record[key];
    if (!isRecord(value)) {
        throw new Error(`HealthOS bundle is missing object field: ${key}`);
    }
    return value;
}

function validateFreshness(records: unknown[]): HealthOsFreshnessRecord[] {
    return records.map((record, index) => {
        if (!isRecord(record)) throw new Error(`source_freshness[${index}] must be an object`);
        requireString(record, "source_family");
        requireString(record, "freshness_status");
        return record as unknown as HealthOsFreshnessRecord;
    });
}

function validateLandingSummary(records: unknown[]): HealthOsMetricSummary[] {
    return records.map((record, index) => {
        if (!isRecord(record)) throw new Error(`landing_summary[${index}] must be an object`);
        requireString(record, "label");
        return record as unknown as HealthOsMetricSummary;
    });
}

export function findHealthOsBundlePrivacyIssues(input: unknown): PrivacyIssue[] {
    return findPrivacyIssues(input);
}

export function parseHealthOsBundle(input: unknown): HealthOsBundleV1 {
    if (!isRecord(input)) {
        throw new Error("HealthOS bundle must be a JSON object");
    }

    const bundleVersion = requireString(input, "bundle_version");
    if (bundleVersion !== HEALTHOS_BUNDLE_VERSION) {
        throw new Error(`Unsupported HealthOS bundle version: ${bundleVersion}`);
    }

    const bundle = {
        ...input,
        bundle_version: HEALTHOS_BUNDLE_VERSION,
        generated_at: requireString(input, "generated_at"),
        source_freshness: validateFreshness(requireArray(input, "source_freshness")),
        landing_summary: validateLandingSummary(requireArray(input, "landing_summary")),
        clinician_packet: requireRecord(input, "clinician_packet") as HealthOsClinicianPacket,
        metrics: requireArray(input, "metrics") as JsonRecord[],
        provenance: requireArray(input, "provenance") as JsonRecord[],
        warnings: requireArray(input, "warnings").map((warning, index) => {
            if (typeof warning !== "string") throw new Error(`warnings[${index}] must be a string`);
            return warning;
        }),
    } satisfies HealthOsBundleV1;

    const privacyIssues = findHealthOsBundlePrivacyIssues(bundle);
    if (privacyIssues.length > 0) {
        throw new Error(`HealthOS bundle contains private or raw artifact references: ${privacyIssues[0].path}`);
    }

    return bundle;
}

export function healthOsBundleMetadata(bundle: HealthOsBundleV1): JsonRecord {
    return {
        bundle_version: bundle.bundle_version,
        generated_at: bundle.generated_at,
        source_count: bundle.source_freshness.length,
        metric_count: bundle.metrics.length,
        warning_count: bundle.warnings.length,
    };
}
