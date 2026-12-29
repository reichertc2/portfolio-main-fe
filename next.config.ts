import type {NextConfig} from "next";
import {siteConfig} from "./src/site.config";
import {personaAssets} from "./src/content/assets";

/** The URL old /Resume.pdf links used before the resume moved to public/persona/ (#412). */
const LEGACY_RESUME_PATH = "/Resume.pdf";

/** Folder that persona files moved into (#412). */
const PERSONA_FOLDER = "/persona/";

type Redirect = {source: string; destination: string; permanent: boolean};

/**
 * The old root URL of a persona file (the file name at the site root).
 * Returns undefined when the file is not directly inside public/persona/.
 */
const legacyRootUrl = (currentPath: string): string | undefined => {
    if (!currentPath.startsWith(PERSONA_FOLDER)) {
        return undefined;
    }
    const fileName = currentPath.slice(PERSONA_FOLDER.length);
    return fileName && !fileName.includes("/") ? "/" + fileName : undefined;
};

/** Permanent redirects from the old root URLs of moved persona images and the logo to their current paths. */
const legacyAssetRedirects = (): Redirect[] => {
    const logo = siteConfig.site.logo.image;
    const currentPaths = [...Object.values(personaAssets), ...(typeof logo === "string" ? [logo] : [])];
    return currentPaths.flatMap((destination) => {
        const source = legacyRootUrl(destination);
        return source ? [{source, destination, permanent: true}] : [];
    });
};

const nextConfig: NextConfig = {
    // The proxy normalizes trailing slashes itself, so a lowercase alias with a trailing slash
    // ("/aboutme/") reaches its canonical route in one 308 instead of two (#401).
    skipTrailingSlashRedirect: true,

    // Keep the old /Resume.pdf link working with a permanent redirect (308) to the configured
    // resume file, so renaming the resume in siteConfig.resume.path keeps old links working (#412).
    // Old root URLs of the moved persona images and logo redirect the same way.
    async redirects() {
        const resumeRedirects: Redirect[] = siteConfig.resume.path === LEGACY_RESUME_PATH
            ? []
            : [{source: LEGACY_RESUME_PATH, destination: siteConfig.resume.path, permanent: true}];
        return [...resumeRedirects, ...legacyAssetRedirects()];
    },
};

export default nextConfig;
