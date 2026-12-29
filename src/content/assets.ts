/**
 * Persona asset paths, relative to `public/`. Put persona images, the logo and the resume in
 * `public/persona/` and point these paths (and `siteConfig.site.logo` / `siteConfig.resume.path`) at them.
 * Paths are plain strings so the content can be read by tools that cannot load image files.
 */
export const personaAssets = {
    profile: "/persona/profile.jpeg",
    fintech: "/persona/consapp.jpg",
    stickFigure: "/persona/stick2.png",
    speedTyping: "/persona/speed.png",
    books: "/persona/books.png",
    githubPullRequest: "/persona/github-pullRequest.png",
    githubSprintBoard: "/persona/github-sprintBoard.png",
    workflowAiAgent: "/persona/workflow-ai-agent.jpg",
    pipelineAiAgent: "/persona/pipeline-ai-agent.jpg",
} as const;
