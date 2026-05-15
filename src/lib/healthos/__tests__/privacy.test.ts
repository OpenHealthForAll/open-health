import {describe, expect, it} from "vitest";
import {findPrivacyIssues} from "@/lib/healthos/privacy";

describe("HealthOS privacy scanner", () => {
    it("flags raw artifact references", () => {
        const issues = findPrivacyIssues({source: "runtime/private-record.pdf"});
        expect(issues).toHaveLength(1);
        expect(issues[0].path).toBe("$.source");
    });

    it("flags forbidden private sections", () => {
        const issues = findPrivacyIssues({advisor_chat: ["private note"]});
        expect(issues[0]).toMatchObject({path: "$.advisor_chat", reason: "forbidden private section"});
    });
});
