import {describe, expect, it} from "vitest";
import {HEALTHOS_BUNDLE_TYPE, parseHealthOsBundle} from "@/lib/healthos/bundle";
import {buildHealthOsImportData} from "@/lib/healthos/import";
import bundle from "@/lib/healthos/__fixtures__/synthetic-healthos-bundle-v1.json";

describe("HealthOS bundle validation", () => {
    it("accepts a synthetic v1 bundle", () => {
        expect(parseHealthOsBundle(bundle).bundle_version).toBe("1");
    });

    it("rejects unsupported versions", () => {
        expect(() => parseHealthOsBundle({...bundle, bundle_version: "2"})).toThrow(
            /Unsupported HealthOS bundle version/,
        );
    });

    it("rejects raw artifact references", () => {
        expect(() =>
            parseHealthOsBundle({
                ...bundle,
                provenance: [{source_path: "runtime/private-record.pdf"}],
            }),
        ).toThrow(/private or raw artifact/);
    });

    it("builds import data for OpenHealth HealthData rows", () => {
        const data = buildHealthOsImportData(bundle, "user_1");
        expect(data.type).toBe(HEALTHOS_BUNDLE_TYPE);
        expect(data.authorId).toBe("user_1");
        expect(data.metadata).toMatchObject({bundle_version: "1", source_count: 2});
    });
});
