import React from "react";
import {render, screen} from "@testing-library/react";
import Headline from "./Headline";
import {resolveHeroAside, getGlanceRows, type HeroAside} from "./Headline/heroAside";
import type {IProfile, IProjectInfo} from "@/app/_models/user";

const profile: IProfile = {
    name: "Jane Doe",
    headline: "Full Stack Engineer",
    quickDescription: "TypeScript",
    workStatus: {contract: true, fullTime: false, notOpen: false},
    profileURL: "https://example.com",
};

const projects: IProjectInfo[] = [];

const glance: HeroAside = {
    kind: "glance",
    rows: [
        {label: "Currently", value: "Building web apps"},
        {label: "Focus", value: "Reliable APIs"},
        {label: "Stack", value: "C#, TypeScript"},
    ],
};

const portrait: HeroAside = {kind: "portrait", image: "/persona/fixture-profile.png", alt: "Portrait of Jane Doe"};

describe("Headline hero right half", () => {
    it("Given_NoAsideConfigured_When_Rendered_Then_NoGlanceCardIsShown", () => {
        render(<Headline headLine={profile} featuredProject={projects}/>);

        expect(screen.queryByRole("heading", {name: "At a glance"})).not.toBeInTheDocument();
    });

    it("Given_NoAsideConfigured_When_Rendered_Then_NoTwoColumnGridWrapperIsUsed", () => {
        const {container} = render(<Headline headLine={profile} featuredProject={projects}/>);

        expect(container.querySelector(".lg\\:grid-cols-12")).toBeNull();
    });

    it("Given_NoAsideConfigured_When_Rendered_Then_NoPortraitIsShown", () => {
        render(<Headline headLine={profile} featuredProject={projects}/>);

        expect(screen.queryByRole("img", {name: /Portrait/})).not.toBeInTheDocument();
    });

    it("Given_AGlanceCard_When_Rendered_Then_TheTwoColumnGridWrapperIsUsed", () => {
        const {container} = render(<Headline headLine={profile} featuredProject={projects} aside={glance}/>);

        expect(container.querySelector(".lg\\:grid-cols-12")).not.toBeNull();
    });

    it("Given_AGlanceCard_When_Rendered_Then_TheDefaultHeadingIsShown", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={glance}/>);

        expect(screen.getByRole("heading", {level: 2, name: "At a glance"})).toBeInTheDocument();
    });

    it("Given_AGlanceCard_When_Rendered_Then_EachRowValueIsShown", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={glance}/>);

        expect(screen.getByText("Reliable APIs")).toBeInTheDocument();
    });

    it("Given_AGlanceCardWithACustomHeading_When_Rendered_Then_TheCustomHeadingIsShown", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={{...glance, heading: "Snapshot"} as HeroAside}/>);

        expect(screen.getByRole("heading", {level: 2, name: "Snapshot"})).toBeInTheDocument();
    });

    it("Given_AGlanceCard_When_Rendered_Then_TheAsideStacksBelowTheTextOnSmallScreens", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={glance}/>);

        expect(screen.getByRole("heading", {name: "At a glance"}).closest(".mt-8.lg\\:mt-0")).not.toBeNull();
    });

    it("Given_AGlanceCardWithOnlyBlankRows_When_Rendered_Then_NoGridWrapperIsUsed", () => {
        const {container} = render(
            <Headline headLine={profile} featuredProject={projects} aside={{kind: "glance", rows: [{label: " ", value: ""}]}}/>,
        );

        expect(container.querySelector(".lg\\:grid-cols-12")).toBeNull();
    });

    it("Given_APortrait_When_Rendered_Then_ThePortraitIsShownWithItsAltText", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={portrait}/>);

        expect(screen.getByAltText("Portrait of Jane Doe")).toBeInTheDocument();
    });

    it("Given_APortraitWithABlankAlt_When_Rendered_Then_ThePortraitIsOmitted", () => {
        render(<Headline headLine={profile} featuredProject={projects} aside={{kind: "portrait", image: "/persona/fixture-profile.png", alt: "  "}}/>);

        expect(screen.queryByRole("img")).not.toBeInTheDocument();
    });

    it("Given_TheDefaultHero_When_Rendered_Then_TheNameIsStillTheOnlyH1", () => {
        render(<Headline headLine={profile} featuredProject={projects}/>);

        expect(screen.getAllByRole("heading", {level: 1})).toHaveLength(1);
    });
});

describe("resolveHeroAside", () => {
    it("Given_Undefined_When_Resolved_Then_ReturnsUndefined", () => {
        expect(resolveHeroAside(undefined)).toBeUndefined();
    });

    it("Given_AGlanceCardWithRows_When_Resolved_Then_ReturnsTheCard", () => {
        expect(resolveHeroAside(glance)).toBe(glance);
    });

    it("Given_AGlanceCardWithoutRows_When_Resolved_Then_ReturnsUndefined", () => {
        expect(resolveHeroAside({kind: "glance", rows: []})).toBeUndefined();
    });

    it("Given_APortrait_When_Resolved_Then_ReturnsThePortrait", () => {
        expect(resolveHeroAside(portrait)).toBe(portrait);
    });

    it("Given_RowsWithBlankValues_When_Filtered_Then_OnlyCompleteRowsRemain", () => {
        expect(getGlanceRows([{label: "Focus", value: "APIs"}, {label: "Stack", value: "  "}])).toEqual([
            {label: "Focus", value: "APIs"},
        ]);
    });

    it("Given_UndefinedRows_When_Filtered_Then_ReturnsAnEmptyList", () => {
        expect(getGlanceRows(undefined)).toEqual([]);
    });
});
