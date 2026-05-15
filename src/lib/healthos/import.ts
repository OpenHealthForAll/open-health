import {HEALTHOS_BUNDLE_TYPE, healthOsBundleMetadata, parseHealthOsBundle} from "@/lib/healthos/bundle";

export function buildHealthOsImportData(input: unknown, authorId: string) {
    const bundle = parseHealthOsBundle(input);

    return {
        type: HEALTHOS_BUNDLE_TYPE,
        status: "COMPLETED",
        data: JSON.parse(JSON.stringify(bundle)),
        metadata: healthOsBundleMetadata(bundle),
        authorId,
    };
}
