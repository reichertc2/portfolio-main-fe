#!/usr/bin/env node
/**
 * Persona swap check (#412).
 *
 * Changes the persona in the central files only (name, SEO title, email and one project title and
 * slug) and renames the resume in src/site.config.ts, then runs type-check, unit tests, the
 * production build and the E2E suite, and checks the built pages render the new values and not the
 * old ones and that /Resume.pdf redirects to the renamed resume. The central files and the renamed
 * resume are restored afterwards, including when a step fails or the run is interrupted.
 *
 * Usage: node scripts/persona-swap-check.mjs
 * PLAYWRIGHT_PORT selects the port (default 3412).
 */
import {spawn, spawnSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const port = process.env.PLAYWRIGHT_PORT || "3412";
const SITE_CONFIG = "src/site.config.ts";
const PERSONA = "src/content/persona.ts";
const PROJECTS = "src/content/projects.ts";

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

/** Reads the current value of a quoted field, so the script holds no persona literals itself. */
const field = (file, key, occurrence = 0) => {
    const matches = [...read(file).matchAll(new RegExp("^\\s*" + key + ": \"([^\"]+)\"", "gm"))];
    if (!matches[occurrence]) {
        throw new Error("Could not read " + key + " from " + file);
    }
    return matches[occurrence][1];
};

/** Reads resume.path, the first "path" inside the resume block of src/site.config.ts. */
const resumePath = () => {
    const source = read(SITE_CONFIG);
    const block = source.slice(source.indexOf("resume: {"));
    const match = block.match(/path: "([^"]+)"/);
    if (!match) {
        throw new Error("Could not read resume.path from " + SITE_CONFIG);
    }
    return match[1];
};

const currentResumePath = resumePath();
const renamedResumePath = "/persona/Swapped_Resume.pdf";

const swap = {
    name: [field(PERSONA, "name"), "Jordan Rivers"],
    siteName: [field(SITE_CONFIG, "name"), "Jordan Rivers Portfolio"],
    seoTitle: [field(SITE_CONFIG, "title"), "Jordan Rivers"],
    email: [field(PERSONA, "email"), "hello@jordanrivers.example"],
    projectSlug: [field(PROJECTS, "slug"), "budget-planner-demo"],
    projectTitle: [field(PROJECTS, "title"), "Budget Planner Demo"],
    resume: [currentResumePath, renamedResumePath],
};

/** Central file -> replacements applied to it. */
const edits = {
    [SITE_CONFIG]: [["name", swap.siteName], ["title", swap.seoTitle], ["path", swap.resume]],
    [PERSONA]: [["name", swap.name], ["email", swap.email]],
    [PROJECTS]: [["title", swap.projectTitle], ["slug", swap.projectSlug]],
};

const publicFile = (urlPath) => path.join(root, "public", urlPath.replace(/^\//, ""));

const backups = new Map();
let renamedResume = null;

/** Replaces the quoted value of one field (by key), so two fields that share a value stay independent. */
const replaceField = (text, key, [from, to]) => {
    const needle = key + ': "' + from + '"';
    const index = text.indexOf(needle);
    if (index < 0) {
        throw new Error('Expected to find ' + needle + ' in a central file');
    }
    return text.slice(0, index) + key + ': "' + to + '"' + text.slice(index + needle.length);
};

const applySwap = () => {
    for (const [file, replacements] of Object.entries(edits)) {
        const full = path.join(root, file);
        const original = fs.readFileSync(full, 'utf8');
        backups.set(full, original);
        let swapped = replacements.reduce((text, [key, pair]) => replaceField(text, key, pair), original);
        if (file === PROJECTS) {
            // The swapped project's alt text repeats its title; rename it too so the old title is gone.
            swapped = swapped.split(swap.projectTitle[0]).join(swap.projectTitle[1]);
        }
        fs.writeFileSync(full, swapped);
        console.log('swapped ' + file);
    }
// Move the resume to the renamed path so the redirect target is a real file.
    fs.renameSync(publicFile(currentResumePath), publicFile(renamedResumePath));
    renamedResume = true;
    console.log("renamed public" + currentResumePath + " to public" + renamedResumePath);
};

const restore = () => {
    for (const [full, original] of backups) {
        fs.writeFileSync(full, original);
    }
    if (backups.size > 0) {
        console.log("restored " + backups.size + " central files");
    }
    backups.clear();
    if (renamedResume && fs.existsSync(publicFile(renamedResumePath))) {
        fs.renameSync(publicFile(renamedResumePath), publicFile(currentResumePath));
        console.log("restored public" + currentResumePath);
    }
    renamedResume = null;
};

const run = (label, command, args, env = {}) => {
    console.log("\n=== " + label + ": " + command + " " + args.join(" "));
    const result = spawnSync(command, args, {cwd: root, stdio: "inherit", env: {...process.env, ...env}});
    if (result.status !== 0) {
        throw new Error(label + " failed with exit code " + result.status);
    }
    console.log("=== " + label + " passed");
};

const waitForServer = async () => {
    for (let attempt = 0; attempt < 60; attempt++) {
        try {
            await fetch("http://127.0.0.1:" + port + "/");
            return;
        } catch {
            await new Promise((resolve) => setTimeout(resolve, 1000));
        }
    }
    throw new Error("Server on port " + port + " did not start");
};

const checkRenderedPages = async () => {
    console.log("\n=== Rendered pages show the swapped persona");
    const child = spawn("npx", ["next", "start", "--hostname", "127.0.0.1", "--port", port], {cwd: root, stdio: "ignore"});
    try {
        await waitForServer();
        const checks = [
            ["/", swap.name[1], swap.name[0]],
            ["/Contact", swap.email[1], swap.email[0]],
            ["/Projects", swap.projectTitle[1], swap.projectTitle[0]],
            ["/Projects/" + swap.projectSlug[1], swap.projectTitle[1], swap.projectTitle[0]],
        ];
        for (const [route, expected, old] of checks) {
            const response = await fetch("http://127.0.0.1:" + port + route);
            const text = (await response.text()).replace(/<!--.*?-->/g, "");
            if (response.status !== 200 || !text.includes(expected) || text.includes(old)) {
                throw new Error(route + ": status " + response.status + ", new value present: " + text.includes(expected) + ", old value present: " + text.includes(old));
            }
            console.log(route + " -> " + response.status + ", shows " + JSON.stringify(expected) + ", old value absent");
        }
        const resume = await fetch("http://127.0.0.1:" + port + "/Resume.pdf", {redirect: "manual"});
        const location = resume.headers.get("location") ?? "";
        console.log("/Resume.pdf -> " + resume.status + " " + location);
        if (resume.status !== 308 || new URL(location, "http://127.0.0.1").pathname !== renamedResumePath) {
            throw new Error("/Resume.pdf did not redirect to the renamed resume " + renamedResumePath);
        }
        const renamed = await fetch("http://127.0.0.1:" + port + renamedResumePath);
        console.log(renamedResumePath + " -> " + renamed.status);
        if (renamed.status !== 200) {
            throw new Error(renamedResumePath + " is not served");
        }
    } finally {
        child.kill();
    }
    console.log("=== Rendered pages check passed");
};

process.on("SIGINT", () => {
    restore();
    process.exit(130);
});
process.on("SIGTERM", () => {
    restore();
    process.exit(143);
});

let failed = false;
try {
    applySwap();
    run("Type-check", "npm", ["run", "type-check"]);
    run("Unit tests", "npm", ["test"]);
    run("Build", "npm", ["run", "build"]);
    run("E2E tests", "npm", ["run", "test:e2e"], {PLAYWRIGHT_PORT: port});
    await checkRenderedPages();
    console.log("\nPersona swap check PASSED");
} catch (error) {
    failed = true;
    console.error("\nPersona swap check FAILED: " + error.message);
} finally {
    restore();
}
process.exit(failed ? 1 : 0);
