import {expect, test} from "@playwright/test";
import {allProjects, findProject, projectPath, site, user} from "./content";
import {personaAssets} from "../src/content/assets";

const SAMPLE_AUTHORS = (user.testimonials ?? []).map((testimonial) => testimonial.author);
const PROFILE_URL = user.profile.profileURL;
const featured = user.projects[0];
// A project card without external links, and one with repository links, picked from the content.
const projectWithoutLinks = findProject((project) => project.urlList.length === 0 && project !== featured);
const projectWithLinks = findProject((project) => project.urlList.length > 0);
const projectsWithoutLinks = allProjects.filter((project) => project.urlList.length === 0).slice(0, 2);

test.describe("Content cleanup (#401) testimonials", () => {
    test("the home page does not render the Testimonials section", async ({page}) => {
        await page.goto("/", {waitUntil: "networkidle"});

        await expect(page.locator("section#Testimonials")).toHaveCount(0);
    });

    test("the home page does not show the Testimonials heading", async ({page}) => {
        await page.goto("/", {waitUntil: "networkidle"});

        await expect(page.getByRole("heading", {name: "Testimonials"})).toHaveCount(0);
    });

    for (const author of SAMPLE_AUTHORS) {
        test("the home page does not show the sample testimonial from " + author, async ({page}) => {
            await page.goto("/", {waitUntil: "networkidle"});

            await expect(page.getByText(author)).toHaveCount(0);
        });
    }
});

test.describe("Content cleanup (#401) project code links", () => {
    test("the featured project has no link to the bare GitHub profile", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        await expect(page.locator('main a[href="' + PROFILE_URL + '"]')).toHaveCount(0);
    });

    test("the featured project still links to its case study", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        await expect(page.getByRole("link", {name: "Read case study for " + featured.title})).toHaveAttribute(
            "href",
            projectPath(featured.slug),
        );
    });

    test("a project card without external links has no Code link", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const card = page.locator("article").filter({has: page.getByRole("heading", {name: projectWithoutLinks.title})});

        await expect(card.locator('a[target="_blank"]')).toHaveCount(0);
    });

    test("a project card without external links still shows its case study and details controls", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const card = page.locator("article").filter({has: page.getByRole("heading", {name: projectWithoutLinks.title})});

        await expect(card.getByRole("link", {name: "Read case study for " + projectWithoutLinks.title})).toBeVisible();
    });

    for (const slug of projectsWithoutLinks.map((project) => project.slug)) {
        test("the " + slug + " case study has no View Code link", async ({page}) => {
            await page.goto("/Projects/" + slug, {waitUntil: "networkidle"});

            await expect(page.getByRole("link", {name: /View Code/})).toHaveCount(0);
        });

        test("the " + slug + " case study has no link to the bare GitHub profile", async ({page}) => {
            await page.goto("/Projects/" + slug, {waitUntil: "networkidle"});

            await expect(page.locator('main a[href="' + PROFILE_URL + '"]')).toHaveCount(0);
        });
    }

    test("a project card with repository links keeps them", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        await expect(page.locator('main a[href="' + projectWithLinks.urlList[0].url + '"]')).not.toHaveCount(0);
    });
});

test.describe("Content cleanup (#401) copy", () => {
    test("the Contact brief shows the configured contact brief", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});

        await expect(page.getByText(user.contactInfo.contactBrief)).toBeVisible();
    });

    test("the Contact brief does not contain the old 'and for anyone' wording", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});

        await expect(page.getByText("and for anyone")).toHaveCount(0);
    });

    for (const [index, job] of user.jobs.entries()) {
        test("the " + job.CompanyName + " Experience entry shows its tenure from the content", async ({page}) => {
            await page.goto("/Experience", {waitUntil: "networkidle"});
            await page.getByRole("tab").nth(index).click();

            await expect(page.getByRole("tabpanel").getByText(job.Tenure)).toBeVisible();
        });

        test("the " + job.CompanyName + " Experience entry uses the spaced dash date format", async ({page}) => {
            await page.goto("/Experience", {waitUntil: "networkidle"});
            await page.getByRole("tab").nth(index).click();
            const tenure = await page.getByRole("tabpanel").locator("p.tabular-nums").first().textContent();

            expect(tenure ?? "").toMatch(/^[^\n]*\S - \S/);
        });
    }
});

test.describe("Content cleanup (#401) trailing slashes", () => {
    const singleHopRedirects = [
        {from: "/aboutme/", to: "/AboutMe"},
        {from: "/experience/", to: "/Experience"},
        {from: "/projects/", to: "/Projects"},
        {from: "/contact/", to: "/Contact"},
        {from: "/projects/" + allProjects[allProjects.length - 1].slug + "/", to: projectPath(allProjects[allProjects.length - 1].slug)},
        {from: "/AboutMe/", to: "/AboutMe"},
        {from: "/Experience/", to: "/Experience"},
        {from: projectPath(allProjects[0].slug) + "/", to: projectPath(allProjects[0].slug)},
        {from: "/does-not-exist/", to: "/does-not-exist"},
    ] as const;

    for (const redirect of singleHopRedirects) {
        test(redirect.from + " answers with a single permanent redirect to " + redirect.to, async ({request}) => {
            const response = await request.get(redirect.from, {maxRedirects: 0});

            expect([response.status(), new URL(response.headers()["location"], "http://127.0.0.1").pathname])
                .toEqual([308, redirect.to]);
        });
    }

    test("a lowercase alias with a trailing slash keeps its query string in the redirect", async ({request}) => {
        const response = await request.get("/aboutme/?utm_source=resume", {maxRedirects: 0});

        expect(response.headers()["location"]).toMatch(/\/AboutMe\?utm_source=resume$/);
    });

    test("a lowercase alias with a trailing slash reaches the canonical route in one hop", async ({request}) => {
        const response = await request.get("/aboutme/", {maxRedirects: 0});
        const next = await request.get(new URL(response.headers()["location"], "http://127.0.0.1").pathname, {maxRedirects: 0});

        expect(next.status()).toBe(200);
    });

    test("the root path with a query string is not redirected", async ({request}) => {
        const response = await request.get("/?utm_source=resume", {maxRedirects: 0});

        expect(response.status()).toBe(200);
    });

    test("the configured resume file is served", async ({request}) => {
        const response = await request.get(site.resumePath);

        expect(response.status()).toBe(200);
    });

    test("the legacy resume link answers with a permanent redirect", async ({request}) => {
        const response = await request.get("/Resume.pdf", {maxRedirects: 0});

        expect(response.status()).toBe(308);
    });

    test("the legacy resume link redirects to the configured resume file", async ({request}) => {
        const response = await request.get("/Resume.pdf", {maxRedirects: 0});

        expect(new URL(response.headers()["location"], "http://127.0.0.1").pathname).toBe(site.resumePath);
    });
});

test.describe("Legacy persona asset links (#412)", () => {
    // The old root URL is the file name at the root (the file name at the site root).
    const legacyRootUrl = (currentPath: string) => "/" + currentPath.split("/").pop();
    const legacyAssets = [personaAssets.profile, site.logoPath].map((to) => ({from: legacyRootUrl(to), to}));

    for (const asset of legacyAssets) {
        test(asset.from + " answers with a permanent redirect", async ({request}) => {
            const response = await request.get(asset.from, {maxRedirects: 0});

            expect(response.status()).toBe(308);
        });

        test(asset.from + " redirects to " + asset.to, async ({request}) => {
            const response = await request.get(asset.from, {maxRedirects: 0});

            expect(new URL(response.headers()["location"], "http://127.0.0.1").pathname).toBe(asset.to);
        });

        test("the redirect target of " + asset.from + " is served", async ({request}) => {
            const response = await request.get(asset.to);

            expect(response.status()).toBe(200);
        });
    }
});
