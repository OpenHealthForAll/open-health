import {HEALTHOS_BUNDLE_TYPE, parseHealthOsBundle} from "@/lib/healthos/bundle";

interface HealthDataLike {
    type: string;
    data: unknown;
}

function compact(value: unknown): string {
    if (value === null || value === undefined || value === "") return "unknown";
    return String(value);
}

function summarizeHealthOsBundle(data: unknown): string {
    const bundle = parseHealthOsBundle(data);
    const freshness = bundle.source_freshness
        .map((record) => `${record.source_family}: ${record.freshness_status}`)
        .slice(0, 12)
        .join("; ");
    const landingSummary = bundle.landing_summary
        .map((metric) => {
            const unit = metric.unit ? ` ${metric.unit}` : "";
            const asOf = metric.as_of ? ` as of ${metric.as_of}` : "";
            return `${metric.label}: ${compact(metric.value)}${unit}${asOf}`;
        })
        .slice(0, 20)
        .join("; ");
    const warnings = bundle.warnings.slice(0, 8).join("; ");
    const packetSummary = bundle.clinician_packet.summary
        ? `Clinician packet summary: ${bundle.clinician_packet.summary}`
        : "Clinician packet summary: unavailable";

    return [
        `HealthOS validated bundle generated at ${bundle.generated_at}.`,
        freshness ? `Source freshness: ${freshness}.` : "Source freshness: none reported.",
        landingSummary ? `Validated metrics: ${landingSummary}.` : "Validated metrics: none reported.",
        warnings ? `Warnings: ${warnings}.` : "Warnings: none reported.",
        packetSummary,
        `Provenance records: ${bundle.provenance.length}; metric records: ${bundle.metrics.length}.`,
    ].join("\n");
}

export function buildHealthDataContext(healthDataList: HealthDataLike[]): string {
    const contexts = healthDataList.map((healthData) => {
        if (healthData.type === HEALTHOS_BUNDLE_TYPE) {
            return `${HEALTHOS_BUNDLE_TYPE}:\n${summarizeHealthOsBundle(healthData.data)}`;
        }
        return `${healthData.type}: ${JSON.stringify(healthData.data)}`;
    });

    return `Health data sources:\n${contexts.join("\n")}`;
}
