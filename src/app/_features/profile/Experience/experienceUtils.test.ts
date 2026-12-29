import {
    calculateClosedRangeDuration,
    calculateOpenRangeDuration,
    formatMonthCount,
    getCompanyInitials,
    resolveJobDuration,
} from "./experienceUtils";

const NOW = new Date(2026, 11, 27);

describe("formatMonthCount", () => {
    it("Given_SixMonths_When_Formatted_Then_ReturnsMonthsOnly", () => {
        expect(formatMonthCount(6)).toBe("6 mos");
    });

    it("Given_OneMonth_When_Formatted_Then_UsesTheSingularMonthLabel", () => {
        expect(formatMonthCount(1)).toBe("1 mo");
    });

    it("Given_TwentyFourMonths_When_Formatted_Then_ReturnsYearsOnly", () => {
        expect(formatMonthCount(24)).toBe("2 yrs");
    });

    it("Given_TwelveMonths_When_Formatted_Then_UsesTheSingularYearLabel", () => {
        expect(formatMonthCount(12)).toBe("1 yr");
    });

    it("Given_SixteenMonths_When_Formatted_Then_ReturnsYearsAndMonths", () => {
        expect(formatMonthCount(16)).toBe("1 yr 4 mos");
    });

    it("Given_ThirteenMonths_When_Formatted_Then_UsesTheSingularMonthLabel", () => {
        expect(formatMonthCount(13)).toBe("1 yr 1 mo");
    });

    it("Given_ZeroMonths_When_Formatted_Then_ReturnsNull", () => {
        expect(formatMonthCount(0)).toBeNull();
    });

    it("Given_NotANumber_When_Formatted_Then_ReturnsNull", () => {
        expect(formatMonthCount(Number.NaN)).toBeNull();
    });
});

describe("calculateClosedRangeDuration", () => {
    it("Given_AClosedRangeOfSixMonths_When_Calculated_Then_ReturnsSixMonths", () => {
        expect(calculateClosedRangeDuration("February 2020 - July 2020")).toBe("6 mos");
    });

    it("Given_AClosedRangeOfTwoYears_When_Calculated_Then_ReturnsTwoYears", () => {
        expect(calculateClosedRangeDuration("January 2020 - December 2021")).toBe("2 yrs");
    });

    it("Given_AClosedRangeOfSixteenMonths_When_Calculated_Then_ReturnsOneYearFourMonths", () => {
        expect(calculateClosedRangeDuration("August 2021 - November 2022")).toBe("1 yr 4 mos");
    });

    it("Given_AbbreviatedMonthNames_When_Calculated_Then_ReturnsTheDuration", () => {
        expect(calculateClosedRangeDuration("Aug 2022 - Nov 2024")).toBe("2 yrs 4 mos");
    });

    it("Given_ARangeMissingTheStartYear_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("February - August 2021")).toBeNull();
    });

    it("Given_ARangeWithInconsistentDashSpacing_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("July 2018- February 2019")).toBeNull();
    });

    it("Given_AnOpenPresentRange_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("December 2023 - Present")).toBeNull();
    });

    it("Given_AnUnknownMonthName_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("Smarch 2020 - June 2021")).toBeNull();
    });

    it("Given_AnUnknownEndMonthName_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("March 2020 - Smarch 2021")).toBeNull();
    });

    it("Given_AnEndBeforeTheStart_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("June 2021 - March 2020")).toBeNull();
    });

    it("Given_YearOnlyRange_When_Calculated_Then_ReturnsNull", () => {
        expect(calculateClosedRangeDuration("2021 - 2023")).toBeNull();
    });
});

describe("calculateOpenRangeDuration", () => {
    it("Given_APresentRangeAndAnInjectedClock_When_Calculated_Then_CountsThroughTheCurrentMonth", () => {
        expect(calculateOpenRangeDuration("July 2026 - Present", NOW)).toBe("6 mos");
    });

    it("Given_APresentRangeSpanningYears_When_Calculated_Then_ReturnsYearsAndMonths", () => {
        expect(calculateOpenRangeDuration("December 2023 - Present", NOW)).toBe("3 yrs 1 mo");
    });

    it("Given_AClosedRange_When_CalculatedAsOpen_Then_ReturnsNull", () => {
        expect(calculateOpenRangeDuration("August 2021 - November 2023", NOW)).toBeNull();
    });

    it("Given_AnUnknownStartMonth_When_CalculatedAsOpen_Then_ReturnsNull", () => {
        expect(calculateOpenRangeDuration("Smarch 2024 - Present", NOW)).toBeNull();
    });

    it("Given_AnInvalidClock_When_CalculatedAsOpen_Then_ReturnsNull", () => {
        expect(calculateOpenRangeDuration("December 2023 - Present", new Date(Number.NaN))).toBeNull();
    });

    it("Given_APresentStartAfterTheClock_When_CalculatedAsOpen_Then_ReturnsNull", () => {
        expect(calculateOpenRangeDuration("March 2027 - Present", NOW)).toBeNull();
    });
});

describe("resolveJobDuration", () => {
    it("Given_AnExplicitDuration_When_Resolved_Then_TheOverrideWins", () => {
        expect(resolveJobDuration({Tenure: "August 2021 - November 2023", duration: " 2 yrs 3 mos "}, NOW)).toBe("2 yrs 3 mos");
    });

    it("Given_ABlankOverrideAndAClosedRange_When_Resolved_Then_TheClosedRangeIsCalculated", () => {
        expect(resolveJobDuration({Tenure: "August 2021 - November 2023", duration: "   "}, NOW)).toBe("2 yrs 4 mos");
    });

    it("Given_APresentRangeWithoutOverride_When_Resolved_Then_UsesTheInjectedClock", () => {
        expect(resolveJobDuration({Tenure: "December 2023 - Present"}, NOW)).toBe("3 yrs 1 mo");
    });

    it("Given_AnUnparseableTenure_When_Resolved_Then_ReturnsNull", () => {
        expect(resolveJobDuration({Tenure: "February - August 2021"}, NOW)).toBeNull();
    });

    it("Given_AMissingTenure_When_Resolved_Then_ReturnsNull", () => {
        expect(resolveJobDuration({Tenure: undefined as unknown as string}, NOW)).toBeNull();
    });

    it("Given_APresentRangeAndNoClock_When_Resolved_Then_UsesTheCurrentDate", () => {
        jest.useFakeTimers().setSystemTime(NOW);

        const result = resolveJobDuration({Tenure: "December 2023 - Present"});
        jest.useRealTimers();

        expect(result).toBe("3 yrs 1 mo");
    });
});

describe("getCompanyInitials", () => {
    it.each([
        ["Example Systems", "ES"],
        ["Sample Cloud", "SC"],
        ["Code Camp", "CC"],
        ["Delta Health", "DH"],
        ["Union & Sample Construction", "US"],
        ["   ", "?"],
    ])("Given_TheCompany_%s_When_InitialsAreDerived_Then_Returns_%s", (company, expected) => {
        expect(getCompanyInitials(company)).toBe(expected);
    });
});
