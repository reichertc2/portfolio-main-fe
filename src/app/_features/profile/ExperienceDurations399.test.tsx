import React, {act} from "react";
import {hydrateRoot} from "react-dom/client";
import {renderToString} from "react-dom/server";
import {render, screen} from "@testing-library/react";
import Experience from "./Experience";
import TabSelector from "./Experience/Standard/TabSelector";
import TabSelectorBodyHeader from "./Experience/Standard/TabSelectorBodyHeader";
import {startsWrappedLine} from "./Experience/Standard/RoleDuration";
import {resolveDurations} from "./Experience/experienceUtils";
import type {IJobInfo} from "@/app/_models/user";

const job = (overrides: Partial<IJobInfo>): IJobInfo => ({
    id: "a",
    CompanyName: "Alpha Co",
    Position: "Engineer",
    CompanyURL: "https://alpha.example",
    Tenure: "December 2023 - Present",
    BulletPoints: ["Did work"],
    ...overrides,
});

const BUILD_TIME = new Date(2026, 11, 15);
const LATER = new Date(2028, 5, 15);

const tenureLine = () => screen.getByRole("tabpanel").querySelector("p.tabular-nums");

describe("Experience Present durations after hydration", () => {
    let consoleError: jest.SpyInstance;

    beforeEach(() => {
        jest.useFakeTimers().setSystemTime(BUILD_TIME);
        consoleError = jest.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        document.body.innerHTML = "";
        consoleError.mockRestore();
        jest.useRealTimers();
    });

    it("Given_APresentRole_When_ServerRendered_Then_TheDurationUsesTheBuildTime", () => {
        const html = renderToString(<Experience jobExperience={[job({})]}/>);
        const server = document.createElement("div");
        server.innerHTML = html;

        expect(server.querySelector("p.tabular-nums")).toHaveTextContent(/^December 2023 - Present · 3 yrs 1 mo$/);
    });

    it("Given_APresentRoleAndALaterBrowserDate_When_RenderedInTheBrowser_Then_TheDurationUsesTheBrowserDate", () => {
        jest.setSystemTime(LATER);

        render(<Experience jobExperience={[job({})]}/>);

        expect(tenureLine()).toHaveTextContent(/^December 2023 - Present · 4 yrs 7 mos$/);
    });

    const hydrateOnLaterDate = async () => {
        const jobs = [job({})];
        // Experience is a Server Component, so in Next.js its durations prop is computed once on the
        // server and serialized. Rendering the client TabSelector with those props mirrors that.
        const serverDurations = resolveDurations(jobs, BUILD_TIME);
        const container = document.createElement("div");
        container.innerHTML = renderToString(<TabSelector jobExperience={jobs} durations={serverDurations}/>);
        document.body.appendChild(container);
        jest.setSystemTime(LATER);

        await act(async () => {
            hydrateRoot(container, <TabSelector jobExperience={jobs} durations={serverDurations}/>);
        });
        return container;
    };

    it("Given_AStaleServerDuration_When_HydratedOnALaterDate_Then_NoHydrationErrorIsLogged", async () => {
        await hydrateOnLaterDate();

        expect(consoleError).not.toHaveBeenCalled();
    });

    it("Given_AStaleServerDuration_When_HydratedOnALaterDate_Then_TheDurationUpdatesToTheBrowserDate", async () => {
        const container = await hydrateOnLaterDate();

        expect(container.querySelector("p.tabular-nums")).toHaveTextContent(/^December 2023 - Present · 4 yrs 7 mos$/);
    });

    it("Given_AClosedRangeRole_When_RenderedOnALaterDate_Then_TheDurationIsUnchanged", () => {
        jest.setSystemTime(LATER);

        render(<Experience jobExperience={[job({Tenure: "August 2021 - November 2023"})]}/>);

        expect(tenureLine()).toHaveTextContent(/^August 2021 - November 2023 · 2 yrs 4 mos$/);
    });

    it("Given_AnExplicitDurationOnAPresentRole_When_RenderedOnALaterDate_Then_TheOverrideIsKept", () => {
        jest.setSystemTime(LATER);

        render(<Experience jobExperience={[job({duration: "3 yrs"})]}/>);

        expect(tenureLine()).toHaveTextContent(/^December 2023 - Present · 3 yrs$/);
    });
});

const rect = (left: number, top: number, height: number) =>
    ({left, top, height, right: left + 50, bottom: top + height, width: 50, x: left, y: top, toJSON: () => ({})}) as DOMRect;

const elementWithRect = (box: DOMRect) => {
    const element = document.createElement("span");
    element.getBoundingClientRect = () => box;
    return element;
};

describe("Experience duration separator", () => {
    it("Given_ADurationPieceOnTheTenureLine_When_Checked_Then_ItDoesNotStartAWrappedLine", () => {
        const piece = elementWithRect(rect(180, 100, 20));
        const line = elementWithRect(rect(20, 100, 20));

        expect(startsWrappedLine(piece, line)).toBe(false);
    });

    it("Given_ADurationPieceWrappedToTheStartOfTheNextLine_When_Checked_Then_ItStartsAWrappedLine", () => {
        const piece = elementWithRect(rect(20, 120, 20));
        const line = elementWithRect(rect(20, 100, 40));

        expect(startsWrappedLine(piece, line)).toBe(true);
    });

    it("Given_ATenureThatWrapsBeforeTheDuration_When_Checked_Then_TheDurationDoesNotStartTheLine", () => {
        const piece = elementWithRect(rect(70, 120, 20));
        const line = elementWithRect(rect(20, 100, 40));

        expect(startsWrappedLine(piece, line)).toBe(false);
    });

    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorIsNotMarkedAsWrapped", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({})} duration="2 yrs"/>);

        expect(screen.getByTestId("role-duration")).not.toHaveAttribute("data-wrapped");
    });

    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorCanBeHiddenWhenWrapped", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({})} duration="2 yrs"/>);

        expect(screen.getByTestId("role-duration-separator")).toHaveClass("group-data-[wrapped]/duration:invisible");
    });

    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorIsHiddenFromAssistiveTech", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({})} duration="2 yrs"/>);

        expect(screen.getByTestId("role-duration-separator")).toHaveAttribute("aria-hidden", "true");
    });

    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorStaysInsideTheNoWrapDuration", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({})} duration="2 yrs"/>);

        expect(screen.getByTestId("role-duration")).toContainElement(screen.getByTestId("role-duration-separator"));
    });

    it("Given_ADurationWithoutATenure_When_Rendered_Then_NoSeparatorIsRendered", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({Tenure: ""})} duration="3 yrs"/>);

        expect(screen.queryByTestId("role-duration-separator")).not.toBeInTheDocument();
    });
});
