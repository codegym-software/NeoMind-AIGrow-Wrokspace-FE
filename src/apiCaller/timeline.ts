import ApiCaller from './caller/apiCaller';

// Timeline Item Interface - matching backend DTO
export interface TimelineItem {
  id: string;              // "epic-1" or "sprint-1"
  name: string;            // Display name
  start: string;           // ISO date string (accepts both 'start' and 'start_date' from backend)
  end: string;             // ISO date string (accepts both 'end' and 'end_date' from backend)
  start_date?: string;     // Alternative field name from backend
  end_date?: string;       // Alternative field name from backend
  type: 'epic' | 'sprint'; // Item type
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
 * Timeline API Caller
 * Fetches timeline data for Gantt chart visualization
 */
export const timelineAPI = {
  /**
   * Get all timeline items (Epics + Sprints)
   * GET /api/projects/{projectId}/timeline
   */
  getAll: async (projectId: string): Promise<TimelineItem[]> => {
    const response = await new ApiCaller()
      .setUrl(`/projects/${projectId}/timeline`)
      .get() as any;
    
    console.log('🔍 Full API Response:', response);
    
    // Handle nested response format: response.data.data.items
    const responseData = response.data?.data || response.data;
    console.log('📦 Response data:', responseData);
    
    // Get items array from nested structure
    const items = responseData?.items || responseData || [];
    console.log('📋 Items array:', items);
    
    // Filter only epics and sprints (exclude tasks)
    const timelineItems = (Array.isArray(items) ? items : [])
      .filter((item: any) => item.type === 'epic' || item.type === 'sprint')
      .map(normalizeTimelineItem);
    
    console.log('✅ Normalized timeline items:', timelineItems);
    
    return timelineItems;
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
