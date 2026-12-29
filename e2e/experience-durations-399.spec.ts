import {expect, test, type Page} from "@playwright/test";
import {findJobIndex, isClosedRangeTenure, isPresentTenure, tenureLineText, user} from "./content";

const BUILD_ERA = new Date("2026-12-15T12:00:00");
const LATER = new Date("2028-06-15T12:00:00");

// Roles picked by their tenure shape, so the checks follow the configured jobs (#412).
const presentIndex = findJobIndex(isPresentTenure);
const closedIndex = findJobIndex(isClosedRangeTenure);
const presentJob = user.jobs[presentIndex];
const closedJob = user.jobs[closedIndex];

const tenureLine = (page: Page) => page.getByRole("tabpanel").locator("p.tabular-nums");

/** Where the duration piece sits: on a later line than the start of the tenure, and at the start of its line. */
const durationPlacement = (page: Page) =>
    page.getByTestId("role-duration").evaluate((duration) => {
        const line = duration.closest("p")!;
        const d = duration.getBoundingClientRect();
        const l = line.getBoundingClientRect();
        const onLaterLine = d.top >= l.top + l.height / 2;
        return {onLaterLine, startsLine: d.left <= l.left + 16};
    });

/** True when the separator is fully outside the clipped tenure line, or on a line where it is not the first thing. */
const separatorState = (page: Page) =>
    page.getByTestId("role-duration-separator").evaluate((separator) => {
        const line = separator.closest("p")!;
        const s = separator.getBoundingClientRect();
        const l = line.getBoundingClientRect();
        return {
            clipped: getComputedStyle(separator).visibility === "hidden",
            insideLine: s.left >= l.left - 0.5 && s.right <= l.right + 0.5,
        };
    });

test.describe("Experience Present durations", () => {
    test("shows the build-time duration for a Present role when the browser date matches the build", async ({page}) => {
        await page.clock.setFixedTime(BUILD_ERA);
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("tab").nth(presentIndex).click();

        await expect(tenureLine(page)).toHaveText(tenureLineText(presentJob, BUILD_ERA));
    });

    test("updates a Present role duration to the browser date without a rebuild", async ({page}) => {
        await page.clock.setFixedTime(LATER);
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("tab").nth(presentIndex).click();

        await expect(tenureLine(page)).toHaveText(tenureLineText(presentJob, LATER));
    });

    test("keeps a closed-range duration unchanged on a later browser date", async ({page}) => {
        await page.clock.setFixedTime(LATER);
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("tab").nth(closedIndex).click();

        await expect(tenureLine(page)).toHaveText(tenureLineText(closedJob, LATER));
    });

    test("loads a Present role on a later browser date without hydration errors", async ({page}) => {
        const errors: string[] = [];
        page.on("console", (message) => {
            if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
        });
        page.on("pageerror", (error) => errors.push(error.message));
        await page.clock.setFixedTime(LATER);
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("tab").nth(presentIndex).click();
        await expect(tenureLine(page)).toHaveText(tenureLineText(presentJob, LATER));

        expect(errors).toEqual([]);
    });
});

test.describe("Experience duration wrap separator", () => {
    for (const width of [320, 375]) {
        test("hides the separator when the duration wraps onto its own line at " + width + "px", async ({page}) => {
            await page.clock.setFixedTime(BUILD_ERA);
            await page.setViewportSize({width, height: 812});
            await page.goto("/Experience", {waitUntil: "networkidle"});
            if (width === 375) await page.getByRole("tab").nth(closedIndex).click();
            expect(await durationPlacement(page)).toEqual({onLaterLine: true, startsLine: true});

            expect((await separatorState(page)).clipped).toBe(true);
        });
    }

    test("keeps the separator visible when the duration stays on the tenure line at 1440px", async ({page}) => {
        await page.clock.setFixedTime(BUILD_ERA);
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        expect(await durationPlacement(page)).toEqual({onLaterLine: false, startsLine: false});

        expect((await separatorState(page)).insideLine).toBe(true);
    });

    test("keeps the separator visible when the tenure itself wraps before the duration at 320px", async ({page}) => {
        await page.clock.setFixedTime(BUILD_ERA);
        await page.setViewportSize({width: 320, height: 812});
        await page.goto("/Experience", {waitUntil: "networkidle"});
        await page.getByRole("tab").last().click();
        expect(await durationPlacement(page)).toEqual({onLaterLine: true, startsLine: false});

        expect((await separatorState(page)).insideLine).toBe(true);
    });
});
