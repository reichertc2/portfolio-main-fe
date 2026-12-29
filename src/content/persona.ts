import {faGithub, faLinkedin} from "@fortawesome/free-brands-svg-icons";
import type {IAboutMe, IContactInfo, IProfile} from "@/app/_models/user";
import type {HeroAside} from "@/app/_features/profile/Headline/heroAside";
import {personaAssets} from "./assets";

/** Name, headline, availability and public profile URL. The logo lives in src/site.config.ts. */
export const profile: IProfile = {
    name: "Christopher Reichert",
    headline: "Software Engineer | Veteran | PMP",
    quickDescription: "Full Stack Engineer (C#, TypeScript, Azure) who turns messy business processes into working software.",
    workStatus: {
        contract: true,
        fullTime: true,
        notOpen: false
    },
    // Public profile, not the repository: this feeds the Person JSON-LD sameAs (#405).
    profileURL: "https://github.com/reichertc2",
};

/** About page text, skills and portrait. */
export const aboutMe: IAboutMe = {
    elevator: [
        "Hello. I'm Chris, a full-stack software developer who enjoys creating and automating processes through code. I started with Excel, moved into JavaScript, and found my stride in Python.",
        "Before software, I served in the U.S. Army National Guard as an officer, company commander, and AH-64D Apache attack helicopter pilot.",
        "I returned to programming after hitting Excel’s limits on data and automation. That frustration led me to Code Fellows, where I completed an advanced full-stack program and discovered a genuine love for building software.",
        "There isn’t a stack or ecosystem I won’t learn. In my current roles I’ve shipped production work in TypeScript, C#, React, Next.js, and Python across Azure, and I continue expanding into whatever tools the problem demands—including AI-assisted automation and process tools."
    ],
    languages: [
        "C#",
        "TypeScript",
        "JavaScript",
        "Python",
    ],
    tools: [
        "Visual Studio",
        "Rider",
        "VS Code",
        "Azure",
        "Azure DevOps",
        "GitHub",
        "SSMS",
        "Postman",
    ],
    profileImage: personaAssets.profile,
};

/** Contact email, short contact note and social links. */
export const contactInfo: IContactInfo = {
    email: "chris.a.reichert@gmail.com",
    contactBrief:
        "For collaborators, recruiters, and anyone with a serious project or question.",
    socials: [
        {
            id: "ci-01",
            name: "GitHub",
            url: "https://github.com/reichertc2",
            icon: faGithub,
        },
        {
            id: "ci-02",
            name: "LinkedIn",
            url: "https://www.linkedin.com/in/christopher-reichert/",
            icon: faLinkedin,
        }
    ],
};

/**
 * Optional content for the right half of the desktop hero.
 * Left unset until real copy is confirmed (#363), so the hero stays a single full-width column.
 * Set it to a glance card (kind: "glance" with label/value rows) or a portrait
 * (kind: "portrait") to turn on the two-column desktop layout.
 */
export const heroAside: HeroAside | undefined = undefined;
