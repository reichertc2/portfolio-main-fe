import type {StaticImageData} from "next/image";

/** One compact label/value row in the optional "At a glance" hero card. */
export interface IHeroGlanceRow {
    label: string;
    value: string;
}

/** Optional "At a glance" card shown in the right half of the desktop hero. */
export interface IHeroGlanceCard {
    kind: "glance";
    /** Card heading. Defaults to "At a glance". */
    heading?: string;
    rows: IHeroGlanceRow[];
}

/** Optional portrait shown in the right half of the desktop hero. */
export interface IHeroPortrait {
    kind: "portrait";
    image: StaticImageData | string;
    alt: string;
}

export type HeroAside = IHeroGlanceCard | IHeroPortrait;

const hasText = (value: string | undefined): boolean => Boolean(value && value.trim());

/** Rows that have both a label and a value, trimmed. */
export const getGlanceRows = (rows: IHeroGlanceRow[] | undefined): IHeroGlanceRow[] =>
    (rows ?? [])
        .filter((row) => hasText(row.label) && hasText(row.value))
        .map((row) => ({label: row.label.trim(), value: row.value.trim()}));

/** The aside to render, or undefined when it is missing or has nothing to show. */
export const resolveHeroAside = (aside: HeroAside | undefined): HeroAside | undefined => {
    if (!aside) {
        return undefined;
    }
    if (aside.kind === "glance") {
        return getGlanceRows(aside.rows).length > 0 ? aside : undefined;
    }
    return aside.image && hasText(aside.alt) ? aside : undefined;
};
