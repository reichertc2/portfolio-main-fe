const MONTHS: Record<string, number> = {
    january: 0, jan: 0,
    february: 1, feb: 1,
    march: 2, mar: 2,
    april: 3, apr: 3,
    may: 4,
    june: 5, jun: 5,
    july: 6, jul: 6,
    august: 7, aug: 7,
    september: 8, sep: 8, sept: 8,
    october: 9, oct: 9,
    november: 10, nov: 10,
    december: 11, dec: 11,
};

/** A clean closed range: "Month YYYY - Month YYYY" with spaces on both sides of the dash. */
const CLOSED_RANGE = /^([A-Za-z]+)\s+(\d{4})\s+-\s+([A-Za-z]+)\s+(\d{4})$/;

/** An open range ending in "Present": "Month YYYY - Present". */
const OPEN_RANGE = /^([A-Za-z]+)\s+(\d{4})\s+-\s+present$/i;

interface IMonthPoint {
    year: number;
    month: number;
}

const toMonthPoint = (monthName: string, year: string): IMonthPoint | null => {
    const month = MONTHS[monthName.toLowerCase()];
    if (month === undefined) {
        return null;
    }
    return {year: Number(year), month};
};

const monthsBetweenInclusive = (start: IMonthPoint, end: IMonthPoint): number =>
    (end.year - start.year) * 12 + (end.month - start.month) + 1;

/** Formats a month count as "6 mos", "1 yr", "2 yrs", or "1 yr 4 mos". */
export const formatMonthCount = (totalMonths: number): string | null => {
    if (!Number.isInteger(totalMonths) || totalMonths <= 0) {
        return null;
    }
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const parts: string[] = [];
    if (years > 0) {
        parts.push(years + (years === 1 ? " yr" : " yrs"));
    }
    if (months > 0) {
        parts.push(months + (months === 1 ? " mo" : " mos"));
    }
    return parts.join(" ");
};

/**
 * Calculates a tenure's duration from a clean closed range ("March 2019 - June 2021").
 * Both the start and end months count. Returns null for open ranges ("Present") and for
 * inconsistent strings such as "February - August 2018" or "July 2018- February 2019".
 */
export const calculateClosedRangeDuration = (tenure: string): string | null => {
    const match = CLOSED_RANGE.exec(tenure.trim());
    if (!match) {
        return null;
    }
    const start = toMonthPoint(match[1], match[2]);
    const end = toMonthPoint(match[3], match[4]);
    if (!start || !end) {
        return null;
    }
    return formatMonthCount(monthsBetweenInclusive(start, end));
};

/**
 * Calculates the duration of an open range ("March 2020 - Present") against an injected
 * clock, counting the current month. Returns null for anything that is not an open range.
 */
export const calculateOpenRangeDuration = (tenure: string, now: Date): string | null => {
    const match = OPEN_RANGE.exec(tenure.trim());
    if (!match || Number.isNaN(now.getTime())) {
        return null;
    }
    const start = toMonthPoint(match[1], match[2]);
    if (!start) {
        return null;
    }
    return formatMonthCount(monthsBetweenInclusive(start, {year: now.getFullYear(), month: now.getMonth()}));
};

/**
 * Resolves the duration shown for a role: an explicit `duration` override wins, otherwise a
 * clean closed range is calculated, otherwise an open "Present" range is calculated against
 * the injected clock. Returns null when nothing can be determined (the duration is omitted).
 *
 * Call this on the server for the first render and pass the result down, so statically built
 * HTML and the client render use the same value (no hydration mismatch on "Present" roles).
 * The client then recalculates with the current date after mount.
 */
export const resolveJobDuration = (
    job: {Tenure: string; duration?: string},
    now: Date = new Date(),
): string | null => {
    const override = job.duration?.trim();
    if (override) {
        return override;
    }
    const tenure = job.Tenure ?? "";
    return calculateClosedRangeDuration(tenure) ?? calculateOpenRangeDuration(tenure, now);
};

/** Resolves each role's duration, keyed by job id. */
export const resolveDurations = (
    jobs: {id: string; Tenure: string; duration?: string}[],
    now: Date,
): Record<string, string | null> =>
    Object.fromEntries(jobs.map((job) => [job.id, resolveJobDuration(job, now)]));

/** Returns up to two uppercase initials for a company monogram ("Example Systems" -> "ES", "Code Camp" -> "CC"). */
export const getCompanyInitials = (companyName: string): string => {
    const words = companyName
        .trim()
        .split(/[\s&/,.-]+/)
        .filter(Boolean)
        .flatMap((word) => word.split(/(?<=[a-z])(?=[A-Z])/));
    if (words.length === 0) {
        return "?";
    }
    if (words.length === 1) {
        return words[0].slice(0, 2).toUpperCase();
    }
    return (words[0][0] + words[1][0]).toUpperCase();
};
