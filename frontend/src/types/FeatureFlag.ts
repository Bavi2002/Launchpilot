import type { Project } from "./Project";

export interface FeatureFlag {
    id: number;
    key: string;
    name: string;
    enabled: boolean;
    rolloutPercentage: number;
    environment: "DEVELOPMENT" | "STAGING" | "PRODUCTION";
    project?: Project | null;
}
