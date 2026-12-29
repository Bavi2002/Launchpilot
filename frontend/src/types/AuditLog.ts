export interface AuditLog {
    id: number;
    action: string;
    flagKey: string;
    details: string;
    createdAt: string;
}