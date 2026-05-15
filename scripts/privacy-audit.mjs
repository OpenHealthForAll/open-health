#!/usr/bin/env node

import {execFileSync} from "node:child_process";
import {readFileSync, statSync} from "node:fs";
import {extname, sep} from "node:path";

const forbiddenExtensions = new Set([
    ".db",
    ".sqlite",
    ".sqlite3",
    ".pdf",
    ".vcf",
    ".mhtml",
    ".zip",
    ".7z",
]);

const forbiddenPathParts = [
    "runtime",
    ".planning",
    ".claude",
    "raw-data",
    "raw_exports",
    "public/uploads",
];

const builtInTerms = [
    ["private", "provider", "a"].join("-"),
    ["private", "patient", "name"].join("-"),
    ["real", "patient", "name"].join("-"),
];

function trackedFiles() {
    return execFileSync("git", ["ls-files"], {encoding: "utf8"})
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function extraTerms() {
    const file = process.env.PRIVACY_AUDIT_DENYLIST;
    if (!file) return [];
    return readFileSync(file, "utf8")
        .split(/\r?\n/)
        .map((line) => line.trim().toLowerCase())
        .filter((line) => line && !line.startsWith("#"));
}

function isLikelyText(file) {
    try {
        const stat = statSync(file);
        if (stat.size > 1_000_000) return false;
        const data = readFileSync(file);
        return !data.includes(0);
    } catch {
        return false;
    }
}

function normalizedPath(file) {
    return file.split(sep).join("/");
}

function audit(files) {
    const findings = [];
    const terms = [...builtInTerms, ...extraTerms()];

    for (const file of files) {
        const path = normalizedPath(file);
        const lowerPath = path.toLowerCase();
        const extension = extname(path).toLowerCase();

        if (lowerPath === "public/uploads/.gitkeep") continue;

        if (forbiddenExtensions.has(extension)) {
            findings.push(`${path}: forbidden extension ${extension}`);
        }

        for (const part of forbiddenPathParts) {
            if (lowerPath === part || lowerPath.startsWith(`${part}/`) || lowerPath.includes(`/${part}/`)) {
                findings.push(`${path}: forbidden private/generated path`);
            }
        }

        if (!isLikelyText(file)) continue;

        const text = readFileSync(file, "utf8").toLowerCase();
        for (const term of terms) {
            if (term && text.includes(term)) {
                findings.push(`${path}: forbidden privacy marker`);
            }
        }
    }

    return findings;
}

const findings = audit(trackedFiles());
if (findings.length > 0) {
    console.error("Privacy audit failed:");
    for (const finding of findings) console.error(`- ${finding}`);
    process.exit(1);
}

console.log("Privacy audit passed.");
