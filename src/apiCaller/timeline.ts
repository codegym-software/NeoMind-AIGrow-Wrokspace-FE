import ApiCaller from './caller/apiCaller';

// Timeline Item Interface - matching backend DTO
export interface TimelineItem {
  id: string;              // "epic-1", "sprint-1", or "task-1"
  name: string;            // Display name
  start?: string;          // ISO date string (accepts both 'start' and 'start_date' from backend) - optional for epics without tasks
  end?: string;            // ISO date string (accepts both 'end' and 'end_date' from backend) - optional for epics without tasks
  start_date?: string;     // Alternative field name from backend
  end_date?: string;       // Alternative field name from backend
  type: 'epic' | 'sprint' | 'task'; // Item type
  parent?: string | null;  // Parent ID for tasks (epic-X)
  progress: number;        // Progress percentage (0-100)
  status: string;          // planned, active, completed, cancelled, paused
  color: string;           // Hex color code
  description?: string;    // Optional description
  taskCount: number;       // Total tasks
  completedTasks: number;  // Completed tasks
  task_count?: number;     // Alternative field name from backend
  completed_tasks?: number; // Alternative field name from backend
  
  // Epic specific
  epicId?: number;
  epic_id?: number;        // Alternative field name from backend
  
  // Sprint specific
  sprintId?: number;
  sprint_id?: number;      // Alternative field name from backend
  isBacklog?: boolean;
  is_backlog?: boolean;    // Alternative field name from backend
}

/**
 * Normalize timeline item to ensure consistent field names
 */
const normalizeTimelineItem = (item: any): TimelineItem => ({
  ...item,
  name: item.text || item.name || 'Unnamed', // Backend uses 'text'
  start: item.startDate || item.startdate || item.start || item.start_date, // Backend uses 'startDate'
  end: item.endDate || item.enddate || item.end || item.end_date, // Backend uses 'endDate'
  taskCount: item.taskCount || item.task_count || 0,
  completedTasks: item.completedTasks || item.completed_tasks || 0,
  epicId: item.epicId || item.epic_id,
  sprintId: item.sprintId || item.sprint_id,
  isBacklog: item.isBacklog || item.is_backlog,
  progress: item.progress ?? 0,
  status: item.status || 'active',
  color: item.color || '#3b82f6',
});

/**
 * Update Epic timeline (startDate and endDate)
 */
export const updateEpicTimeline = async (
  projectId: string,
  epicId: string,
  startDate: string,
  endDate: string
): Promise<TimelineItem> => {
  // Extract numeric ID from "epic-123" format
  const numericId = parseInt(epicId.replace('epic-', ''), 10);
  
  const response = await new ApiCaller()
    .setUrl(`/projects/${projectId}/timeline/epics/${numericId}`)
    .patch({ data: { startDate, dueDate: endDate } });
  
  return normalizeTimelineItem(response.data);
};

/**
 * Timeline Response Interface (NEW: v2.0 with separate sprints)
 */
export interface TimelineResponse {
  items: TimelineItem[];   // Epics + Tasks
  sprints: TimelineItem[]; // Sprints (separate array)
}

/**
 * Timeline API Caller
 * Fetches timeline data for Gantt chart visualization
 */
export const timelineAPI = {
  /**
   * Get all timeline items with sprints (NEW: v2.0)
   * GET /api/projects/{projectId}/timeline
   * Returns: { items: [...], sprints: [...] }
   */
  getAll: async (projectId: string): Promise<TimelineResponse> => {
    const response = await new ApiCaller()
      .setUrl(`/projects/${projectId}/timeline`)
      .get() as any;
    
    console.log('🔍 Full API Response:', response);
    
    // Handle nested response format: response.data.data
    const responseData = response.data?.data || response.data;
    console.log('📦 Response data:', responseData);
    
    // Get items and sprints arrays from response
    const items = responseData?.items || [];
    const sprints = responseData?.sprints || [];
    
    console.log('📋 Items array:', items);
    console.log('🏃 Sprints array:', sprints);
    
    // Normalize items (epics + tasks)
    const normalizedItems = (Array.isArray(items) ? items : [])
      .map(normalizeTimelineItem);
    
    // Normalize sprints
    const normalizedSprints = (Array.isArray(sprints) ? sprints : [])
      .map((sprint: any) => ({
        id: `sprint-${sprint.id}`,
        name: sprint.name,
        start: sprint.startDate,
        end: sprint.endDate,
        type: 'sprint' as const,
        status: sprint.status || 'planned',
        progress: 0,
        color: '#2196F3',
        taskCount: 0,
        completedTasks: 0
      }));
    
    console.log('✅ Normalized items:', normalizedItems);
    console.log('✅ Normalized sprints:', normalizedSprints);
    
    return {
      items: normalizedItems,
      sprints: normalizedSprints
    };
  },

  /**
   * Get only Epic timeline items
   * GET /api/projects/{projectId}/timeline/epics
   */
  getEpics: async (projectId: string): Promise<TimelineItem[]> => {
    const response = await new ApiCaller()
      .setUrl(`/projects/${projectId}/timeline/epics`)
      .get() as any;
    
    const data = response.data?.data || response.data;
    const items = Array.isArray(data) ? data : [];
    
    return items.map(normalizeTimelineItem);
  },

  /**
   * Get only Sprint timeline items
   * GET /api/projects/{projectId}/timeline/sprints
   */
  getSprints: async (projectId: string): Promise<TimelineItem[]> => {
    const response = await new ApiCaller()
      .setUrl(`/projects/${projectId}/timeline/sprints`)
      .get() as any;
    
    const data = response.data?.data || response.data;
    const items = Array.isArray(data) ? data : [];
    
    return items.map(normalizeTimelineItem);
  }
};

export default timelineAPI;
