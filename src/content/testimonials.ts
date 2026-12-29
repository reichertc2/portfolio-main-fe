import type {ITestimonial} from "@/app/_models/user";

/** Testimonials shown on the home page when testimonials.enabled is true in src/site.config.ts. */
export const testimonials: ITestimonial[] = [
    {
        quote:
            "He took a legacy reporting workflow that had stalled for two quarters, broke it into clean vertical slices, and shipped a reliable replacement ahead of our release window.",
        author: "Jordan Alvarez",
        role: "Engineering Manager",
        company: "Northstar Logistics",
    },
    {
        quote:
            "Rare combination of backend rigor and frontend polish. His architecture reviews caught subtle data-consistency edge cases before they ever reached production.",
        author: "Priya Nair",
        role: "Principal Architect",
        company: "Meridian Cloud Systems",
    },
    {
        quote:
            "Clear communicator who translates ambiguous product goals into well-tested software. Stakeholders always knew what was shipping next and why.",
        author: "Marcus Bennett",
        role: "Product Director",
        company: "Redline Commerce",
    },
];
