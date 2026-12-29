import {expect, test} from "@playwright/test";
import {expectedSameAs, user} from "./content";

// A repository URL under the profile URL must never be listed as a profile link.
const REPO_URL = user.profile.profileURL.replace(/\/+$/, "") + "/portfolio-main-fe";

test.describe("Structured data sameAs (#405)", () => {
    const readSameAs = async (page: import("@playwright/test").Page): Promise<string[]> => {
        await page.goto("/", {waitUntil: "domcontentloaded"});
        const json = await page.locator('script[type="application/ld+json"]').first().textContent();
        const graph = JSON.parse(json ?? "{}")["@graph"] as Record<string, unknown>[];
        const person = graph.find((node) => node["@type"] === "Person");
        return (person?.sameAs ?? []) as string[];
    };

    test("the Person JSON-LD sameAs does not list the repository URL", async ({page}) => {
        expect(await readSameAs(page)).not.toContain(REPO_URL);
    });

    test("the Person JSON-LD sameAs lists the GitHub and LinkedIn profiles", async ({page}) => {
        expect(await readSameAs(page)).toEqual(expectedSameAs());
    });
});

test.describe("Repeated trailing slashes (#405)", () => {
    // Next.js and Vercel redirect a path containing "//" before the proxy runs, so these paths still
    // take two hops today: the platform collapses "//" to "/", then the proxy strips the trailing slash.
    // These checks pin the current chain and the final destination; see the PR notes for #405.
    const chains = [
        {from: "/AboutMe//", hops: ["/AboutMe/", "/AboutMe"]},
        {from: "/aboutme//", hops: ["/aboutme/", "/AboutMe"]},
        {from: "/AboutMe///", hops: ["/AboutMe/", "/AboutMe"]},
    ] as const;

    for (const chain of chains) {
        test(chain.from + " ends at " + chain.hops[chain.hops.length - 1] + " with a 200", async ({request}) => {
            const locations: string[] = [];
            let path: string = chain.from;
            let status = 0;
            for (let hop = 0; hop < 5; hop++) {
                const response = await request.get(path, {maxRedirects: 0});
                status = response.status();
                if (status !== 308) break;
                path = new URL(response.headers()["location"], "http://127.0.0.1").pathname;
                locations.push(path);
            }

            expect([...locations, status]).toEqual([...chain.hops, 200]);
        });
    }

    test("a lowercase alias with repeated trailing slashes keeps its query string through the redirects", async ({request}) => {
        const first = await request.get("/aboutme//?utm_source=resume", {maxRedirects: 0});
        const second = await request.get(first.headers()["location"], {maxRedirects: 0});

        expect(second.headers()["location"]).toMatch(/\/AboutMe\?utm_source=resume$/);
    });
});
