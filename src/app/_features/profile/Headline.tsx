import React from "react";
import {IProfile, IProjectInfo} from "@/app/_models/user";
import ContentContainer from "@/app/_components/common/ContentContainer";
import PersonaContainer from "@/app/_features/profile/Headline/Standard/PersonaContainer";
import AvailabilityStatusContainer from "@/app/_features/profile/Headline/Standard/AvailabilityStatusContainer";
import ActionButtonContainer from "@/app/_features/profile/Headline/Standard/ActionButtonContainer";
import FeaturedProject from "@/app/_features/profile/FeaturedProject/FeaturedProject";
import HeroAsidePanel from "@/app/_features/profile/Headline/Standard/HeroAsidePanel";
import {resolveHeroAside, type HeroAside} from "@/app/_features/profile/Headline/heroAside";
import {heroAside} from "@/content";
import {isSectionEnabled} from "@/app/_utilities/siteSections";

interface IHeadlineProps {
    headLine: IProfile;
    featuredProject: IProjectInfo[];
    /** Optional right-half content. Defaults to the configured `heroAside` (unset by default). */
    aside?: HeroAside;
}

export const Headline: React.FC<IHeadlineProps> = ({headLine, featuredProject, aside = heroAside}) => {
    const visibleAside = resolveHeroAside(aside);

    const intro = (
        <>
            <PersonaContainer persona={headLine}/>
            <AvailabilityStatusContainer availability={headLine.workStatus}/>
            <ActionButtonContainer/>
        </>
    );

    return (
        <ContentContainer id={"Headline"}>
            <div className="w-full">
                {visibleAside ? (
                    <div className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
                        <div className="lg:col-span-7">{intro}</div>
                        <div className="mt-8 lg:mt-0 lg:col-span-5">
                            <HeroAsidePanel aside={visibleAside}/>
                        </div>
                    </div>
                ) : (
                    intro
                )}
                {isSectionEnabled("projects") && (
                    <FeaturedProject projectWorks={featuredProject}/>
                )}
            </div>
        </ContentContainer>
    );
};

export default Headline;
