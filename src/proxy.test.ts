/**
 * @jest-environment node
 */
import {NextRequest} from "next/server";
import {siteConfig} from "@/site.config";
import type {SectionId} from "@/app/_models/siteConfig";
import {config, getCanonicalRedirectPath, getSectionForPath, getTrailingSlashRedirectPath, proxy} from "./proxy";

/** True when the single catch-all proxy matcher pattern matches the path. */
const matcherCovers = (path: string): boolean => new RegExp("^" + config.matcher[0] + "$").test(path);
import {sectionRoutes} from "@/app/sitemap";

const request = (path: string) => new NextRequest(new URL(path, "http://localhost:3000"));

const rewriteTarget = (path: string): string | null => {
    const response = proxy(request(path));
    return response.headers.get("x-middleware-rewrite");
};

describe("getSectionForPath", () => {
    it("Given_ASectionRoute_When_LookedUp_Then_TheSectionIsReturned", () => {
        expect(getSectionForPath("/Articles")).toBe("articles");
    });

    it("Given_ASectionRouteInLowerCase_When_LookedUp_Then_TheSectionIsReturned", () => {
        expect(getSectionForPath("/projects")).toBe("projects");
    });

    it("Given_ASectionRouteWithATrailingSlash_When_LookedUp_Then_TheSectionIsReturned", () => {
        expect(getSectionForPath("/Contact/")).toBe("contact");
    });

    it("Given_APathThatIsNotASectionRoute_When_LookedUp_Then_NoSectionIsReturned", () => {
        expect(getSectionForPath("/")).toBeUndefined();
    });
});

describe("proxy", () => {
    const sections: SectionId[] = ["about", "experience", "projects", "articles", "contact"];

    beforeEach(() => {
        sections.forEach((section) => {
            siteConfig.sections[section] = true;
        });
    });

    it("Given_ArticlesSwitchedOff_When_ArticlesIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.articles = false;

        expect(rewriteTarget("/Articles")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_ProjectsSwitchedOff_When_ProjectsIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.projects = false;

        expect(rewriteTarget("/Projects")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_AboutSwitchedOff_When_AboutMeIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.about = false;

        expect(rewriteTarget("/AboutMe")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_ExperienceSwitchedOff_When_ExperienceIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.experience = false;

        expect(rewriteTarget("/Experience")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_ContactSwitchedOff_When_ContactIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.contact = false;

        expect(rewriteTarget("/Contact")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_ArticlesSwitchedOn_When_ArticlesIsRequested_Then_TheRequestContinuesToThePage", () => {
        expect(rewriteTarget("/Articles")).toBeNull();
    });

    it("Given_ProjectsSwitchedOff_When_ArticlesIsRequested_Then_TheRequestContinuesToThePage", () => {
        siteConfig.sections.projects = false;

        expect(proxy(request("/Articles")).headers.get("x-middleware-next")).toBe("1");
    });

    it("Given_AllSectionsSwitchedOff_When_HomeIsRequested_Then_TheRequestContinuesToThePage", () => {
        sections.forEach((section) => {
            siteConfig.sections[section] = false;
        });

        expect(rewriteTarget("/")).toBeNull();
    });
});

describe("proxy and sitemap section paths", () => {
    it("Given_TheProxyMatcher_When_SectionRoutesAreChecked_Then_EverySectionRouteAndItsTrailingSlashVariantIsCovered", () => {
        const sectionPaths = Object.values(sectionRoutes).flatMap((path) => [path, path.toLowerCase(), path + "/"]);

        expect(sectionPaths.every(matcherCovers)).toBe(true);
    });

    it("Given_TheProxyMatcher_When_UnknownPathsAreChecked_Then_TheyAreCoveredSoTrailingSlashesAreNormalized", () => {
        expect(["/does-not-exist/", "/AboutMe/", "/projects/sample-other-project/"].every(matcherCovers)).toBe(true);
    });

    it("Given_TheProxyMatcher_When_NextInternalsAndFilesAreChecked_Then_TheyAreSkipped", () => {
        expect(["/_next/static/chunks/main.js", "/_next/image", "/sitemap.xml", "/robots.txt", "/files/sample.pdf"].some(matcherCovers)).toBe(false);
    });
});

describe("proxy project detail routes", () => {
    afterEach(() => {
        siteConfig.sections.projects = true;
    });

    it("Given_AProjectDetailPath_When_LookedUp_Then_TheProjectsSectionIsReturned", () => {
        expect(getSectionForPath("/Projects/sample-project")).toBe("projects");
    });

    it("Given_ALowercaseProjectDetailPath_When_LookedUp_Then_TheProjectsSectionIsReturned", () => {
        expect(getSectionForPath("/projects/does-not-exist/")).toBe("projects");
    });

    it("Given_ProjectsSwitchedOff_When_AProjectDetailPathIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.projects = false;

        expect(rewriteTarget("/Projects/sample-project")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_ProjectsSwitchedOn_When_AProjectDetailPathIsRequested_Then_TheRequestContinuesToThePage", () => {
        siteConfig.sections.projects = true;

        expect(rewriteTarget("/Projects/sample-project")).toBeNull();
    });

    it("Given_TheProxyMatcher_When_AProjectDetailPathIsChecked_Then_ItIsCovered", () => {
        expect(matcherCovers("/Projects/sample-project")).toBe(true);
    });
});

describe("proxy style guide", () => {
    afterEach(() => {
        siteConfig.sections.styleGuide = false;
    });

    it("Given_TheStyleGuideRoute_When_LookedUp_Then_TheStyleGuideSectionIsReturned", () => {
        expect(getSectionForPath("/StyleGuide")).toBe("styleGuide");
    });

    it("Given_StyleGuideSwitchedOff_When_StyleGuideIsRequested_Then_ItIsRewrittenToTheNotFoundRoute", () => {
        siteConfig.sections.styleGuide = false;

        expect(rewriteTarget("/StyleGuide")).toBe("http://localhost:3000/_not-found");
    });

    it("Given_StyleGuideSwitchedOff_When_StyleGuideIsRequestedInLowerCase_Then_ItRedirectsToTheCanonicalRoute", () => {
        siteConfig.sections.styleGuide = false;

        expect(redirectLocation("/styleguide")).toBe("http://localhost:3000/StyleGuide");
    });

    it("Given_StyleGuideSwitchedOn_When_StyleGuideIsRequested_Then_TheRequestContinuesToThePage", () => {
        siteConfig.sections.styleGuide = true;

        expect(rewriteTarget("/StyleGuide")).toBeNull();
    });

    it("Given_TheProxyMatcher_When_TheStyleGuideRouteIsChecked_Then_ItIsCovered", () => {
        expect(matcherCovers("/StyleGuide")).toBe(true);
    });
});

const redirectLocation = (path: string): string | null => {
    const response = proxy(request(path));
    return response.headers.get("location");
};

const redirectStatus = (path: string): number => proxy(request(path)).status;

describe("getCanonicalRedirectPath", () => {
    it.each([
        ["/aboutme", "/AboutMe"],
        ["/experience", "/Experience"],
        ["/projects", "/Projects"],
        ["/contact", "/Contact"],
        ["/articles", "/Articles"],
        ["/styleguide", "/StyleGuide"],
    ])("Given_TheLowercaseAlias_%s_When_Resolved_Then_TheCanonicalRouteIsReturned", (alias, canonical) => {
        expect(getCanonicalRedirectPath(alias)).toBe(canonical);
    });

    it("Given_ALowercaseProjectDetailPath_When_Resolved_Then_TheCanonicalProjectDetailPathIsReturned", () => {
        expect(getCanonicalRedirectPath("/projects/sample-project")).toBe("/Projects/sample-project");
    });

    it("Given_ALowercaseProjectDetailPathWithAMixedCaseSlug_When_Resolved_Then_TheSlugKeepsItsCase", () => {
        expect(getCanonicalRedirectPath("/projects/Mixed-Case")).toBe("/Projects/Mixed-Case");
    });

    it("Given_ALowercaseAliasWithATrailingSlash_When_Resolved_Then_TheCanonicalRouteWithoutTheSlashIsReturned", () => {
        expect(getCanonicalRedirectPath("/aboutme/")).toBe("/AboutMe");
    });

    it("Given_ALowercaseProjectDetailPathWithATrailingSlash_When_Resolved_Then_TheCanonicalPathWithoutTheSlashIsReturned", () => {
        expect(getCanonicalRedirectPath("/projects/sample-project/")).toBe("/Projects/sample-project");
    });

    it.each(["/", "/AboutMe", "/Experience", "/Projects", "/Projects/sample-project", "/Contact", "/Articles", "/StyleGuide"])(
        "Given_TheCanonicalRoute_%s_When_Resolved_Then_NoRedirectIsReturned",
        (canonical) => {
            expect(getCanonicalRedirectPath(canonical)).toBeUndefined();
        },
    );

    it.each(["/ABOUTME", "/Aboutme", "/aboutMe", "/PROJECTS/sample-project", "/Projects/sample-project"])(
        "Given_TheOddCasing_%s_When_Resolved_Then_NoRedirectIsReturned",
        (oddCasing) => {
            expect(getCanonicalRedirectPath(oddCasing)).toBeUndefined();
        },
    );

    it("Given_ALowercaseProjectPathWithMoreThanOneSegment_When_Resolved_Then_NoRedirectIsReturned", () => {
        expect(getCanonicalRedirectPath("/projects/sample-project/extra")).toBeUndefined();
    });

    it("Given_AnUnknownPath_When_Resolved_Then_NoRedirectIsReturned", () => {
        expect(getCanonicalRedirectPath("/does-not-exist")).toBeUndefined();
    });
});

describe("proxy lowercase redirects", () => {
    beforeEach(() => {
        siteConfig.sections.articles = false;
        siteConfig.sections.projects = true;
    });

    afterEach(() => {
        siteConfig.sections.articles = false;
    });

    it("Given_ALowercaseAlias_When_Requested_Then_TheResponseIsAPermanentRedirect", () => {
        expect(redirectStatus("/aboutme")).toBe(308);
    });

    it("Given_ALowercaseAlias_When_Requested_Then_TheLocationIsTheCanonicalRoute", () => {
        expect(redirectLocation("/projects")).toBe("http://localhost:3000/Projects");
    });

    it("Given_ALowercaseAliasWithAQueryString_When_Requested_Then_TheQueryStringIsKept", () => {
        expect(redirectLocation("/contact?utm_source=resume&_rsc=abc")).toBe(
            "http://localhost:3000/Contact?utm_source=resume&_rsc=abc",
        );
    });

    it("Given_ALowercaseProjectDetailPath_When_Requested_Then_TheLocationIsTheCanonicalProjectDetailPath", () => {
        expect(redirectLocation("/projects/sample-other-project")).toBe("http://localhost:3000/Projects/sample-other-project");
    });

    it("Given_ASwitchedOffSectionInLowerCase_When_Requested_Then_ItStillRedirectsToTheCanonicalRouteFirst", () => {
        expect(redirectLocation("/articles")).toBe("http://localhost:3000/Articles");
    });

    it.each(["/AboutMe", "/Experience", "/Projects", "/Projects/sample-project", "/Contact", "/StyleGuide", "/"])(
        "Given_TheCanonicalRoute_%s_When_Requested_Then_ItIsNotRedirected",
        (canonical) => {
            expect(redirectLocation(canonical)).toBeNull();
        },
    );

    it.each(["/ABOUTME", "/Aboutme"])("Given_TheOddCasing_%s_When_Requested_Then_ItIsNotRedirected", (oddCasing) => {
        expect(redirectLocation(oddCasing)).toBeNull();
    });

    it("Given_TheProxyMatcher_When_LowercaseAliasesAreChecked_Then_EveryAliasAndItsTrailingSlashVariantIsCovered", () => {
        const lowercaseAliases = ["/aboutme", "/experience", "/projects", "/projects/sample-other-project", "/contact", "/articles", "/styleguide"];

        expect(lowercaseAliases.flatMap((alias) => [alias, alias + "/"]).every(matcherCovers)).toBe(true);
    });
});

describe("getTrailingSlashRedirectPath", () => {
    it.each([
        ["/aboutme/", "/AboutMe"],
        ["/experience/", "/Experience"],
        ["/projects/", "/Projects"],
        ["/contact/", "/Contact"],
        ["/articles/", "/Articles"],
        ["/styleguide/", "/StyleGuide"],
        ["/projects/sample-other-project/", "/Projects/sample-other-project"],
    ])("Given_TheLowercaseAliasWithATrailingSlash_%s_When_Resolved_Then_TheCanonicalRouteIsReturned", (alias, canonical) => {
        expect(getTrailingSlashRedirectPath(alias)).toBe(canonical);
    });

    it.each([
        ["/AboutMe/", "/AboutMe"],
        ["/Projects/sample-project/", "/Projects/sample-project"],
        ["/ABOUTME/", "/ABOUTME"],
        ["/does-not-exist/", "/does-not-exist"],
    ])("Given_ThePathWithATrailingSlash_%s_When_Resolved_Then_TheSamePathWithoutTheSlashIsReturned", (path, expected) => {
        expect(getTrailingSlashRedirectPath(path)).toBe(expected);
    });

    it("Given_APathWithSeveralTrailingSlashes_When_Resolved_Then_AllTrailingSlashesAreRemoved", () => {
        expect(getTrailingSlashRedirectPath("/AboutMe///")).toBe("/AboutMe");
    });

    it("Given_TheRootPath_When_Resolved_Then_NoRedirectIsReturned", () => {
        expect(getTrailingSlashRedirectPath("/")).toBeUndefined();
    });

    it.each(["/AboutMe", "/aboutme", "/does-not-exist"])(
        "Given_ThePathWithoutATrailingSlash_%s_When_Resolved_Then_NoRedirectIsReturned",
        (path) => {
            expect(getTrailingSlashRedirectPath(path)).toBeUndefined();
        },
    );
});

describe("proxy trailing slash redirects", () => {
    it("Given_ALowercaseAliasWithATrailingSlash_When_Requested_Then_TheResponseIsAPermanentRedirect", () => {
        expect(redirectStatus("/aboutme/")).toBe(308);
    });

    it.each([
        ["/aboutme/", "/AboutMe"],
        ["/projects/sample-other-project/", "/Projects/sample-other-project"],
        ["/AboutMe/", "/AboutMe"],
        ["/Projects/sample-project/", "/Projects/sample-project"],
        ["/does-not-exist/", "/does-not-exist"],
    ])("Given_TheTrailingSlashPath_%s_When_Requested_Then_TheLocationIs_%s", (path, expected) => {
        expect(redirectLocation(path)).toBe("http://localhost:3000" + expected);
    });

    it("Given_ALowercaseAliasWithATrailingSlashAndAQueryString_When_Requested_Then_TheQueryStringIsKept", () => {
        expect(redirectLocation("/contact/?utm_source=resume")).toBe("http://localhost:3000/Contact?utm_source=resume");
    });

    it("Given_ACanonicalRouteWithATrailingSlashAndAQueryString_When_Requested_Then_TheQueryStringIsKept", () => {
        expect(redirectLocation("/Experience/?utm_source=resume")).toBe("http://localhost:3000/Experience?utm_source=resume");
    });

    it("Given_ASwitchedOffSectionWithATrailingSlash_When_Requested_Then_ItRedirectsToTheCanonicalRouteWithoutTheSlash", () => {
        expect(redirectLocation("/Articles/")).toBe("http://localhost:3000/Articles");
    });
});

/**
 * Repeated trailing slashes (#405). The proxy already collapses them in one 308 when it receives the
 * path, but Next.js (resolve-routes) and Vercel's CDN redirect any path containing "//" with a 308 to
 * the collapsed path before the proxy runs, so over HTTP "/AboutMe//" still takes two hops.
 */
describe("proxy repeated trailing slash redirects", () => {
    it.each([
        ["/AboutMe//", "/AboutMe"],
        ["/aboutme//", "/AboutMe"],
        ["/AboutMe///", "/AboutMe"],
        ["/aboutme///", "/AboutMe"],
        ["/projects//", "/Projects"],
        ["/Projects/sample-project//", "/Projects/sample-project"],
        ["/ABOUTME//", "/ABOUTME"],
        ["/does-not-exist//", "/does-not-exist"],
    ])("Given_TheRepeatedTrailingSlashPath_%s_When_Requested_Then_TheLocationIs_%s", (path, expected) => {
        expect(redirectLocation(path)).toBe("http://localhost:3000" + expected);
    });

    it("Given_ARepeatedTrailingSlashPath_When_Requested_Then_TheResponseIsAPermanentRedirect", () => {
        expect(redirectStatus("/AboutMe//")).toBe(308);
    });

    it("Given_ALowercaseAliasWithRepeatedTrailingSlashesAndAQueryString_When_Requested_Then_TheQueryStringIsKept", () => {
        expect(redirectLocation("/aboutme//?utm_source=resume")).toBe("http://localhost:3000/AboutMe?utm_source=resume");
    });
});
