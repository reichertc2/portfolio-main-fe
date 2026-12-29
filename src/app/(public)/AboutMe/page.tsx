import AboutMe from "@/app/_features/profile/AboutMe";
import {user} from "@/content";
import MainContainer from "@/app/_components/common/MainContainer";
import React from "react";
import {requireSection} from "@/app/_utilities/siteSections";
import {buildPageMetadata, pageSeo} from "@/app/_utilities/metadata";
import PageNextLink from "@/app/_components/common/links/PageNextLink";

export const metadata = buildPageMetadata(pageSeo.about);

const AboutMePage: React.FC = () => {
    requireSection("about");

    return (
        <MainContainer>
            <AboutMe aboutMe={user.aboutMe}>
                <PageNextLink section="experience" label="Next: Experience"/>
            </AboutMe>
        </MainContainer>
    );
};

export default AboutMePage;
