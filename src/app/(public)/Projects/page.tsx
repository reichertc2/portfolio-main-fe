import {user} from "@/content";
import MainContainer from "@/app/_components/common/MainContainer";
import ProjectWorks from "@/app/_features/profile/ProjectWorks";
import React from "react";
import {requireSection} from "@/app/_utilities/siteSections";
import {buildPageMetadata, pageSeo} from "@/app/_utilities/metadata";
import PageNextLink from "@/app/_components/common/links/PageNextLink";

export const metadata = buildPageMetadata(pageSeo.projects);

const ProjectsPage: React.FC = () => {
    requireSection("projects");

    return (
        <MainContainer>
            <ProjectWorks userData={user}>
                <PageNextLink section="contact" label="Next: Contact"/>
            </ProjectWorks>
        </MainContainer>
    );
};

export default ProjectsPage;
