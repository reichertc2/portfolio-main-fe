import type { StaticImageData } from "next/image";

export type SectionId = "about" | "experience" | "projects" | "articles" | "contact" | "styleGuide";

export type SectionFlags = Record<SectionId, boolean>;

export interface ISiteNavItem {
    label: string;
    path: string;
    section: SectionId;
}

export interface ISiteLogo {
    /** A static import or a path under public/. */
    image: StaticImageData | string;
    alt: string;
}

export interface ISiteInfo {
    name: string;
    url: string;
    /** BCP 47 language tag for <html lang="..."> (defaults to "en"). */
    lang?: string;
    logo: ISiteLogo;
}

export interface IResumeConfig {
    path: string;
    downloadName: string;
}

export interface IAvailabilityCopy {
    openFullTime: string;
    openContract: string;
    closed: string;
}

export interface IContactFormValidationCopy {
    nameRequired: string;
    nameTooShort: string;
    emailRequired: string;
    emailInvalid: string;
    messageRequired: string;
    messageTooShort: string;
}

export interface IContactFormLabelsCopy {
    formAriaLabel: string;
    instructions: string;
    name: string;
    email: string;
    message: string;
    submit: string;
    submitting: string;
}

export interface INotFoundCopy {
    heading: string;
    message: string;
    backToHome: string;
}

export interface IErrorPageCopy {
    heading: string;
    message: string;
    tryAgain: string;
    backToHome: string;
}

export interface ISiteCopy {
    skipToMainContent: string;
    testimonialsHeading: string;
    downloadResume: string;
    viewProjects: string;
    letsTalk: string;
    contactButton: string;
    contactFormNotConfigured: string;
    contactFormSuccess: string;
    contactFormFailure: string;
    contactFormValidation: IContactFormValidationCopy;
    contactFormLabels: IContactFormLabelsCopy;
    languages: string;
    tools: string;
    /** Subtitle under the About page heading. */
    aboutSubtitle: string;
    /** Heading above the grouped skill lists on the About page. */
    skillsHeading: string;
    frameworks: string;
    cloudDevOps: string;
    /** Heading above the optional About focus cards. */
    focusHeading: string;
    /** Optional one-line summary under the Experience page heading. Omitted when unset or blank. */
    experienceSummary?: string;
    /** Label of the Experience panel button that shows the previous (newer) role. */
    previousRole: string;
    /** Label of the Experience panel button that shows the next (older) role. */
    nextRole: string;
    /** Uppercase eyebrow above the optional Experience impact callout. */
    impact: string;
    availability: IAvailabilityCopy;
    notFound: INotFoundCopy;
    errorPage: IErrorPageCopy;
}

export interface ITestimonialsConfig {
    enabled: boolean;
}

export interface IContactFormConfig {
    endpoint: string;
}

export interface ISeoConfig {
    title: string;
    description: string;
    ogImage: string;
}

export type AnalyticsProvider = "" | "plausible" | "umami" | "ga4";

export interface IAnalyticsConfig {
    /** "" turns analytics off (the default). */
    provider: AnalyticsProvider;
    /** GA4 measurement ID, Plausible domain, or Umami website ID. */
    id: string;
    /** Optional https:// script URL for self-hosted Plausible or Umami. */
    scriptUrl?: string;
}

export interface ISiteConfig {
    site: ISiteInfo;
    resume: IResumeConfig;
    navigation: ISiteNavItem[];
    sections: SectionFlags;
    testimonials: ITestimonialsConfig;
    copy: ISiteCopy;
    contactForm: IContactFormConfig;
    seo: ISeoConfig;
    analytics: IAnalyticsConfig;
}
