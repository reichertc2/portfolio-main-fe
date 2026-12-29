/**
 * The person's content. Pages and components read persona content only from here.
 * Buyers edit the files in this folder; this index only re-exports them.
 */
import type {IUserData} from "@/app/_models/user";
import {aboutMe, contactInfo, profile} from "./persona";
import {jobs} from "./experience";
import {projects, subprojects} from "./projects";
import {testimonials} from "./testimonials";

export {heroAside} from "./persona";
export {personaAssets} from "./assets";

export const user: IUserData = {
    profile,
    aboutMe,
    jobs,
    projects,
    subprojects,
    testimonials,
    contactInfo,
};
