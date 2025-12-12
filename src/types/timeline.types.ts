// Timeline/Gantt Chart Types

export type TimelineItemType = 'epic' | 'task';

export type SprintStatus = 'active' | 'planned' | 'completed' | 'cancelled' | 'paused';

export interface TimelineItem {
    id: string;                    // Format: "epic-{id}" or "task-{id}"
    text: string;                  // Title
    startDate: string;             // ISO date string (YYYY-MM-DD)
    endDate: string;               // ISO date string (YYYY-MM-DD)
    parent: string | null;         // Parent ID (null for Epic)
    progress: number;              // 0.0 - 1.0 (0% - 100%)
    type: TimelineItemType;        // "epic" or "task"
    sprintId?: number;             // Sprint ID (only for tasks)
}

export interface Sprint {
    id: number;
    name: string;
    startDate: string;             // ISO date string (YYYY-MM-DD)
    endDate: string;               // ISO date string (YYYY-MM-DD)
    status: SprintStatus;
}

export interface TimelineResponse {
    items: TimelineItem[];
    sprints: Sprint[];
}

export interface TimelineUpdateRequest {
    startDate?: string | null;
    dueDate?: string | null;
}

export interface TaskCompleteRequest {
    completed: boolean;
}

// View scale types
export type TimelineScale = 'day' | 'week' | 'month' | 'quarter';
// Gantt bar positioning
export interface GanttBarPosition {
    x: number;              // Left position in pixels
    width: number;          // Bar width in pixels
    row: number;            // Row index
}

// Date range for visible timeline
export interface DateRange {
    start: Date;
    end: Date;
}
