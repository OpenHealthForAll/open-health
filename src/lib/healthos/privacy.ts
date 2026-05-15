export interface PrivacyIssue {
    path: string;
    reason: string;
}

const forbiddenStringPatterns = [
    /[A-Za-z]:\\/,
    /\/Users\/[^/\s]+/,
    /\bruntime\//i,
    /\.sqlite3?\b/i,
    /\.db\b/i,
    /\.pdf\b/i,
    /\.vcf\b/i,
    /\braw_payload\b/i,
    /\badvisor[_ -]?chat\b/i,
];

const forbiddenKeys = new Set([
    "raw_payload",
    "rawPayload",
    "advisor_chat",
    "advisorChat",
    "mood_log",
    "moodLog",
    "experiments",
    "appendix_sources",
    "appendixSources",
    "unapproved_genetics",
    "unapprovedGenetics",
]);

export function findPrivacyIssues(value: unknown, path = "$"): PrivacyIssue[] {
    const issues: PrivacyIssue[] = [];

    if (typeof value === "string") {
        for (const pattern of forbiddenStringPatterns) {
            if (pattern.test(value)) {
                issues.push({path, reason: "forbidden private artifact reference"});
                break;
            }
        }
        return issues;
    }

    if (Array.isArray(value)) {
        value.forEach((item, index) => {
            issues.push(...findPrivacyIssues(item, `${path}[${index}]`));
        });
        return issues;
    }

    if (value && typeof value === "object") {
        for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
            const nestedPath = `${path}.${key}`;
            if (forbiddenKeys.has(key)) {
                issues.push({path: nestedPath, reason: "forbidden private section"});
            }
            issues.push(...findPrivacyIssues(nested, nestedPath));
        }
    }

    return issues;
}
