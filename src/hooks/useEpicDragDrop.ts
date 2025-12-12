import { useState, useCallback, useEffect } from 'react';
import { TimelineItem } from '../apiCaller/timeline';
import { addDays } from 'date-fns/addDays';
import format from 'date-fns/format';

interface DragState {
    isDragging: boolean;
    dragType: 'move' | 'resize-left' | 'resize-right' | null;
    startX: number;
    originalStartDate: Date | null;
    originalEndDate: Date | null;
}

interface UseEpicDragDropProps {
    item: TimelineItem;
    pixelsPerDay: number;
    onUpdate: (itemId: string, startDate: string, endDate: string) => Promise<void>;
}

export const useEpicDragDrop = ({ item, pixelsPerDay, onUpdate }: UseEpicDragDropProps) => {
    const [dragState, setDragState] = useState<DragState>({
        isDragging: false,
        dragType: null,
        startX: 0,
        originalStartDate: null,
        originalEndDate: null
    });

    const [previewDates, setPreviewDates] = useState<{ start: Date; end: Date } | null>(null);

    // Only Epic can be dragged
    const isDraggable = item.type === 'epic';

    // Start drag/resize
    const handleDragStart = useCallback((
        e: React.MouseEvent,
        dragType: 'move' | 'resize-left' | 'resize-right'
    ) => {
        if (!isDraggable || !item.start || !item.end) return;

        e.stopPropagation();
        e.preventDefault();

        const startDate = new Date(item.start);
        const endDate = new Date(item.end);

        setDragState({
            isDragging: true,
            dragType,
            startX: e.clientX,
            originalStartDate: startDate,
            originalEndDate: endDate
        });

        setPreviewDates({ start: startDate, end: endDate });
    }, [isDraggable, item.start, item.end]);

    // Handle drag move
    const handleDragMove = useCallback((e: MouseEvent) => {
        if (!dragState.isDragging || !dragState.originalStartDate || !dragState.originalEndDate) {
            return;
        }

        const deltaX = e.clientX - dragState.startX;
        const deltaDays = Math.round(deltaX / pixelsPerDay);

        let newStartDate = dragState.originalStartDate;
        let newEndDate = dragState.originalEndDate;

        switch (dragState.dragType) {
            case 'move':
                // Move entire bar (keep duration)
                newStartDate = addDays(dragState.originalStartDate, deltaDays);
                newEndDate = addDays(dragState.originalEndDate, deltaDays);
                break;

            case 'resize-left':
                // Resize left edge (change startDate only)
                newStartDate = addDays(dragState.originalStartDate, deltaDays);
                
                // Validate: startDate must be before endDate (at least 1 day difference)
                if (newStartDate >= dragState.originalEndDate) {
                    newStartDate = addDays(dragState.originalEndDate, -1);
                }
                break;

            case 'resize-right':
                // Resize right edge (change endDate only)
                newEndDate = addDays(dragState.originalEndDate, deltaDays);
                
                // Validate: endDate must be after startDate (at least 1 day difference)
                if (newEndDate <= dragState.originalStartDate) {
                    newEndDate = addDays(dragState.originalStartDate, 1);
                }
                break;
        }

        // Update preview
        setPreviewDates({ start: newStartDate, end: newEndDate });
    }, [dragState, pixelsPerDay]);

    // End drag/resize
    const handleDragEnd = useCallback(async () => {
        if (!dragState.isDragging || !dragState.originalStartDate || !dragState.originalEndDate || !previewDates) {
            return;
        }

        const newStartDate = previewDates.start;
        const newEndDate = previewDates.end;

        // Reset drag state
        setDragState({
            isDragging: false,
            dragType: null,
            startX: 0,
            originalStartDate: null,
            originalEndDate: null
        });
        setPreviewDates(null);

        // Check if dates actually changed
        const startChanged = newStartDate.getTime() !== dragState.originalStartDate.getTime();
        const endChanged = newEndDate.getTime() !== dragState.originalEndDate.getTime();

        if (!startChanged && !endChanged) {
            return; // No change, skip API call
        }

        // Call API to update
        try {
            await onUpdate(
                item.id,
                format(newStartDate, 'yyyy-MM-dd'),
                format(newEndDate, 'yyyy-MM-dd')
            );
        } catch (error) {
            console.error('Failed to update epic timeline:', error);
            // Error will be handled by parent component
        }
    }, [dragState, previewDates, item.id, onUpdate]);

    // Register global mouse events
    useEffect(() => {
        if (dragState.isDragging) {
            window.addEventListener('mousemove', handleDragMove);
            window.addEventListener('mouseup', handleDragEnd);

            return () => {
                window.removeEventListener('mousemove', handleDragMove);
                window.removeEventListener('mouseup', handleDragEnd);
            };
        }
    }, [dragState.isDragging, handleDragMove, handleDragEnd]);

    return {
        isDraggable,
        dragState,
        previewDates,
        handleDragStart
    };
};
