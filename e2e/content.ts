/**
 * Persona content and site settings for E2E specs (#412).
 *
 * Specs derive expected names, links, slugs and dates from here instead of hard-coding them,
 * so they keep passing when a buyer changes the persona. Only modules without image or SVG
 * imports can be loaded by Playwright, so site settings are read from the config source.
 */
import fs from "node:fs";
import path from "node:path";
import {user} from "../src/content";
import {resolveJobDuration} from "../src/app/_features/profile/Experience/experienceUtils";
import type {IJobInfo, IProjectInfo} from "../src/app/_models/user";

export {user};

const siteConfigSource = fs.readFileSync(path.join(__dirname, "../src/site.config.ts"), "utf8");

/** Reads a double-quoted string property from src/site.config.ts. */
const readSetting = (property: string): string => {
    const match = siteConfigSource.match(new RegExp(`\\b${property}:\\s*"([^"]*)"`));
    if (!match) {
        throw new Error(`Could not read ${property} from src/site.config.ts`);
    }
    return match[1];
};

export const site = {
    name: readSetting("name"),
    resumePath: readSetting("path"),
    resumeDownloadName: readSetting("downloadName"),
    logoPath: readSetting("image"),
};

/** All projects in display order: featured projects, then other projects. */
export const allProjects: IProjectInfo[] = [...user.projects, ...user.subprojects];

export const projectPath = (slug: string): string => `/Projects/${slug}`;

/** Escapes text for use inside a regular expression. */
export const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The first project matching a condition, or the first project when none matches. */
export const findProject = (predicate: (project: IProjectInfo) => boolean): IProjectInfo =>
    allProjects.find(predicate) ?? allProjects[0];

/** Index of the first job matching a condition, or -1. */
export const findJobIndex = (predicate: (job: IJobInfo) => boolean): number => user.jobs.findIndex(predicate);

export const isPresentTenure = (job: IJobInfo): boolean => / - Present$/.test(job.Tenure.trim());

export const isClosedRangeTenure = (job: IJobInfo): boolean =>
    /^[A-Za-z]+ \d{4} - [A-Za-z]+ \d{4}$/.test(job.Tenure.trim());

/** The tenure line as rendered: the tenure, plus " · duration" when a duration is shown. */
export const tenureLineText = (job: IJobInfo, now: Date): string => {
    const duration = resolveJobDuration(job, now);
    return duration ? `${job.Tenure} · ${duration}` : job.Tenure;
};

/** Profile links the Person JSON-LD lists in sameAs, in order and without duplicates. */
export const expectedSameAs = (): string[] =>
    [...new Set([user.profile.profileURL, ...user.contactInfo.socials.map((social) => social.url)]
        .map((url) => url.trim())
        .filter((url) => /^https?:\/\//.test(url)))];
