import nextConfig from "../next.config";
import {siteConfig} from "./site.config";
import {personaAssets} from "./content/assets";

type Redirect = Awaited<ReturnType<NonNullable<typeof nextConfig.redirects>>>[number];

describe("next.config", () => {
    // Only exact, case-specific sources are safe here: Vercel's edge matches redirect sources
    // case-insensitively, which would loop the canonical PascalCase routes (#400).
    const loadRedirects = async (): Promise<Redirect[]> => (nextConfig.redirects ? nextConfig.redirects() : []);

    const logoPath = typeof siteConfig.site.logo.image === "string" ? siteConfig.site.logo.image : "";
    const movedAssets = [...Object.values(personaAssets), logoPath];
    const legacyUrl = (currentPath: string) => "/" + currentPath.slice("/persona/".length);

    it("Given_TheNextConfig_When_RedirectsAreRead_Then_TheLegacyResumeRedirectComesFirst", async () => {
        const [first] = await loadRedirects();

        expect(first.source).toBe("/Resume.pdf");
    });

    it("Given_TheLegacyResumeRedirect_When_Read_Then_ItPointsAtTheConfiguredResumePath", async () => {
        const [redirect] = await loadRedirects();

        expect(redirect.destination).toBe(siteConfig.resume.path);
    });

    it("Given_TheLegacyResumeRedirect_When_Read_Then_ItIsPermanent", async () => {
        const [redirect] = await loadRedirects();

        expect(redirect.permanent).toBe(true);
    });

    it("Given_TheMovedPersonaAssets_When_RedirectsAreRead_Then_EachOldRootUrlRedirectsToItsPersonaPath", async () => {
        const redirects = await loadRedirects();

        expect(redirects.slice(1)).toEqual(
            movedAssets.map((destination) => ({source: legacyUrl(destination), destination, permanent: true})),
        );
    });

    it("Given_TheLegacyAssetRedirects_When_Read_Then_EveryOldRootUrlIsASingleFileAtTheRoot", async () => {
        const redirects = await loadRedirects();

        expect(redirects.slice(1).every((redirect) => /^\/[^/]+\.[a-z]+$/.test(redirect.source))).toBe(true);
    });

    it("Given_TheLegacyAssetRedirects_When_Read_Then_NoOldRootUrlIsListedTwice", async () => {
        const sources = (await loadRedirects()).map((redirect) => redirect.source);

        expect(new Set(sources).size).toBe(sources.length);
    });

    it("Given_TheLegacyAssetRedirects_When_Read_Then_EveryRedirectIsPermanent", async () => {
        const redirects = await loadRedirects();

        expect(redirects.every((redirect) => redirect.permanent)).toBe(true);
    });

    it("Given_TheNextConfig_When_Read_Then_CaseSensitiveRoutesIsNotSet", () => {
        expect(nextConfig.experimental?.caseSensitiveRoutes).toBeUndefined();
    });

    it("Given_TheNextConfig_When_Read_Then_TrailingSlashRedirectsAreLeftToTheProxy", () => {
        expect(nextConfig.skipTrailingSlashRedirect).toBe(true);
    });
});
