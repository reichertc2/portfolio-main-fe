import {NextResponse} from "next/server";
import type {NextRequest} from "next/server";
import {siteConfig} from "@/site.config";
import type {SectionId} from "@/app/_models/siteConfig";
import {sectionRoutes} from "@/app/sitemap";

/** Path of the root not-found route, which Next.js renders with the full layout and custom not-found page. */
const NOT_FOUND_PATH = "/_not-found";

/** Lowercase section path -> canonical PascalCase route, e.g. "/aboutme" -> "/AboutMe". */
const canonicalRoutesByLowercase = new Map(
    Object.values(sectionRoutes).map((route) => [route.toLowerCase(), route]),
);

const PROJECTS_ROUTE = sectionRoutes.projects;
const LOWERCASE_PROJECTS_PREFIX = `${PROJECTS_ROUTE.toLowerCase()}/`;

/** The section whose route or sub-route is this path (case-insensitive, optional trailing slash), if any. */
export const getSectionForPath = (pathname: string): SectionId | undefined => {
    const path = pathname.toLowerCase().replace(/\/+$/, "");
    return (Object.keys(sectionRoutes) as SectionId[]).find((section) => {
        const route = sectionRoutes[section].toLowerCase();
        return path === route || path.startsWith(`${route}/`);
    });
};

/**
 * The canonical route for an exactly lowercase alias (optional trailing slash), or undefined when the
 * path is already canonical or uses any other casing. The match is case-sensitive on purpose:
 * next.config.ts redirects are matched case-insensitively on Vercel's edge, which sent every canonical
 * route to itself in a loop (#400).
 */
export const getCanonicalRedirectPath = (pathname: string): string | undefined => {
    const path = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

    const sectionRoute = canonicalRoutesByLowercase.get(path);
    if (sectionRoute) {
        return sectionRoute;
    }

    if (path.startsWith(LOWERCASE_PROJECTS_PREFIX)) {
        const slug = path.slice(LOWERCASE_PROJECTS_PREFIX.length);
        const isSingleSegment = slug.length > 0 && !slug.includes("/");
        return isSingleSegment ? `${PROJECTS_ROUTE}/${slug}` : undefined;
    }

    return undefined;
};

/**
 * Permanent (308) redirect to the given path. The query string is kept, except Next.js drops its
 * internal `_rsc` cache-busting param from the redirect URL.
 */
const redirectToCanonical = (request: NextRequest, canonicalPath: string): NextResponse => {
    // A plain URL is used on purpose: a cloned NextURL keeps the request's trailing slash when the
    // pathname is replaced, which would turn "/aboutme/" into "/AboutMe/" and add a second hop.
    const url = new URL(request.url);
    url.pathname = canonicalPath;
    return NextResponse.redirect(url, 308);
};

/** Removes trailing slashes from a path, keeping the root path "/". */
export const stripTrailingSlashes = (pathname: string): string => {
    const stripped = pathname.replace(/\/+$/, "");
    return stripped === "" ? "/" : stripped;
};

/**
 * The path a trailing-slash request should permanently redirect to, or undefined when the path has no
 * trailing slash. A lowercase alias goes straight to its canonical route ("/aboutme/" -> "/AboutMe");
 * any other path only loses its trailing slash ("/AboutMe/" -> "/AboutMe").
 *
 * next.config.ts sets skipTrailingSlashRedirect, so Next.js no longer strips trailing slashes before
 * the proxy runs. Without that, "/aboutme/" took two hops: "/aboutme/" -> "/aboutme" -> "/AboutMe".
 */
export const getTrailingSlashRedirectPath = (pathname: string): string | undefined => {
    const path = stripTrailingSlashes(pathname);
    if (path === pathname) {
        return undefined;
    }
    return getCanonicalRedirectPath(path) ?? path;
};

/**
 * A switched-off section calls notFound() inside its page. For these prerendered routes Next.js
 * answers with HTTP 404 but an empty error shell, and the page's own metadata replaces the
 * not-found metadata after hydration. Rewriting to the not-found route first serves the same
 * response as an unknown URL: HTTP 404 with the full custom not-found page and its metadata.
 */
export function proxy(request: NextRequest) {
    const {pathname} = request.nextUrl;

    const trailingSlashTarget = getTrailingSlashRedirectPath(pathname);
    if (trailingSlashTarget) {
        return redirectToCanonical(request, trailingSlashTarget);
    }

    const canonicalPath = getCanonicalRedirectPath(pathname);
    if (canonicalPath) {
        return redirectToCanonical(request, canonicalPath);
    }

    const section = getSectionForPath(pathname);
    if (section && !siteConfig.sections[section]) {
        return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
    }
    return NextResponse.next();
}

/**
 * Runs on every page path, including trailing-slash variants, so the proxy can normalize trailing
 * slashes itself. Next.js internals and files with an extension (public assets, sitemap.xml,
 * robots.txt) are skipped.
 */
export const config = {
    matcher: ["/((?!_next/|.*\\..*).*)"],
};
