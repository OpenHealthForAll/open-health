import {describe, expect, it} from "vitest";
import {buildHealthDataContext} from "@/lib/healthos/context";
import {HEALTHOS_BUNDLE_TYPE} from "@/lib/healthos/bundle";
import bundle from "@/lib/healthos/__fixtures__/synthetic-healthos-bundle-v1.json";

describe("HealthOS chat context", () => {
    it("summarizes HealthOS bundles instead of dumping raw JSON", () => {
        const context = buildHealthDataContext([{type: HEALTHOS_BUNDLE_TYPE, data: bundle}]);
        expect(context).toContain("HealthOS validated bundle generated at 2026-05-15T00:00:00Z");
        expect(context).toContain("Source freshness: ehr_export_a: fresh");
        expect(context).toContain("Weight: 170 lb as of 2026-05-15");
        expect(context).not.toContain("\"landing_summary\"");
    });

    it("preserves legacy health data context behavior", () => {
        const context = buildHealthDataContext([{type: "PERSONAL_INFO", data: {height: "170 cm"}}]);
        expect(context).toContain('PERSONAL_INFO: {"height":"170 cm"}');
    });
});
