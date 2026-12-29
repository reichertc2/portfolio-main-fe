// Validates the real settings file, so it imports it directly instead of the Jest fixture.
import {siteConfig} from "./site.config";

describe("siteConfig", () => {
    const requiredSections = ["about", "articles", "contact", "experience", "projects", "styleGuide"];

    it("Given_DefaultConfig_When_Read_Then_HasAFlagForEveryRequiredSection", () => {
        expect(Object.keys(siteConfig.sections).sort()).toEqual(requiredSections);
    });

    it("Given_DefaultConfig_When_Read_Then_EverySectionExceptArticlesAndStyleGuideIsOn", () => {
        const otherSections = Object.entries(siteConfig.sections)
            .filter(([section]) => section !== "articles" && section !== "styleGuide")
            .map(([, enabled]) => enabled);

        expect(otherSections.every(Boolean)).toBe(true);
    });

    it("Given_DefaultConfig_When_Read_Then_StyleGuideIsOffForTheLiveSite", () => {
        expect(siteConfig.sections.styleGuide).toBe(false);
    });

    it("Given_DefaultConfig_When_Read_Then_StyleGuideIsNotInTheNavigation", () => {
        expect(siteConfig.navigation.some((item) => item.section === "styleGuide")).toBe(false);
    });

    it("Given_DefaultConfig_When_Read_Then_ArticlesIsOffForV1", () => {
        expect(siteConfig.sections.articles).toBe(false);
    });

    it("Given_DefaultConfig_When_Read_Then_TheSeoDescriptionDoesNotMentionArticles", () => {
        expect(siteConfig.seo.description.toLowerCase()).not.toContain("articles");
    });

    it("Given_DefaultConfig_When_Read_Then_EveryNavItemPointsAtAKnownSection", () => {
        const known = siteConfig.navigation.every((item) => item.section in siteConfig.sections);

        expect(known).toBe(true);
    });

    it("Given_DefaultConfig_When_Read_Then_NavLabelsAndPathsMatchTheCurrentSite", () => {
        const labelsAndPaths = siteConfig.navigation.map(({label, path}) => [label, path]);

        expect(labelsAndPaths).toEqual([
            ["About", "/AboutMe"],
            ["Experience", "/Experience"],
            ["Projects", "/Projects"],
            ["Contact", "/Contact"],
        ]);
    });

    it("Given_DefaultConfig_When_Read_Then_ResumePathIsARootRelativePdfUnderPublic", () => {
        expect(siteConfig.resume.path).toMatch(/^\/[\w./-]+\.pdf$/);
    });

    it("Given_DefaultConfig_When_Read_Then_ResumeDownloadNameIsAPdfFileName", () => {
        expect(siteConfig.resume.downloadName).toMatch(/^[^/\\]+\.pdf$/);
    });

    it("Given_DefaultConfig_When_Read_Then_TheSiteNameIsNotBlank", () => {
        expect(siteConfig.site.name.trim()).not.toBe("");
    });

    it("Given_DefaultConfig_When_Read_Then_TheLogoPathIsRootRelative", () => {
        expect(siteConfig.site.logo.image).toEqual(expect.stringMatching(/^\//));
    });

    it("Given_DefaultConfig_When_Read_Then_ContactEndpointIsTheCurrentProvider", () => {
        expect(siteConfig.contactForm.endpoint).toBe("https://api.web3forms.com/submit");
    });

    it("Given_DefaultConfig_When_Read_Then_UiCopyMatchesTheCurrentSite", () => {
        const {copy} = siteConfig;

        expect([copy.downloadResume, copy.viewProjects, copy.letsTalk, copy.languages, copy.tools]).toEqual([
            "Download Resume",
            "View Projects →",
            "Let's Talk",
            "Languages",
            "Tools",
        ]);
    });

    it("Given_DefaultConfig_When_Read_Then_ContactFormLabelsMatchTheCurrentSite", () => {
        expect(siteConfig.copy.contactFormLabels).toEqual({
            formAriaLabel: "Contact form",
            instructions: "Complete the form below to send a message. All fields are required.",
            name: "Name",
            email: "Email",
            message: "Message",
            submit: "Send Message",
            submitting: "Sending...",
        });
    });
});

describe("siteConfig site URL override", () => {
    const originalEnv = process.env.NEXT_PUBLIC_SITE_URL;

    afterEach(() => {
        if (originalEnv === undefined) {
            delete process.env.NEXT_PUBLIC_SITE_URL;
        } else {
            process.env.NEXT_PUBLIC_SITE_URL = originalEnv;
        }
        jest.resetModules();
    });

    const loadSiteUrl = async (): Promise<string> => {
        jest.resetModules();
        const {siteConfig: freshConfig} = await import("./site.config");
        return freshConfig.site.url;
    };

    it("Given_NoSiteUrlEnv_When_ConfigLoaded_Then_TheUrlIsAnAbsoluteHttpsUrl", async () => {
        delete process.env.NEXT_PUBLIC_SITE_URL;

        expect(await loadSiteUrl()).toMatch(/^https:\/\/[^\s/]+/);
    });

    it("Given_ASiteUrlEnv_When_ConfigLoaded_Then_TheUrlIsTheEnvValue", async () => {
        process.env.NEXT_PUBLIC_SITE_URL = "https://portfolio.example.test";

        expect(await loadSiteUrl()).toBe("https://portfolio.example.test");
    });

    it("Given_ABlankSiteUrlEnv_When_ConfigLoaded_Then_TheUrlFallsBackToTheConfiguredUrl", async () => {
        delete process.env.NEXT_PUBLIC_SITE_URL;
        const configuredUrl = await loadSiteUrl();
        process.env.NEXT_PUBLIC_SITE_URL = "   ";

        expect(await loadSiteUrl()).toBe(configuredUrl);
    });

    it("Given_DefaultConfig_When_Read_Then_TestimonialsAreOffUntilThereAreRealQuotes", () => {
        expect(siteConfig.testimonials.enabled).toBe(false);
    });

    it("Given_DefaultConfig_When_Read_Then_TheUnusedSeeExperienceCopyIsRemoved", () => {
        expect(siteConfig.copy).not.toHaveProperty("seeExperience");
    });
});
