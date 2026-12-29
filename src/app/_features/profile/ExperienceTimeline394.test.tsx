import React from "react";
import {act, fireEvent, render, screen, within} from "@testing-library/react";
import Experience from "./Experience";
import TabSelector from "./Experience/Standard/TabSelector";
import TabSelectorButtons, {getKeyboardTargetIndex, isScrolledToEnd, scrollTabIntoView} from "./Experience/Standard/TabSelectorButtons";
import TabSelectorBody from "./Experience/Standard/TabSelectorBody";
import TabSelectorBodyHeader from "./Experience/Standard/TabSelectorBodyHeader";
import CompanyMonogram from "./Experience/Standard/CompanyMonogram";
import RoleImpactCallout from "./Experience/Standard/RoleImpactCallout";
import RoleStackTags from "./Experience/Standard/RoleStackTags";
import {siteConfig} from "@/site.config";
import type {IJobInfo} from "@/app/_models/user";
const logo = "/persona/fixture-logo.svg";

const job = (overrides: Partial<IJobInfo>): IJobInfo => ({
    id: "a",
    CompanyName: "Alpha Co",
    Position: "Engineer",
    CompanyURL: "https://alpha.example",
    Tenure: "January 2020 - December 2021",
    BulletPoints: ["Did work"],
    ...overrides,
});

const jobs: IJobInfo[] = [
    job({id: "a", CompanyName: "Alpha Co", Position: "Engineer"}),
    job({id: "b", CompanyName: "Beta Co", Position: "Lead", Tenure: "February - August 2021"}),
    job({id: "c", CompanyName: "Gamma Co", Position: "Manager", Tenure: "May 2016 - July 2018"}),
];

const tabs = () => screen.getAllByRole("tab");
const selectedTab = () => tabs().find((tab) => tab.getAttribute("aria-selected") === "true");

const mockMatchMedia = (matches: Record<string, boolean>) => {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: (query: string) => ({
            matches: Boolean(matches[query]),
            media: query,
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
        }),
    });
};

const originalMatchMedia = window.matchMedia;
afterEach(() => {
    Object.defineProperty(window, "matchMedia", {writable: true, configurable: true, value: originalMatchMedia});
});

describe("Experience timeline ARIA", () => {
    it("Given_Jobs_When_Rendered_Then_TheTabListIsLabelled", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByRole("tablist")).toHaveAttribute("aria-label", "Companies");
    });

    it("Given_Jobs_When_Rendered_Then_TheTabListStartsWithHorizontalOrientation", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "horizontal");
    });

    it("Given_ADesktopViewport_When_Rendered_Then_TheTabListIsVertical", () => {
        mockMatchMedia({"(min-width: 768px)": true});
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    });

    it("Given_Jobs_When_Rendered_Then_EachTabControlsTheRolePanel", () => {
        render(<TabSelector jobExperience={jobs}/>);
        const panelId = screen.getByRole("tabpanel").id;

        expect(tabs()[0]).toHaveAttribute("aria-controls", panelId);
    });

    it("Given_Jobs_When_Rendered_Then_ThePanelIsLabelledByTheActiveTab", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", selectedTab()?.id);
    });

    it("Given_TheSecondRole_When_Selected_Then_ThePanelIsLabelledByTheSecondTab", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(tabs()[1]);

        expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", tabs()[1].id);
    });

    it("Given_Jobs_When_Rendered_Then_OnlyTheActiveTabIsInTheTabOrder", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(tabs().map((tab) => tab.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    });

    it("Given_TheSecondRole_When_Selected_Then_TheRovingTabIndexMovesToIt", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(tabs()[1]);

        expect(tabs().map((tab) => tab.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);
    });

    it("Given_Jobs_When_Rendered_Then_EachDesktopRailRowShowsTheTenure", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(tabs()[2]).toHaveTextContent("May 2016 - July 2018");
    });

    it("Given_Jobs_When_Rendered_Then_EachRailRowHasADecorativeNodeDot", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getAllByTestId("rail-dot").map((dot) => dot.getAttribute("aria-hidden"))).toEqual(["true", "true", "true"]);
    });
});

describe("Experience timeline keyboard navigation", () => {
    it("Given_TheMobileStrip_When_ArrowRightIsPressed_Then_TheNextRoleIsSelected", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowRight"});

        expect(selectedTab()).toBe(tabs()[1]);
    });

    it("Given_TheMobileStrip_When_ArrowRightIsPressed_Then_FocusMovesToTheNextTab", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowRight"});

        expect(tabs()[1]).toHaveFocus();
    });

    it("Given_TheMobileStrip_When_ArrowLeftIsPressedOnTheFirstTab_Then_TheLastRoleIsSelected", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowLeft"});

        expect(selectedTab()).toBe(tabs()[2]);
    });

    it("Given_TheMobileStrip_When_ArrowDownIsPressed_Then_TheSelectionDoesNotChange", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowDown"});

        expect(selectedTab()).toBe(tabs()[0]);
    });

    it("Given_TheDesktopRail_When_ArrowDownIsPressed_Then_TheNextRoleIsSelected", () => {
        mockMatchMedia({"(min-width: 768px)": true});
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowDown"});

        expect(selectedTab()).toBe(tabs()[1]);
    });

    it("Given_TheDesktopRail_When_ArrowUpIsPressedOnTheFirstTab_Then_TheLastRoleIsSelected", () => {
        mockMatchMedia({"(min-width: 768px)": true});
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowUp"});

        expect(selectedTab()).toBe(tabs()[2]);
    });

    it("Given_TheDesktopRail_When_ArrowRightIsPressed_Then_TheSelectionDoesNotChange", () => {
        mockMatchMedia({"(min-width: 768px)": true});
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowRight"});

        expect(selectedTab()).toBe(tabs()[0]);
    });

    it("Given_TheFirstRole_When_EndIsPressed_Then_TheLastRoleIsSelected", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "End"});

        expect(selectedTab()).toBe(tabs()[2]);
    });

    it("Given_TheLastRole_When_HomeIsPressed_Then_TheFirstRoleIsSelected", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "End"});
        fireEvent.keyDown(tabs()[2], {key: "Home"});

        expect(selectedTab()).toBe(tabs()[0]);
    });

    it("Given_ATab_When_AnUnrelatedKeyIsPressed_Then_TheSelectionDoesNotChange", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "a"});

        expect(selectedTab()).toBe(tabs()[0]);
    });

    it("Given_NoMatchMediaSupport_When_ArrowRightIsPressed_Then_TheNextRoleIsSelected", () => {
        Object.defineProperty(window, "matchMedia", {writable: true, configurable: true, value: undefined});
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.keyDown(tabs()[0], {key: "ArrowRight"});

        expect(selectedTab()).toBe(tabs()[1]);
    });

    it.each([
        ["ArrowLeft", 1, "horizontal", 0],
        ["ArrowRight", 2, "horizontal", 0],
        ["ArrowUp", 1, "vertical", 0],
        ["ArrowDown", 2, "vertical", 0],
        ["Home", 2, "vertical", 0],
        ["End", 0, "horizontal", 2],
        ["ArrowUp", 0, "horizontal", null],
        ["Tab", 0, "horizontal", null],
    ] as const)("Given_Key_%s_At_%s_In_%s_When_Resolved_Then_TargetIs_%s", (key, index, orientation, expected) => {
        expect(getKeyboardTargetIndex(key, index, 3, orientation)).toBe(expected);
    });
});

describe("Experience mobile tab scrolling", () => {
    it("Given_TheMobileStrip_When_TheActiveRoleChanges_Then_TheActiveTabScrollsIntoView", () => {
        const scrollIntoView = jest.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        render(<TabSelector jobExperience={jobs}/>);
        scrollIntoView.mockClear();
        fireEvent.click(tabs()[2]);

        expect(scrollIntoView).toHaveBeenCalledWith({inline: "nearest", block: "nearest", behavior: "smooth"});
    });

    it("Given_ReducedMotion_When_TheActiveTabScrollsIntoView_Then_ScrollingIsInstant", () => {
        mockMatchMedia({"(prefers-reduced-motion: reduce)": true});
        const scrollIntoView = jest.fn();
        const tab = document.createElement("button");
        tab.scrollIntoView = scrollIntoView;
        scrollTabIntoView(tab);

        expect(scrollIntoView).toHaveBeenCalledWith({inline: "nearest", block: "nearest", behavior: "auto"});
    });

    it("Given_JsdomWithoutScrollIntoView_When_TheActiveTabScrollsIntoView_Then_NothingThrows", () => {
        const tab = document.createElement("button");

        expect(() => scrollTabIntoView(tab)).not.toThrow();
    });

    it("Given_NoTab_When_ScrollingIntoView_Then_NothingThrows", () => {
        expect(() => scrollTabIntoView(null)).not.toThrow();
    });

    it("Given_TheDesktopRail_When_TheActiveRoleChanges_Then_NoTabScrollsIntoView", () => {
        mockMatchMedia({"(min-width: 768px)": true});
        const scrollIntoView = jest.fn();
        Element.prototype.scrollIntoView = scrollIntoView;
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(tabs()[2]);

        expect(scrollIntoView).not.toHaveBeenCalled();
    });

    it("Given_TheMobileStrip_When_Rendered_Then_TheTabsSnapToTheStart", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);

        expect(tabs()[0]).toHaveClass("snap-start");
    });
});

describe("Experience previous and next role controls", () => {
    const previous = () => screen.getByRole("button", {name: /Previous role/});
    const next = () => screen.getByRole("button", {name: /Next role/});

    it("Given_TheFirstRole_When_Rendered_Then_PreviousRoleIsDisabled", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(previous()).toBeDisabled();
    });

    it("Given_TheFirstRole_When_NextRoleIsClicked_Then_TheSecondRoleIsShown", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(next());

        expect(within(screen.getByRole("tabpanel")).getByRole("heading", {level: 2})).toHaveTextContent("Lead");
    });

    it("Given_TheSecondRole_When_PreviousRoleIsClicked_Then_TheFirstTabIsSelected", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(next());
        fireEvent.click(previous());

        expect(selectedTab()).toBe(tabs()[0]);
    });

    it("Given_TheLastRole_When_Shown_Then_NextRoleIsDisabled", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(tabs()[2]);

        expect(next()).toBeDisabled();
    });

    it("Given_TheLastRole_When_Shown_Then_PreviousRoleIsEnabled", () => {
        render(<TabSelector jobExperience={jobs}/>);
        fireEvent.click(tabs()[2]);

        expect(previous()).toBeEnabled();
    });

    it("Given_TheRolePanel_When_Rendered_Then_TheNavigationArrowsAreDecorative", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(next().querySelector("[aria-hidden='true']")).toHaveTextContent("→");
    });

    it("Given_ABodyWithoutNavigationHandlers_When_Rendered_Then_TheControlsAreDisabled", () => {
        render(<TabSelectorBody displayedCompany={jobs[0]}/>);

        expect(next()).toBeDisabled();
    });

    it("Given_ABodyWithEnabledHandlers_When_NextIsClicked_Then_TheNextHandlerRuns", () => {
        const onNext = jest.fn();
        render(<TabSelectorBody displayedCompany={jobs[0]} hasNext onNext={onNext}/>);
        fireEvent.click(next());

        expect(onNext).toHaveBeenCalledTimes(1);
    });

    it("Given_ABodyWithEnabledHandlers_When_PreviousIsClicked_Then_ThePreviousHandlerRuns", () => {
        const onPrevious = jest.fn();
        render(<TabSelectorBody displayedCompany={jobs[0]} hasPrevious onPrevious={onPrevious}/>);
        fireEvent.click(previous());

        expect(onPrevious).toHaveBeenCalledTimes(1);
    });
});

describe("Experience role detail panel", () => {
    it("Given_AClosedRangeRole_When_Rendered_Then_TheCalculatedDurationFollowsTheTenure", () => {
        render(<Experience jobExperience={jobs} now={new Date(2026, 11, 27)}/>);

        expect(screen.getByRole("tabpanel").querySelector("p.tabular-nums")).toHaveTextContent(/^January 2020 - December 2021 · 2 yrs$/);
    });

    it("Given_AnUnparseableTenure_When_Rendered_Then_OnlyTheTenureIsShown", () => {
        render(<Experience jobExperience={jobs}/>);
        fireEvent.click(tabs()[1]);

        expect(screen.getByRole("tabpanel").querySelector("p.tabular-nums")).toHaveTextContent(/^February - August 2021$/);
    });

    it("Given_AnUnparseableTenure_When_Rendered_Then_NoNaNOrUndefinedIsShown", () => {
        render(<Experience jobExperience={jobs}/>);
        fireEvent.click(tabs()[1]);

        expect(screen.getByRole("tabpanel")).not.toHaveTextContent(/NaN|undefined/);
    });

    it("Given_APresentRole_When_RenderedWithAClock_Then_TheDurationIsCalculatedFromThatClock", () => {
        render(<Experience jobExperience={[job({Tenure: "December 2023 - Present"})]} now={new Date(2026, 11, 27)}/>);

        expect(screen.getByRole("tabpanel").querySelector("p.tabular-nums")).toHaveTextContent(/^December 2023 - Present · 3 yrs 1 mo$/);
    });

    it("Given_AnExplicitDuration_When_Rendered_Then_TheOverrideIsShown", () => {
        render(<Experience jobExperience={[job({duration: "3 yrs"})]}/>);

        expect(screen.getByRole("tabpanel").querySelector("p.tabular-nums")).toHaveTextContent(/^January 2020 - December 2021 · 3 yrs$/);
    });

    it("Given_ARole_When_Rendered_Then_TheCompanyIsIntroducedByAMutedAt", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByText("at")).toHaveClass("text-muted");
    });

    it("Given_ARole_When_Rendered_Then_TheCompanyLinkShowsTheCompanyName", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(within(screen.getByRole("tabpanel")).getByRole("link", {name: /Alpha Co/})).toHaveAttribute("href", "https://alpha.example");
    });

    it("Given_ARole_When_Rendered_Then_TheOldArrowPrefixIsGone", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.queryByText(/-->/)).not.toBeInTheDocument();
    });

    it("Given_ARoleWithoutACompanyUrl_When_Rendered_Then_TheCompanyNameIsPlainText", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({CompanyURL: ""})}/>);

        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("Given_ARoleWithoutTenureOrDuration_When_Rendered_Then_NoTenureLineIsShown", () => {
        const {container} = render(<TabSelectorBodyHeader displayedCompany={job({Tenure: ""})}/>);

        expect(container.querySelector("p.tabular-nums")).toBeNull();
    });

    it("Given_ARole_When_Rendered_Then_TheBulletsAreListItemsWithAccentDots", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(within(screen.getByRole("tabpanel")).getByRole("listitem")).toHaveClass("before:bg-accent");
    });

    it("Given_ARoleWithoutBullets_When_Rendered_Then_NoBulletListIsShown", () => {
        render(<TabSelectorBody displayedCompany={job({BulletPoints: []})}/>);

        expect(screen.queryByRole("list")).not.toBeInTheDocument();
    });

    it("Given_TheRolePanel_When_Rendered_Then_ItKeepsAStableMinimumHeightOnDesktop", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByRole("tabpanel")).toHaveClass("md:min-h-[440px]");
    });

    it("Given_TheExperiencePage_When_Rendered_Then_ThereIsOneH1FollowedByTheRoleH2", () => {
        render(<Experience jobExperience={jobs}/>);
        const levels = screen.getAllByRole("heading").map((heading) => heading.tagName);

        expect(levels).toEqual(["H1", "H2"]);
    });

    it("Given_NoExperienceSummary_When_Rendered_Then_NoSummaryIsShownUnderTheHeading", () => {
        render(<Experience jobExperience={jobs}/>);

        expect(screen.getByRole("heading", {level: 1}).nextElementSibling).toBeNull();
    });

    it("Given_AnExperienceSummary_When_Rendered_Then_ItIsShownUnderTheHeading", () => {
        const original = siteConfig.copy.experienceSummary;
        siteConfig.copy.experienceSummary = "6 roles · 2006–present";
        render(<Experience jobExperience={jobs}/>);
        siteConfig.copy.experienceSummary = original;

        expect(screen.getByText("6 roles · 2006–present")).toBeInTheDocument();
    });

    it("Given_TheExperienceCard_When_Rendered_Then_ItUsesTheSurfaceBackground", () => {
        const {container} = render(<Experience jobExperience={jobs}/>);

        expect(container.querySelector("#ExperienceSection .border")).toHaveClass("bg-surface");
    });
});

describe("Experience optional Impact and stack", () => {
    it("Given_NoImpact_When_Rendered_Then_TheImpactCalloutIsOmitted", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.queryByText(siteConfig.copy.impact)).not.toBeInTheDocument();
    });

    it("Given_ABlankImpact_When_Rendered_Then_TheImpactCalloutIsOmitted", () => {
        const {container} = render(<RoleImpactCallout impact="   "/>);

        expect(container).toBeEmptyDOMElement();
    });

    it("Given_AnImpact_When_Rendered_Then_TheImpactTextIsShown", () => {
        render(<TabSelector jobExperience={[job({impact: "Cut manual work"})]}/>);

        expect(screen.getByText("Cut manual work")).toBeInTheDocument();
    });

    it("Given_AnImpact_When_Rendered_Then_TheImpactEyebrowIsShown", () => {
        render(<RoleImpactCallout impact="Cut manual work"/>);

        expect(screen.getByText(siteConfig.copy.impact)).toBeInTheDocument();
    });

    it("Given_NoStack_When_Rendered_Then_NoStackListIsShown", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.queryByRole("list", {name: "Stack"})).not.toBeInTheDocument();
    });

    it("Given_AnEmptyStack_When_Rendered_Then_NoStackListIsShown", () => {
        const {container} = render(<RoleStackTags stack={["  "]}/>);

        expect(container).toBeEmptyDOMElement();
    });

    it("Given_AStack_When_Rendered_Then_EachTagIsAPill", () => {
        render(<TabSelector jobExperience={[job({stack: ["C#", "Azure"]})]}/>);

        expect(within(screen.getByRole("list", {name: "Stack"})).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["C#", "Azure"]);
    });

    it("Given_AStack_When_Rendered_Then_ThePillsAreRounded", () => {
        render(<RoleStackTags stack={["C#"]}/>);

        expect(screen.getByText("C#")).toHaveClass("rounded-full");
    });
});

describe("Experience company monogram", () => {
    it("Given_NoLogo_When_Rendered_Then_TheInitialsMonogramIsShown", () => {
        render(<CompanyMonogram companyName="Example Systems"/>);

        expect(screen.getByText("ES")).toBeInTheDocument();
    });

    it("Given_NoLogo_When_Rendered_Then_TheMonogramIsDecorative", () => {
        render(<CompanyMonogram companyName="Example Systems"/>);

        expect(screen.getByText("ES")).toHaveAttribute("aria-hidden", "true");
    });

    it("Given_TheNeutralTone_When_Rendered_Then_TheMonogramUsesThePageBackground", () => {
        render(<CompanyMonogram companyName="Sample Cloud" tone="neutral"/>);

        expect(screen.getByText("SC")).toHaveClass("bg-page");
    });

    it("Given_ALogo_When_Rendered_Then_TheLogoImageReplacesTheInitials", () => {
        render(<CompanyMonogram companyName="Example Systems" logo={logo}/>);

        expect(screen.queryByText("ES")).not.toBeInTheDocument();
    });

    it("Given_ALogo_When_Rendered_Then_TheLogoIsDecorative", () => {
        const {container} = render(<CompanyMonogram companyName="Example Systems" logo="/persona/fixture-logo.svg"/>);

        expect(container.querySelector("img")).toHaveAttribute("aria-hidden", "true");
    });

    it("Given_AnInactiveRailRow_When_Rendered_Then_ItsMonogramUsesTheNeutralTone", () => {
        render(<TabSelector jobExperience={jobs}/>);

        expect(screen.getByText("BC")).toHaveClass("bg-page");
    });
});

describe("Experience mobile strip fade mask", () => {
    const strip = () => screen.getByRole("tablist");
    const setStripMetrics = (el: HTMLElement, metrics: {scrollLeft: number; clientWidth: number; scrollWidth: number}) => {
        Object.defineProperty(el, "scrollLeft", {configurable: true, value: metrics.scrollLeft});
        Object.defineProperty(el, "clientWidth", {configurable: true, value: metrics.clientWidth});
        Object.defineProperty(el, "scrollWidth", {configurable: true, value: metrics.scrollWidth});
    };

    it.each([
        [{scrollLeft: 0, clientWidth: 300, scrollWidth: 900}, false],
        [{scrollLeft: 600, clientWidth: 300, scrollWidth: 900}, true],
        [{scrollLeft: 599.5, clientWidth: 300, scrollWidth: 900}, true],
        [{scrollLeft: 0, clientWidth: 300, scrollWidth: 300}, true],
    ])("Given_StripMetrics_%o_When_Checked_Then_AtEndIs_%s", (metrics, expected) => {
        expect(isScrolledToEnd(metrics)).toBe(expected);
    });

    it("Given_AStripWithoutOverflowInJsdom_When_Rendered_Then_TheStripIsMarkedAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);

        expect(strip()).toHaveAttribute("data-at-end", "true");
    });

    it("Given_AStripThatOverflows_When_Rendered_Then_TheRightEdgeFadeMaskIsApplied", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);

        expect(strip()).toHaveClass("[mask-image:linear-gradient(to_right,black_85%,transparent)]");
    });

    it("Given_AnOverflowingStrip_When_ScrolledToItsRightEnd_Then_TheStripIsMarkedAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);
        setStripMetrics(strip(), {scrollLeft: 600, clientWidth: 300, scrollWidth: 900});
        fireEvent.scroll(strip());

        expect(strip()).toHaveAttribute("data-at-end", "true");
    });

    it("Given_AStripAtItsRightEnd_When_Rendered_Then_TheMaskIsTurnedOffAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);

        expect(strip()).toHaveClass("data-[at-end=true]:[mask-image:none]");
    });

    it("Given_AStripScrolledToItsEnd_When_ScrolledBack_Then_TheStripIsNotMarkedAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);
        setStripMetrics(strip(), {scrollLeft: 600, clientWidth: 300, scrollWidth: 900});
        fireEvent.scroll(strip());
        setStripMetrics(strip(), {scrollLeft: 200, clientWidth: 300, scrollWidth: 900});
        fireEvent.scroll(strip());

        expect(strip()).toHaveAttribute("data-at-end", "false");
    });

    it("Given_AStripThatDoesNotOverflow_When_TheWindowIsResized_Then_TheStripIsMarkedAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);
        setStripMetrics(strip(), {scrollLeft: 0, clientWidth: 1200, scrollWidth: 1200});
        fireEvent(window, new Event("resize"));

        expect(strip()).toHaveAttribute("data-at-end", "true");
    });

    it("Given_ResizeObserverSupport_When_TheStripIsResizedToItsEnd_Then_TheStripIsMarkedAtEnd", () => {
        let callback: () => void = () => undefined;
        const disconnect = jest.fn();
        (globalThis as {ResizeObserver?: unknown}).ResizeObserver = class {
            constructor(cb: () => void) {
                callback = cb;
            }
            observe() {}
            disconnect = disconnect;
        };
        const {unmount} = render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);
        setStripMetrics(strip(), {scrollLeft: 600, clientWidth: 300, scrollWidth: 900});
        act(() => callback());
        const atEnd = strip().getAttribute("data-at-end");
        unmount();
        delete (globalThis as {ResizeObserver?: unknown}).ResizeObserver;

        expect([atEnd, disconnect.mock.calls.length]).toEqual(["true", 1]);
    });

    it("Given_TheStrip_When_Unmounted_Then_ItsScrollListenerIsRemoved", () => {
        const {unmount} = render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="a" openExperience={jest.fn()}/>);
        const remove = jest.spyOn(strip(), "removeEventListener");
        unmount();

        expect(remove).toHaveBeenCalledWith("scroll", expect.any(Function));
    });
    it("Given_TheLastRoleIsActive_When_Rendered_Then_TheStripIsMarkedAtEndBeforeScrollingFinishes", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="c" openExperience={jest.fn()}/>);

        expect(strip()).toHaveAttribute("data-at-end", "true");
    });

    it("Given_ARoleBeforeTheLastIsActive_When_TheStripIsNotScrolledToItsEnd_Then_TheStripIsNotMarkedAtEnd", () => {
        render(<TabSelectorButtons jobExperience={jobs} companyInBodyId="b" openExperience={jest.fn()}/>);
        setStripMetrics(strip(), {scrollLeft: 100, clientWidth: 300, scrollWidth: 900});
        fireEvent.scroll(strip());

        expect(strip()).toHaveAttribute("data-at-end", "false");
    });
});

describe("Experience duration wrapping", () => {
    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorAndDurationStayOnOneLine", () => {
        render(<Experience jobExperience={jobs} now={new Date(2026, 11, 27)}/>);

        expect(screen.getByTestId("role-duration")).toHaveClass("whitespace-nowrap");
    });

    it("Given_ARoleWithADuration_When_Rendered_Then_TheSeparatorIsInsideTheNoWrapDuration", () => {
        render(<Experience jobExperience={jobs} now={new Date(2026, 11, 27)}/>);

        expect(screen.getByTestId("role-duration")).toHaveTextContent(/^· 2 yrs$/);
    });

    it("Given_ARoleWithoutADuration_When_Rendered_Then_NoDurationPieceIsRendered", () => {
        render(<Experience jobExperience={[job({Tenure: "February - August 2021"})]}/>);

        expect(screen.queryByTestId("role-duration")).not.toBeInTheDocument();
    });

    it("Given_ADurationWithoutATenure_When_Rendered_Then_TheDurationIsShownWithoutASeparator", () => {
        render(<TabSelectorBodyHeader displayedCompany={job({Tenure: ""})} duration="3 yrs"/>);

        expect(screen.getByTestId("role-duration")).toHaveTextContent(/^3 yrs$/);
    });
});
