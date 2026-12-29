import AxeBuilder from "@axe-core/playwright";
import {expect, test} from "@playwright/test";
import {allProjects, projectPath} from "./content";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SCHEMES = ["light", "dark"] as const;
const WIDTHS = [
    {width: 320, height: 720},
    {width: 375, height: 812},
    {width: 768, height: 1024},
    {width: 1024, height: 900},
    {width: 1440, height: 900},
] as const;
const ROUTES = ["/", "/AboutMe", "/Experience", "/Projects", "/Contact", "/does-not-exist"] as const;

const LOWERCASE_REDIRECTS = [
    {from: "/aboutme", to: "/AboutMe"},
    {from: "/experience", to: "/Experience"},
    {from: "/projects", to: "/Projects"},
    {from: "/projects/" + allProjects[0].slug, to: projectPath(allProjects[0].slug)},
    {from: "/contact", to: "/Contact"},
    {from: "/styleguide", to: "/StyleGuide"},
] as const;

test.describe("Live-site polish (#396) lowercase redirects", () => {
    for (const redirect of LOWERCASE_REDIRECTS) {
        test(`${redirect.from} answers with a single permanent redirect to ${redirect.to}`, async ({request}) => {
            const response = await request.get(redirect.from, {maxRedirects: 0});

            expect([response.status(), new URL(response.headers()["location"], "http://127.0.0.1").pathname])
                .toEqual([308, redirect.to]);
        });

        test(`${redirect.from} ends on ${redirect.to} after following redirects`, async ({request}) => {
            const response = await request.get(redirect.from);
            // /StyleGuide is switched off for the live site (#401), so its canonical route answers 404.
            const expectedStatus = redirect.to === "/StyleGuide" ? 404 : 200;

            expect([response.status(), new URL(response.url()).pathname]).toEqual([expectedStatus, redirect.to]);
        });
    }

    test("/articles redirects once to /Articles", async ({request}) => {
        const response = await request.get("/articles", {maxRedirects: 0});

        expect([response.status(), new URL(response.headers()["location"], "http://127.0.0.1").pathname])
            .toEqual([308, "/Articles"]);
    });

    test("/articles still ends on HTTP 404 because the Articles section is switched off", async ({request}) => {
        const response = await request.get("/articles");

        expect(response.status()).toBe(404);
    });

    test("/Articles still returns HTTP 404", async ({request}) => {
        const response = await request.get("/Articles");

        expect(response.status()).toBe(404);
    });

    for (const canonical of ["/AboutMe", "/Experience", "/Projects", projectPath(allProjects[0].slug), "/Contact"]) {
        test(`${canonical} is not redirected`, async ({request}) => {
            const response = await request.get(canonical, {maxRedirects: 0});

            expect(response.status()).toBe(200);
        });
    }

    test("/StyleGuide is not redirected and returns HTTP 404 because the Style Guide section is switched off", async ({request}) => {
        const response = await request.get("/StyleGuide", {maxRedirects: 0});

        expect(response.status()).toBe(404);
    });

    test("sitemap.xml keeps the canonical PascalCase routes", async ({request}) => {
        const xml = await (await request.get("/sitemap.xml")).text();
        const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => new URL(match[1]).pathname);

        expect(paths).toEqual(expect.arrayContaining(["/AboutMe", "/Experience", "/Projects", "/Contact"]));
    });

    test("sitemap.xml lists no lowercase section routes", async ({request}) => {
        const xml = await (await request.get("/sitemap.xml")).text();

        expect(xml).not.toMatch(/<loc>[^<]*\/(aboutme|experience|projects|contact|styleguide)[<\/]/);
    });

    test("/AboutMe keeps its canonical link in PascalCase", async ({page}) => {
        await page.goto("/AboutMe", {waitUntil: "networkidle"});

        expect(await page.locator("link[rel='canonical']").getAttribute("href")).toMatch(/\/AboutMe$/);
    });

    test("the not-found page still returns HTTP 404", async ({request}) => {
        const response = await request.get("/does-not-exist");

        expect(response.status()).toBe(404);
    });

    for (const oddCasing of ["/ABOUTME", "/Aboutme", "/PROJECTS", "/EXPERIENCE"]) {
        test(`${oddCasing} is not redirected and returns HTTP 404`, async ({request}) => {
            const response = await request.get(oddCasing, {maxRedirects: 0});

            expect(response.status()).toBe(404);
        });
    }

    test("a lowercase alias keeps its query string in the redirect", async ({request}) => {
        const response = await request.get("/contact?utm_source=resume", {maxRedirects: 0});

        expect(response.headers()["location"]).toMatch(/\/Contact\?utm_source=resume$/);
    });

    test("a lowercase alias with a trailing slash ends on the canonical route with HTTP 200", async ({request}) => {
        const response = await request.get("/aboutme/");

        expect([response.status(), new URL(response.url()).pathname]).toEqual([200, "/AboutMe"]);
    });

    for (const slug of allProjects.slice(1).map((project) => project.slug)) {
        test(`/projects/${slug} answers with a single permanent redirect to /Projects/${slug}`, async ({request}) => {
            const response = await request.get(`/projects/${slug}`, {maxRedirects: 0});

            expect([response.status(), new URL(response.headers()["location"], "http://127.0.0.1").pathname])
                .toEqual([308, `/Projects/${slug}`]);
        });
    }

    test("the not-found page still has no canonical link", async ({page}) => {
        await page.goto("/does-not-exist", {waitUntil: "networkidle"});

        expect(await page.locator("link[rel='canonical']").count()).toBe(0);
    });

    test("the not-found page still has no og:url", async ({page}) => {
        await page.goto("/does-not-exist", {waitUntil: "networkidle"});

        expect(await page.locator("meta[property='og:url']").count()).toBe(0);
    });
});

test.describe("Live-site polish (#396) Contact and page flow", () => {
    test("the Contact email is a mailto link", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});

        expect(await page.locator("main a[href^='mailto:']").getAttribute("href")).toMatch(/^mailto:[^\s@]+@[^\s@]+$/);
    });

    test("the Contact email link is at least 44px tall", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});
        const box = await page.locator("main a[href^='mailto:']").boundingBox();

        expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    });

    test("Contact social links open in a new tab with noopener noreferrer", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});
        const links = await page.locator("main a[href^='http']").evaluateAll((els) =>
            els.map((el) => [el.getAttribute("target"), el.getAttribute("rel")]),
        );

        expect(links.every(([target, rel]) => target === "_blank" && rel === "noopener noreferrer")).toBe(true);
    });

    test("footer social icons open in a new tab with noopener noreferrer", async ({page}) => {
        await page.goto("/", {waitUntil: "networkidle"});
        const links = await page.locator("footer a[href^='http']").evaluateAll((els) =>
            els.map((el) => [el.getAttribute("target"), el.getAttribute("rel")]),
        );

        expect(links.length > 0 && links.every(([target, rel]) => target === "_blank" && rel === "noopener noreferrer")).toBe(true);
    });

    test("/Experience shows the Next: Projects link outside the timeline", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});

        expect(await page.getByRole("link", {name: /Next: Projects/}).getAttribute("href")).toBe("/Projects");
    });

    test("/Projects shows the Next: Contact link", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        expect(await page.getByRole("link", {name: /Next: Contact/}).getAttribute("href")).toBe("/Contact");
    });

    test("/Contact has no Next page strip", async ({page}) => {
        await page.goto("/Contact", {waitUntil: "networkidle"});

        expect(await page.getByRole("navigation", {name: "Next page"}).count()).toBe(0);
    });

    test("the not-found page keeps Back to home as its only primary action", async ({page}) => {
        await page.goto("/does-not-exist", {waitUntil: "networkidle"});

        expect(await page.locator("main [data-variant='primary']").allTextContents()).toEqual(["Back to home"]);
    });

    test("the not-found page offers quick links to Projects, Experience and Contact", async ({page}) => {
        await page.goto("/does-not-exist", {waitUntil: "networkidle"});

        expect(await page.getByRole("navigation", {name: "Quick links"}).getByRole("link").allTextContents())
            .toEqual(["Projects", "Experience", "Contact"]);
    });

    test("the default home hero has no right-half card or portrait", async ({page}) => {
        await page.goto("/", {waitUntil: "networkidle"});

        expect(await page.locator("#Headline .lg\\:grid-cols-12").count()).toBe(0);
    });

    test("/Projects uses the Selected projects subtitle", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        expect(await page.getByText("Selected projects").count()).toBe(1);
    });
});

test.describe("Live-site polish (#396) layout and accessibility", () => {
    for (const scheme of SCHEMES) {
        for (const vp of WIDTHS) {
            for (const route of ROUTES) {
                test.describe(`${route} at ${vp.width}px in ${scheme} mode`, () => {
                    test.use({viewport: {width: vp.width, height: vp.height}});

                    test(`has no horizontal overflow at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                        await page.emulateMedia({colorScheme: scheme});
                        await page.goto(route, {waitUntil: "networkidle"});
                        const size = await page.evaluate(() => ({
                            scrollWidth: document.documentElement.scrollWidth,
                            clientWidth: document.documentElement.clientWidth,
                        }));

                        expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth);
                    });

                    test(`has zero WCAG 2.0/2.1 A/AA violations at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                        await page.emulateMedia({colorScheme: scheme});
                        await page.goto(route, {waitUntil: "networkidle"});
                        const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();

                        expect(results.violations).toEqual([]);
                    });

                    test(`has a single h1 at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                        await page.emulateMedia({colorScheme: scheme});
                        await page.goto(route, {waitUntil: "networkidle"});

                        expect(await page.locator("h1").count()).toBe(1);
                    });

                    test(`loads without console or hydration errors at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                        const errors: string[] = [];
                        page.on("console", (msg) => {
                            // The 404 page's own document response is logged by the browser as a 404 resource.
                            const isNotFoundDocument = route === "/does-not-exist"
                                && msg.text().startsWith("Failed to load resource")
                                && msg.location().url.endsWith("/does-not-exist");
                            if (msg.type() === "error" && !isNotFoundDocument) errors.push(msg.text());
                        });
                        page.on("pageerror", (err) => errors.push(err.message));
                        await page.emulateMedia({colorScheme: scheme});
                        await page.goto(route, {waitUntil: "networkidle"});

                        expect(errors).toEqual([]);
                    });
                });
            }
        }
    }
});

test.describe("Live-site polish (#396) design review fixes", () => {
    for (const route of ["/Experience", "/Projects"]) {
        test(`the Next strip on ${route} has no top border`, async ({page}) => {
            await page.goto(route, {waitUntil: "networkidle"});
            const border = await page.getByRole("navigation", {name: "Next page"})
                .evaluate((el) => getComputedStyle(el).borderTopWidth);

            expect(border).toBe("0px");
        });

        test(`the Next strip arrow on ${route} is spaced from the label`, async ({page}) => {
            await page.goto(route, {waitUntil: "networkidle"});
            const gap = await page.getByRole("navigation", {name: "Next page"}).locator("a").evaluate((link) => {
                const range = document.createRange();
                range.selectNodeContents(link.firstChild as Node);
                const arrow = link.querySelector("span") as HTMLElement;
                return arrow.getBoundingClientRect().left - range.getBoundingClientRect().right;
            });

            expect(gap).toBeGreaterThanOrEqual(3.5);
        });
    }

    for (const width of [375, 1440]) {
        test(`the reply caption lines up with the email text at ${width}px`, async ({page}) => {
            await page.setViewportSize({width, height: 900});
            await page.goto("/Contact", {waitUntil: "networkidle"});
            const edges = await page.evaluate(() => {
                const email = document.querySelector("main a[href^='mailto:'] span") as HTMLElement;
                const caption = Array.from(document.querySelectorAll("main p span"))
                    .find((el) => el.textContent?.trim() === "Replies in 24h") as HTMLElement;
                return [Math.round(caption.getBoundingClientRect().left), Math.round(email.getBoundingClientRect().left)];
            });

            expect(edges[0]).toBe(edges[1]);
        });
    }
});
