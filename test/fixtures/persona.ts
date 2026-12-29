/**
 * Neutral persona and content fixture for Jest unit and component tests (#407).
 * jest.config.js maps "@/content" here, so unit tests never depend on the buyer's real content.
 * Tests that validate the real src/content/ import it by relative path instead.
 */
import {faGithub, faLinkedin} from "@fortawesome/free-brands-svg-icons";
import type {IUserData} from "@/app/_models/user";
import type {HeroAside} from "@/app/_features/profile/Headline/heroAside";

export const personaAssets = {
    first: "/persona/fixture-first.png",
    second: "/persona/fixture-second.png",
    third: "/persona/fixture-third.png",
} as const;

export const heroAside: HeroAside | undefined = undefined;

export const user: IUserData = {
    profile: {
        name: "Alex Sample",
        headline: "Fixture Engineer",
        quickDescription: "Fixture summary line for unit tests.",
        workStatus: {
            contract: true,
            fullTime: true,
            notOpen: false,
        },
        profileURL: "https://github.example/alex-sample",
    },
    aboutMe: {
        elevator: [
            "Hello. I'm Alex, a fixture bio paragraph.",
            "Second fixture bio paragraph.",
        ],
        languages: ["FixtureLang A", "FixtureLang B"],
        tools: ["FixtureTool A", "FixtureTool B"],
        profileImage: "/persona/fixture-profile.png",
    },
    jobs: [
        {
            id: "fixture-job-1",
            CompanyName: "Example Company One",
            Position: "Fixture Role One",
            CompanyURL: "https://company-one.example/",
            Tenure: "March 2023 - Present",
            BulletPoints: ["Fixture bullet one.", "Fixture bullet two."],
        },
        {
            id: "fixture-job-2",
            CompanyName: "Example Company Two",
            Position: "Fixture Role Two",
            CompanyURL: "https://company-two.example/",
            Tenure: "January 2021 - February 2023",
            BulletPoints: ["Fixture bullet three."],
        },
        {
            id: "fixture-job-3",
            CompanyName: "Example Company Three",
            Position: "Fixture Role Three",
            CompanyURL: "https://company-three.example/",
            Tenure: "June 2019 - December 2020",
            BulletPoints: ["Fixture bullet four."],
        },
    ],
    projects: [
        {
            id: "fixture-featured-1",
            slug: "fixture-featured-project",
            title: "Fixture Featured Project",
            description: "Fixture featured project description.",
            toolList: ["FixtureTool"],
            urlList: [],
            images: [{image: personaAssets.first, alt: "Fixture featured project screenshot"}],
            caseStudy: {
                problem: "Fixture problem.",
                approach: "Fixture approach.",
                highlights: ["Fixture highlight."],
                results: ["Fixture result."],
            },
        },
    ],
    subprojects: [
        {
            id: "fixture-other-1",
            slug: "fixture-other-project",
            title: "Fixture Other Project",
            description: "Fixture other project description.",
            toolList: ["FixtureTool"],
            urlList: [],
            images: [{image: personaAssets.second, alt: "Fixture other project screenshot"}],
            caseStudy: {
                problem: "Fixture problem.",
                approach: "Fixture approach.",
            },
        },
        {
            id: "fixture-other-2",
            slug: "fixture-linked-project",
            title: "Fixture Linked Project",
            description: "Fixture linked project description.",
            toolList: ["FixtureTool"],
            urlList: [
                {name: "github1", url: "https://github.example/alex-sample/fixture-linked-project", icon: faGithub},
            ],
            images: [{image: personaAssets.third, alt: "Fixture linked project screenshot"}],
        },
    ],
    testimonials: [
        {
            quote: "Fixture testimonial quote one.",
            author: "Fixture Author One",
            role: "Fixture Role",
            company: "Fixture Company",
        },
        {
            quote: "Fixture testimonial quote two.",
            author: "Fixture Author Two",
            role: "Fixture Role",
        },
    ],
    contactInfo: {
        email: "hello@alex-sample.example",
        contactBrief: "Fixture contact brief.",
        socials: [
            {id: "fixture-social-1", name: "GitHub", url: "https://github.example/alex-sample", icon: faGithub},
            {id: "fixture-social-2", name: "LinkedIn", url: "https://linkedin.example/in/alex-sample/", icon: faLinkedin},
        ],
    },
};
