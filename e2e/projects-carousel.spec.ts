import AxeBuilder from "@axe-core/playwright";
import {expect, Page, test} from "@playwright/test";
import {allProjects, findProject, projectPath, user} from "./content";

// Projects picked by their content, so the checks follow the configured projects (#412).
const projectWithCaseStudy = user.subprojects.find((project) => Boolean(project.caseStudy)) ?? user.subprojects[0];
const projectWithLinks = user.subprojects.find((project) => project.urlList.length > 0) ?? user.subprojects[0];
const projectWithImages = findProject((project) => project.images.length > 0);

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SCHEMES = ["light", "dark"] as const;
const VIEWPORTS = [
    {width: 320, height: 720},
    {width: 375, height: 812},
    {width: 768, height: 1024},
    {width: 1024, height: 900},
    {width: 1440, height: 900},
] as const;

const collectErrors = (page: Page): string[] => {
    const errors: string[] = [];
    page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    return errors;
};

const horizontalOverflow = (page: Page) =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const detailsButtons = (page: Page) => page.getByRole("button", {name: /^Details \+ for /});

test.describe("Projects carousel and Details dialog (#395)", () => {
    for (const scheme of SCHEMES) {
        for (const viewport of VIEWPORTS) {
            test("/Projects has no horizontal overflow at " + viewport.width + "px in " + scheme + " mode", async ({page}) => {
                await page.setViewportSize(viewport);
                await page.emulateMedia({colorScheme: scheme});
                await page.goto("/Projects", {waitUntil: "networkidle"});

                expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
            });

            test("/Projects passes axe at " + viewport.width + "px in " + scheme + " mode", async ({page}) => {
                await page.setViewportSize(viewport);
                await page.emulateMedia({colorScheme: scheme});
                await page.goto("/Projects", {waitUntil: "networkidle"});
                const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();

                expect(results.violations).toEqual([]);
            });

            test("Open Details dialog has no horizontal overflow at " + viewport.width + "px in " + scheme + " mode", async ({page}) => {
                await page.setViewportSize(viewport);
                await page.emulateMedia({colorScheme: scheme});
                await page.goto("/Projects", {waitUntil: "networkidle"});
                await detailsButtons(page).first().click();
                await expect(page.getByRole("dialog")).toBeVisible();

                expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
            });

            test("Open Details dialog passes axe at " + viewport.width + "px in " + scheme + " mode", async ({page}) => {
                await page.setViewportSize(viewport);
                await page.emulateMedia({colorScheme: scheme});
                await page.goto("/Projects", {waitUntil: "networkidle"});
                await detailsButtons(page).first().click();
                await expect(page.getByRole("dialog")).toBeVisible();
                const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();

                expect(results.violations).toEqual([]);
            });
        }
    }

    // Carousel controls are checked per card, picked from the content by image count (#412, release PR #29).
    const singleImageProjects = allProjects.filter((project) => project.images.length === 1);
    const multiImageProjects = allProjects.filter((project) => project.images.length > 1);
    const projectCard = (page: Page, title: string) =>
        page.locator("article").filter({has: page.getByRole("heading", {name: title, exact: true})});
    const arrowButtons = /^(Previous|Next) image/;
    const dotButtons = /^Go to image/;

    for (const project of singleImageProjects) {
        test(`Given_TheProjectsPage_When_TheSingleImageCardFor_${project.slug}_IsShown_Then_ItHidesCarouselArrows`, async ({page}) => {
            await page.goto("/Projects", {waitUntil: "networkidle"});
            const card = projectCard(page, project.title);
            await card.waitFor({state: "visible"});

            await expect(card.getByRole("button", {name: arrowButtons})).toHaveCount(0);
        });

        test(`Given_TheProjectsPage_When_TheSingleImageCardFor_${project.slug}_IsShown_Then_ItHidesTheSlideDots`, async ({page}) => {
            await page.goto("/Projects", {waitUntil: "networkidle"});
            const card = projectCard(page, project.title);
            await card.waitFor({state: "visible"});

            await expect(card.getByRole("button", {name: dotButtons})).toHaveCount(0);
        });
    }

    for (const project of multiImageProjects) {
        test(`Given_TheProjectsPage_When_TheMultiImageCardFor_${project.slug}_IsShown_Then_ItShowsCarouselArrows`, async ({page}) => {
            await page.goto("/Projects", {waitUntil: "networkidle"});

            await expect(projectCard(page, project.title).getByRole("button", {name: arrowButtons})).toHaveCount(2);
        });

        test(`Given_TheProjectsPage_When_TheMultiImageCardFor_${project.slug}_IsShown_Then_ItsSlideDotCountEqualsItsImageCount`, async ({page}) => {
            await page.goto("/Projects", {waitUntil: "networkidle"});

            await expect(projectCard(page, project.title).getByRole("button", {name: dotButtons})).toHaveCount(project.images.length);
        });
    }

    test("Project cards are not wrapped in a clickable link", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});

        await expect(page.locator("a > article")).toHaveCount(0);
    });

    test("A project card shows its Read case study link beside Details", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const card = page.locator("article").filter({has: page.getByRole("button", {name: "Details + for " + projectWithCaseStudy.title})});

        await expect(card.getByRole("link", {name: "Read case study for " + projectWithCaseStudy.title})).toBeVisible();
    });

    test("A project card shows labeled external link text", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const card = page.locator("article").filter({has: page.getByRole("button", {name: "Details + for " + projectWithLinks.title})});

        await expect(card.getByText("Frontend", {exact: true})).toBeVisible();
    });

    test("Details opens as a bottom sheet below 640px", async ({page}) => {
        await page.setViewportSize({width: 375, height: 812});
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        const box = await page.getByRole("dialog").boundingBox();

        expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBe(812);
    });

    test("Details opens as a centered modal from 640px up", async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        const box = await page.getByRole("dialog").boundingBox();

        expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBeLessThan(900);
    });

    test("Opening Details moves focus to the close button", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();

        await expect(page.getByRole("button", {name: /^Close details for /})).toBeFocused();
    });

    test("Escape closes the Details dialog", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        await page.keyboard.press("Escape");

        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("Escape returns focus to the Details trigger", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const trigger = detailsButtons(page).first();
        await trigger.click();
        await page.keyboard.press("Escape");

        await expect(trigger).toBeFocused();
    });

    test("The close button closes the Details dialog and restores focus", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const trigger = detailsButtons(page).nth(1);
        await trigger.click();
        await page.getByRole("button", {name: /^Close details for /}).click();

        await expect(trigger).toBeFocused();
    });

    test("Clicking the backdrop closes the Details dialog", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        await page.getByTestId("project-details-backdrop").click({position: {x: 5, y: 5}});

        await expect(page.getByRole("dialog")).toHaveCount(0);
    });

    test("Tab stays trapped inside the Details dialog", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        for (let i = 0; i < 12; i++) {
            await page.keyboard.press("Tab");
        }
        const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));

        expect(inside).toBe(true);
    });

    test("Background scroll is restored after closing Details", async ({page}) => {
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        await page.keyboard.press("Escape");

        expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
    });

    test("Arrow keys pressed outside any carousel cause no errors", async ({page}) => {
        const errors = collectErrors(page);
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowLeft");

        expect(errors).toEqual([]);
    });

    test("The case-study hero uses the shared carousel region", async ({page}) => {
        await page.goto(projectPath(projectWithImages.slug), {waitUntil: "networkidle"});

        await expect(page.getByRole("region", {name: projectWithImages.title + " images"})).toHaveAttribute("aria-roledescription", "carousel");
    });

    test("The case-study page passes axe in dark mode", async ({page}) => {
        await page.emulateMedia({colorScheme: "dark"});
        await page.goto(projectPath(allProjects[0].slug), {waitUntil: "networkidle"});
        const results = await new AxeBuilder({page}).withTags(WCAG_TAGS).analyze();

        expect(results.violations).toEqual([]);
    });

    test("/Projects logs no console or hydration errors while opening and closing Details", async ({page}) => {
        const errors = collectErrors(page);
        await page.goto("/Projects", {waitUntil: "networkidle"});
        await detailsButtons(page).first().click();
        await page.keyboard.press("Escape");

        expect(errors).toEqual([]);
    });

    test("At 768px the odd last card spans both columns", async ({page}) => {
        await page.setViewportSize({width: 768, height: 1024});
        await page.goto("/Projects", {waitUntil: "networkidle"});
        const cards = page.locator("article").filter({has: page.getByRole("button", {name: /^Details \+ for /})});
        const count = await cards.count();
        test.skip(count % 2 === 0, "No orphan card when the count is even");
        const grid = await cards.first().evaluate((el) => el.parentElement!.getBoundingClientRect().width);
        const last = await cards.last().evaluate((el) => el.getBoundingClientRect().width);

        expect(Math.round(last)).toBeGreaterThan(Math.round(grid * 0.9));
    });

    for (const viewport of [{width: 375, height: 812}, {width: 768, height: 1024}, {width: 1440, height: 900}]) {
        test("Details close button sits fully above the carousel at " + viewport.width + "px", async ({page}) => {
            await page.setViewportSize(viewport);
            await page.goto("/Projects", {waitUntil: "networkidle"});
            await detailsButtons(page).first().click();
            const dialog = page.getByRole("dialog");
            await expect(dialog).toBeVisible();
            const close = await dialog.getByRole("button", {name: /^Close details for /}).boundingBox();
            const media = await dialog.getByRole("region").boundingBox();
            const clear = !!close && !!media && close.y + close.height <= media.y + 0.5;

            expect(clear).toBe(true);
        });

        test("Details close button is at least 44x44px at " + viewport.width + "px", async ({page}) => {
            await page.setViewportSize(viewport);
            await page.goto("/Projects", {waitUntil: "networkidle"});
            await detailsButtons(page).first().click();
            const close = await page.getByRole("dialog").getByRole("button", {name: /^Close details for /}).boundingBox();

            expect(!!close && close.width >= 44 && close.height >= 44).toBe(true);
        });
    }
});
