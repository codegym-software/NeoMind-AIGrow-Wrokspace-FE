import { useState, useEffect, useCallback } from 'react';
import { timelineAPI, TimelineItem } from '../apiCaller/timeline';
import { toast } from 'react-toastify';

interface UseTimelineDataReturn {
    items: TimelineItem[];
    epics: TimelineItem[]; // Epics with dates (for Gantt bars)
    allEpics: TimelineItem[]; // All epics (for list display)
    sprints: TimelineItem[];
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
            
            const data = await timelineAPI.getAll(projectId);
            
            // Debug: Log raw API response
            console.log('🔍 Raw Timeline API Response:', data);
            console.log('Data type:', Array.isArray(data) ? 'Array' : typeof data);
            console.log('Data length:', data?.length);
            
            setItems(data);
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

    // Separate epics and sprints
    const allEpics = items.filter(item => item.type === 'epic');
    const epics = allEpics.filter(item => item.start && item.end); // Only epics with dates for Gantt
    const sprints = items.filter(item => 
        item.type === 'sprint' && item.start && item.end
    );
    
    console.log('📊 Filtered items:', { 
        totalItems: items.length, 
        allEpics: allEpics.length,
        epicsWithDates: epics.length, 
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
