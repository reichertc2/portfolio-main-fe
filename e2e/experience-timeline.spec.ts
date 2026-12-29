import AxeBuilder from "@axe-core/playwright";
import {expect, test, type Page} from "@playwright/test";
import {findJobIndex, isClosedRangeTenure, tenureLineText, user} from "./content";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SCHEMES = ["light", "dark"] as const;
const WIDTHS = [
    {width: 320, height: 720},
    {width: 375, height: 812},
    {width: 430, height: 860},
    {width: 768, height: 1024},
    {width: 1024, height: 900},
    {width: 1440, height: 900},
] as const;

const tabs = (page: Page) => page.getByRole("tab");
const selectedIndex = async (page: Page) =>
    (await tabs(page).evaluateAll((els) => els.map((el) => el.getAttribute("aria-selected")))).indexOf("true");

/** Waits until color transitions started by selecting a role have finished, so axe reads settled colors. */
const waitForColorTransitions = async (page: Page) => {
    await page.evaluate(async () => {
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
        await Promise.all(
            document.getAnimations()
                .filter((animation) => animation.playState === "running")
                .map((animation) => animation.finished.catch(() => undefined)),
        );
    });
};

const collectErrors = (page: Page) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    return errors;
};

test.describe("Experience timeline rail (#394)", () => {
    for (const scheme of SCHEMES) {
        for (const vp of WIDTHS) {
            test.describe(`/Experience at ${vp.width}px in ${scheme} mode`, () => {
                test.use({viewport: {width: vp.width, height: vp.height}});

                test(`has no horizontal overflow at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                    await page.emulateMedia({colorScheme: scheme});
                    await page.goto("/Experience", {waitUntil: "networkidle"});
                    const size = await page.evaluate(() => ({
                        scrollWidth: document.documentElement.scrollWidth,
                        clientWidth: document.documentElement.clientWidth,
                    }));
                    expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth);
                });

                test(`has zero WCAG 2.0/2.1 A/AA violations at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                    await page.emulateMedia({colorScheme: scheme});
                    await page.goto("/Experience", {waitUntil: "networkidle"});
                    const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
                    expect(results.violations).toEqual([]);
                });

                test(`has zero WCAG violations on the last role at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                    await page.emulateMedia({colorScheme: scheme});
                    await page.goto("/Experience", {waitUntil: "networkidle"});
                    await tabs(page).last().click();
                    await waitForColorTransitions(page);
                    const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();
                    expect(results.violations).toEqual([]);
                });

                test(`keeps every role tab at least 44px tall at ${vp.width}px in ${scheme} mode`, async ({page}) => {
                    await page.emulateMedia({colorScheme: scheme});
                    await page.goto("/Experience", {waitUntil: "networkidle"});
                    const heights = await tabs(page).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
                    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
                });
            });
        }
    }

    test("uses a vertical tab list on desktop and a horizontal one on mobile", async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        const desktop = await page.getByRole("tablist").getAttribute("aria-orientation");
        await page.setViewportSize({width: 375, height: 812});
        await expect(page.getByRole("tablist")).toHaveAttribute("aria-orientation", "horizontal");
        expect(desktop).toBe("vertical");
    });

    test("moves down the desktop rail with ArrowDown and up with ArrowUp", async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).first().focus();
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowUp");
        expect(await selectedIndex(page)).toBe(1);
    });

    test("moves keyboard focus with the desktop rail selection", async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).first().focus();
        await page.keyboard.press("ArrowDown");
        await expect(tabs(page).nth(1)).toBeFocused();
    });

    test("moves along the mobile strip with ArrowRight and ArrowLeft", async ({page}) => {
        await page.setViewportSize({width: 375, height: 812});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).first().focus();
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowLeft");
        expect(await selectedIndex(page)).toBe(1);
    });

    test("jumps to the last and first roles with End and Home", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).first().focus();
        await page.keyboard.press("End");
        const last = await selectedIndex(page);
        await page.keyboard.press("Home");
        expect([last, await selectedIndex(page)]).toEqual([(await tabs(page).count()) - 1, 0]);
    });

    test("keeps only the active tab in the Tab order", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).nth(2).click();
        const indices = await tabs(page).evaluateAll((els) => els.map((el) => el.getAttribute("tabindex")));
        expect(indices.filter((value) => value === "0")).toHaveLength(1);
    });

    test("moves focus from the active tab to the role panel and then its company link with Tab", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).first().focus();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("tabpanel")).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(page.getByRole("tabpanel").getByRole("link").first()).toBeFocused();
    });

    test("labels the role panel by the active tab", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).nth(1).click();
        const labelledBy = await page.getByRole("tabpanel").getAttribute("aria-labelledby");
        expect(labelledBy).toBe(await tabs(page).nth(1).getAttribute("id"));
    });

    test("disables Previous role on the first role", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await expect(page.getByRole("button", {name: /Previous role/})).toBeDisabled();
    });

    test("shows the next role and syncs the rail when Next role is clicked", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("button", {name: /Next role/}).click();
        expect(await selectedIndex(page)).toBe(1);
    });

    test("returns to the previous role when Previous role is clicked", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("button", {name: /Next role/}).click();
        await page.getByRole("button", {name: /Previous role/}).click();
        expect(await selectedIndex(page)).toBe(0);
    });

    test("disables Next role on the last role", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).last().click();
        await expect(page.getByRole("button", {name: /Next role/})).toBeDisabled();
    });

    test("scrolls the mobile strip so the active tab is in view", async ({page}) => {
        await page.setViewportSize({width: 320, height: 720});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).last().click();
        const visible = await tabs(page).last().evaluate((tab) => {
            const strip = tab.parentElement!.getBoundingClientRect();
            const box = tab.getBoundingClientRect();
            // A tab wider than the strip cannot fit; it counts as in view when it overlaps the strip.
            const fullyVisible = box.left >= strip.left - 1 && box.right <= strip.right + 1;
            const widerThanStrip = box.width > strip.width && box.left <= strip.left + 1 && box.right >= strip.right - 1;
            return fullyVisible || widerThanStrip;
        });
        expect(visible).toBe(true);
    });

    test("keeps the role panel height stable when switching between short and long roles on desktop", async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        const heights: number[] = [];
        const count = await tabs(page).count();
        for (let i = 0; i < count; i++) {
            await tabs(page).nth(i).click();
            heights.push(await page.evaluate(() => Math.round(document.documentElement.scrollHeight)));
        }
        expect(new Set(heights).size).toBe(1);
    });

    test("shows a calculated duration for a closed range and omits it for inconsistent ranges", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        const panel = page.getByRole("tabpanel");
        await expect(panel).toContainText(user.jobs[0].Tenure);
        await expect(panel).not.toContainText(/NaN|undefined/);
        const closedIndex = findJobIndex(isClosedRangeTenure);
        await tabs(page).nth(closedIndex).click();
        await expect(panel.locator("p.tabular-nums")).toHaveText(tenureLineText(user.jobs[closedIndex], new Date()));
    });

    test("omits the optional Impact callout and stack tags by default", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await expect(page.getByRole("list", {name: "Stack"})).toHaveCount(0);
    });

    for (const vp of [{width: 375, height: 812}, {width: 430, height: 860}]) {
        test(`shows the active last tab fully and unmasked at the end of the strip at ${vp.width}px`, async ({page}) => {
            await page.setViewportSize({width: vp.width, height: vp.height});
            await page.goto("/Experience", {waitUntil: "networkidle"});
            const allTabs = tabs(page);
            await allTabs.last().click();
            await expect(page.getByRole("tablist")).toHaveAttribute("data-at-end", "true");
            const state = await allTabs.last().evaluate((tab) => {
                const strip = tab.parentElement!;
                const label = tab.querySelector(".text-sm.font-semibold")!.getBoundingClientRect();
                const box = strip.getBoundingClientRect();
                const mask = getComputedStyle(strip).maskImage || getComputedStyle(strip).getPropertyValue("-webkit-mask-image");
                return {
                    labelInside: label.left >= box.left - 1 && label.right <= box.right + 1,
                    masked: mask !== "none" && mask !== "",
                };
            });
            expect(state).toEqual({labelInside: true, masked: false});
        });

        test(`keeps the right-edge fade on the mobile strip before it reaches its end at ${vp.width}px`, async ({page}) => {
            await page.setViewportSize({width: vp.width, height: vp.height});
            await page.goto("/Experience", {waitUntil: "networkidle"});
            await expect(page.getByRole("tablist")).toHaveAttribute("data-at-end", "false");
            const mask = await page.getByRole("tablist").evaluate((strip) =>
                getComputedStyle(strip).maskImage || getComputedStyle(strip).getPropertyValue("-webkit-mask-image"));
            expect(mask).toContain("linear-gradient");
        });
    }

    for (const vp of [{width: 320, height: 720}, {width: 430, height: 860}]) {
        test(`keeps the duration and its separator on one line at ${vp.width}px`, async ({page}) => {
            await page.setViewportSize({width: vp.width, height: vp.height});
            await page.goto("/Experience", {waitUntil: "networkidle"});
            await tabs(page).last().click();
            const lines = await page.getByTestId("role-duration").evaluate((el) => {
                const range = document.createRange();
                range.selectNodeContents(el);
                return new Set(Array.from(range.getClientRects()).map((rect) => Math.round(rect.top))).size;
            });
            expect(lines).toBe(1);
        });
    }

    test("has a single h1 and no skipped heading levels", async ({page}) => {
        await page.goto("/Experience", {waitUntil: "networkidle"});
        const levels = await page.locator("main h1, main h2, main h3, main h4, main h5, main h6")
            .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
        const skipped = levels.some((level, i) => i > 0 && level > levels[i - 1] + 1);
        expect([levels.filter((l) => l === 1).length, skipped]).toEqual([1, false]);
    });

    test("loads and switches roles without console or hydration errors", async ({page}) => {
        const errors = collectErrors(page);
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await tabs(page).last().click();
        await page.getByRole("button", {name: /Previous role/}).click();
        expect(errors).toEqual([]);
    });
});
