// Portfolio site shared types (TypeScript) for project data used across pages.
export interface Project { id: string; title: string; style: string; liveUrl: string; codeUrl: string; stack: string[]; }
export const PROJECTS: Project[] = [
  { id: "orbit", title: "Orbit AI", style: "Premium Dark Glass", liveUrl: "https://tirthxoxo.github.io/orbit/", codeUrl: "https://github.com/tirthxoxo/orbit-ai", stack: ["HTML","CSS","JavaScript","TypeScript","Python","SQL","Kotlin"] },
  { id: "bhootu", title: "Bhootu Pet", style: "Playful Night", liveUrl: "https://tirthxoxo.github.io/bhootu/", codeUrl: "https://github.com/tirthxoxo/bhootu-pet", stack: ["HTML","CSS","JavaScript","TypeScript","Python","Kotlin"] },
  { id: "api", title: "API Explorer", style: "Minimalism", liveUrl: "https://tirthxoxo.github.io/api/", codeUrl: "https://github.com/tirthxoxo/api-explorer", stack: ["HTML","CSS","JavaScript","TypeScript","Python"] },
];
