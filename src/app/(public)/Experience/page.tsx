import {user} from "@/content";
import MainContainer from "@/app/_components/common/MainContainer";
import Experience from "@/app/_features/profile/Experience";
import React from "react";
import {requireSection} from "@/app/_utilities/siteSections";
import {buildPageMetadata, pageSeo} from "@/app/_utilities/metadata";
import PageNextLink from "@/app/_components/common/links/PageNextLink";

export const metadata = buildPageMetadata(pageSeo.experience);

const ExperiencePage: React.FC = () => {
    requireSection("experience");

    return (
        <MainContainer>
            <Experience jobExperience={user.jobs}>
                <PageNextLink section="projects" label="Next: Projects"/>
            </Experience>
        </MainContainer>
    );
};

export default ExperiencePage;
