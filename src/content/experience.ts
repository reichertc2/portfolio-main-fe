import type {IJobInfo} from "@/app/_models/user";

/** Work history, newest role first. */
export const jobs: IJobInfo[] = [
    {
        id: "exp-001",
        CompanyName: "Medical Solutions",
        Position: "Full Stack Software Developer",
        CompanyURL: "https://www.medicalsolutions.com/",
        Tenure: "December 2024 - Present",
        BulletPoints: [
            "Build and ship full-stack features in C#, TypeScript, and React on Azure, turning complex healthcare staffing and operational workflows into reliable, maintainable software.",
            "Collaborate with product and operations stakeholders to identify process friction, design solutions, and deliver production changes that reduce manual work.",
            "Contribute to system design, API development, database changes, and Azure DevOps pipelines while maintaining code quality and test coverage.",
            "Apply PMP-honed planning and communication skills to keep delivery predictable across cross-functional teams."
        ],
    },
    {
        id: "exp-0",
        CompanyName: "Unite Digital",
        Position: "Software Developer",
        CompanyURL: "https://unitedigital.com/",
        Tenure: "August 2022 - November 2024",
        BulletPoints: [
            "Module lead for Dealer Settings.",
            "Assisted in multi-tenant module development of Enrollment Center including frontend, backend, and SQL database setup.",
            "Member of team initiating development of second generation client facing Dashboard in NextJS.",
        ],
    },
    {
        id: "exp-1",
        CompanyName: "Divurgent",
        Position: "Software Engineer",
        CompanyURL: "https://www.divurgent.com",
        Tenure: "February - August 2022",
        BulletPoints: [
            "Developed SalesForce LWC for the integration of single-sign-on capability with PowerBI, Azure, and Salesforce for Community Portal.",
            "Attended and completed the Health Data Services and Azure API for FHIR Intermediate Level Classroom and Hack training.",
            "Increased testing coverage for proprietary applications in Django and Flask.",
        ],
    },
    {
        id: "exp-2",
        CompanyName: "CodeFellows",
        Position: "Full Stack Developer",
        CompanyURL: "https://www.codefellows.com",
        Tenure: "July 2021 - February 2022",
        BulletPoints: [
            "Developed full stack applications from MERN to Django and Next with Postgres. Introduced to TDD with Pytest.",
            "Pair and mob programmed full stack applications for projects.",
        ],
    },
    {
        id: "exp-3",
        CompanyName: "US FUSION & Specialty Construction",
        Position: "Project Manager",
        CompanyURL: "https://www.usfusion.com",
        Tenure: "May 2019 - July 2021",
        BulletPoints: [
            "Designed excel application to manage changes to scope, cost, and documentation. This application was applied to monitor a successful $2M HDD pipe installation project resulting in equipment, labor, and subcontractor costs 20% below estimated margins.",
            "Mentored and trained aspiring project leaders in project management processes, cost estimation, and blueprint reading.",
        ],
    },
    {
        id: "exp-4",
        CompanyName: "Texas Army National Guard",
        Position: "Company Commander / Pilot",
        CompanyURL: "https://www.nationalguard.com",
        Tenure: "December 2006 - December 2017",
        BulletPoints: [
            "Led 35 personnel for an aviation company of 8 Apache helicopters, mentored and monitored training on: tactical and office operations, flight instruction, and safety.",
        ],
    },
];
