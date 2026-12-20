import type { Request } from "express";

export interface AuthenticatedMonitor {
    id: string;
    email: string;
    name: string;
}

export interface AuthenticatedRequest extends Request {
    monitor: AuthenticatedMonitor;
}