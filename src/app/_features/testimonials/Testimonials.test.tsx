import React from "react";
import {render, screen} from "@testing-library/react";
import Testimonials from "./Testimonials";
import type {ITestimonial} from "@/app/_models/user";

const sampleTestimonials: ITestimonial[] = [
    {
        quote: "Delivered a complex migration ahead of schedule with zero regressions.",
        author: "Jamie Rivers",
        role: "Engineering Manager",
        company: "Sample Logistics",
    },
    {
        quote: "Sharp architectural instincts and thorough code reviews.",
        author: "Morgan Reed",
        role: "Principal Architect",
    },
    {
        quote: "Clear, dependable partner across product and engineering.",
        author: "Casey Quinn",
        role: "Product Director",
        company: "Sample Commerce",
    },
];

describe("Testimonials", () => {
    it("Given_PopulatedTestimonials_When_Rendered_Then_DisplaysSectionHeading", () => {
        render(<Testimonials testimonials={sampleTestimonials} enabled={true}/>);

        expect(screen.getByRole("heading", {level: 2, name: "Testimonials"})).toBeInTheDocument();
    });

    it("Given_PopulatedTestimonials_When_Rendered_Then_RendersSemanticFigureForEachItem", () => {
        render(<Testimonials testimonials={sampleTestimonials} enabled={true}/>);

        expect(screen.getAllByRole("figure")).toHaveLength(3);
    });

    it("Given_PopulatedTestimonials_When_Rendered_Then_RendersBlockquoteInsideFigure", () => {
        const {container} = render(<Testimonials testimonials={[sampleTestimonials[0]]} enabled={true}/>);

        expect(container.querySelector("figure blockquote")).toHaveTextContent(sampleTestimonials[0].quote);
    });

    it("Given_PopulatedTestimonials_When_Rendered_Then_RendersFigcaptionWithAuthor", () => {
        const {container} = render(<Testimonials testimonials={[sampleTestimonials[0]]} enabled={true}/>);

        expect(container.querySelector("figure figcaption")).toHaveTextContent("Jamie Rivers");
    });

    it("Given_AuthorWithCompany_When_Rendered_Then_DisplaysRoleMiddleDotCompany", () => {
        render(<Testimonials testimonials={[sampleTestimonials[0]]} enabled={true}/>);

        expect(screen.getByText("Engineering Manager · Sample Logistics")).toBeInTheDocument();
    });

    it("Given_AuthorWithoutCompany_When_Rendered_Then_DisplaysRoleOnlyWithoutSeparator", () => {
        render(<Testimonials testimonials={[sampleTestimonials[1]]} enabled={true}/>);

        expect(screen.getByText("Principal Architect")).toBeInTheDocument();
    });

    it("Given_AuthorWithoutAvatar_When_Rendered_Then_DisplaysInitialsMonogramFallback", () => {
        render(<Testimonials testimonials={[sampleTestimonials[0]]} enabled={true}/>);

        expect(screen.getByText("JR")).toBeInTheDocument();
    });

    it("Given_AuthorWithAvatar_When_Rendered_Then_DisplaysAvatarImage", () => {
        const withAvatar: ITestimonial = {
            ...sampleTestimonials[0],
            avatar: "/avatar-jordan.png",
        };
        render(<Testimonials testimonials={[withAvatar]} enabled={true}/>);

        expect(screen.getByRole("img", {name: "Jamie Rivers"})).toBeInTheDocument();
    });

    it("Given_OneTestimonial_When_Rendered_Then_AppliesSingleColumnMaxWidthGrid", () => {
        const {container} = render(<Testimonials testimonials={[sampleTestimonials[0]]} enabled={true}/>);

        expect(container.querySelector("#Testimonials > div")).toHaveClass("grid-cols-1", "max-w-2xl");
    });

    it("Given_TwoTestimonials_When_Rendered_Then_AppliesTwoColumnMdGrid", () => {
        const {container} = render(
            <Testimonials testimonials={sampleTestimonials.slice(0, 2)} enabled={true}/>,
        );

        expect(container.querySelector("#Testimonials > div")).toHaveClass("grid-cols-1", "md:grid-cols-2");
    });

    it("Given_ThreeTestimonials_When_Rendered_Then_AppliesThreeColumnLgGridWithoutMdOrphan", () => {
        const {container} = render(<Testimonials testimonials={sampleTestimonials} enabled={true}/>);

        expect(container.querySelector("#Testimonials > div")).toHaveClass("grid-cols-1", "lg:grid-cols-3");
    });

    it("Given_FourTestimonials_When_Rendered_Then_AppliesTwoByTwoMdGrid", () => {
        const fourItems = [...sampleTestimonials, {...sampleTestimonials[0], author: "Alex Rivera"}];
        const {container} = render(<Testimonials testimonials={fourItems} enabled={true}/>);

        expect(container.querySelector("#Testimonials > div")).toHaveClass("grid-cols-1", "md:grid-cols-2");
    });

    it("Given_EmptyTestimonialsArray_When_Rendered_Then_RendersNothing", () => {
        const {container} = render(<Testimonials testimonials={[]} enabled={true}/>);

        expect(container.firstChild).toBeNull();
    });

    it("Given_UndefinedTestimonials_When_Rendered_Then_RendersNothing", () => {
        const {container} = render(<Testimonials testimonials={undefined} enabled={true}/>);

        expect(container.firstChild).toBeNull();
    });

    it("Given_DisabledTestimonials_When_Rendered_Then_RendersNothing", () => {
        const {container} = render(<Testimonials testimonials={sampleTestimonials} enabled={false}/>);

        expect(container.firstChild).toBeNull();
    });
});
