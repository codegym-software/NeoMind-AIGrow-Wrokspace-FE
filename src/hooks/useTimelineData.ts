import { useState, useEffect, useCallback } from 'react';
import { timelineAPI, TimelineItem, TimelineResponse } from '../apiCaller/timeline';
import { toast } from 'react-toastify';

interface UseTimelineDataReturn {
    items: TimelineItem[];
    epics: TimelineItem[]; // Epics with dates (for Gantt bars)
    allEpics: TimelineItem[]; // All epics (for list display)
    sprints: TimelineItem[]; // Sprints from separate array
    loading: boolean;
    error: string | null;
    refetch: () => Promise<void>;
}

export const useTimelineData = (projectId: string): UseTimelineDataReturn => {
    const [items, setItems] = useState<TimelineItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            
            const response: TimelineResponse = await timelineAPI.getAll(projectId);
            
            // Debug: Log raw API response
            console.log('🔍 Timeline API Response:', response);
            console.log('Items count:', response.items?.length);
            console.log('Sprints count:', response.sprints?.length);
            
            // Combine items and sprints for processing
            const allItems = [...response.items, ...response.sprints];
            setItems(allItems);
        } catch (err: any) {
            const errorMsg = err?.message || 'Failed to load timeline data';
            setError(errorMsg);
            toast.error(errorMsg);
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    useEffect(() => {
        if (projectId) {
            fetchData();
        }
    }, [projectId, fetchData]);

    // Separate epics, tasks, and sprints
    const allEpics = items.filter(item => item.type === 'epic');
    const tasks = items.filter(item => item.type === 'task');
    const sprints = items.filter(item => 
        item.type === 'sprint' && item.start && item.end
    );
    
    // Debug: Log items to see structure
    console.log('🔍 All items:', items);
    console.log('🔍 Epics:', allEpics);
    console.log('🔍 Tasks:', tasks);
    
    // Epic dates are now auto-set by Backend when Sprint starts/completes
    // Frontend only displays the dates from API response
    // No need to calculate from tasks anymore
    
    // Validate Epic dates and log warnings for missing dates
    allEpics.forEach(epic => {
        if (!epic.start || !epic.end) {
            console.warn('⚠️ Epic missing dates:', epic.id, epic.name);
            console.warn('→ Epic dates will be set when Sprint starts/completes');
        } else {
            console.log(`✅ Epic "${epic.name}" (${epic.id}):`, {
                start: epic.start,
                end: epic.end,
                hasValidDates: true
            });
        }
    });
    
    // Only include epics that have dates from Backend (Sprint lifecycle)
    const epics = allEpics.filter(item => item.start && item.end);
    
    console.log('📊 Filtered items:', { 
        totalItems: items.length, 
        allEpics: allEpics.length,
        tasks: tasks.length,
        epicsWithDates: epics.length,
        epicsWithoutDates: allEpics.length - epics.length,
        sprints: sprints.length 
    });

    return {
        items,
        epics, // Epics with dates for Gantt rendering
        allEpics, // All epics for list display
        sprints,
        loading,
        error,
        refetch: fetchData
    };
};
