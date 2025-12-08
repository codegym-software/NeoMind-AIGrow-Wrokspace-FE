import { useMemo } from 'react';
import { differenceInDays, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { eachMonthOfInterval } from 'date-fns/eachMonthOfInterval';
import { TimelineScale } from '../types/timeline.types';

interface UseGanttScaleReturn {
    pixelsPerDay: number;
    getXPosition: (date: Date) => number;
    getBarWidth: (startDate: Date, endDate: Date) => number;
    viewStart: Date;
    viewEnd: Date;
    months: Date[];
    totalWidth: number;
}

export const useGanttScale = (
    scale: TimelineScale = 'week',
    customStart?: Date,
    customEnd?: Date
): UseGanttScaleReturn => {
    
    const { pixelsPerDay, viewStart, viewEnd } = useMemo(() => {
        // Calculate pixels per day based on scale
        let ppd: number;
        switch (scale) {
            case 'day':
                ppd = 40;  // 40px per day
                break;
            case 'week':
                ppd = 20;  // 20px per day (~140px per week)
                break;
            case 'month':
                ppd = 5;   // 5px per day (~150px per month)
                break;
            default:
                ppd = 20;
        }

        // Calculate view range
        const now = new Date();
        const start = customStart || startOfMonth(addMonths(now, -2)); // 2 months before
        const end = customEnd || endOfMonth(addMonths(now, 4));        // 4 months after

        return { pixelsPerDay: ppd, viewStart: start, viewEnd: end };
    }, [scale, customStart, customEnd]);

    // Get X position for a date
    const getXPosition = (date: Date): number => {
        const daysDiff = differenceInDays(date, viewStart);
        return Math.max(0, daysDiff * pixelsPerDay);
    };

    // Get bar width for a date range
    const getBarWidth = (startDate: Date, endDate: Date): number => {
        const duration = differenceInDays(endDate, startDate) + 1; // +1 to include end date
        return Math.max(pixelsPerDay, duration * pixelsPerDay); // Minimum 1 day width
    };

    // Get month markers for header
    const months = useMemo(() => {
        return eachMonthOfInterval({ start: viewStart, end: viewEnd });
    }, [viewStart, viewEnd]);

    // Total timeline width
    const totalWidth = useMemo(() => {
        return differenceInDays(viewEnd, viewStart) * pixelsPerDay;
    }, [viewStart, viewEnd, pixelsPerDay]);

    return {
        pixelsPerDay,
        getXPosition,
        getBarWidth,
        viewStart,
        viewEnd,
        months,
        totalWidth
    };
};
