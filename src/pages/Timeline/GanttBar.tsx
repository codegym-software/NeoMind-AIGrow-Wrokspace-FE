import React from 'react';
import { TimelineItem } from '../../apiCaller/timeline';
import { useGanttScale } from '../../hooks/useGanttScale';
import { format } from 'date-fns';
import { parseISO } from 'date-fns/parseISO';

interface GanttBarProps {
    item: TimelineItem;
    onBarClick?: (item: TimelineItem) => void;
}

const GanttBar: React.FC<GanttBarProps> = ({ item, onBarClick }) => {
    const { getXPosition, getBarWidth } = useGanttScale('week');

    if (!item.start || !item.end) {
        return null;
    }

    try {
        const startDate = parseISO(item.start);
        const endDate = parseISO(item.end);
        
        const x = getXPosition(startDate);
        const width = getBarWidth(startDate, endDate);

        const barColor = item.type === 'epic' ? '#9333ea' : item.color || '#3b82f6';
        const progressPercent = item.progress || 0;

        return (
            <div
                className="gantt-bar"
                style={{
                    position: 'absolute',
                    left: `${x}px`,
                    width: `${width}px`,
                    height: '32px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: barColor,
                    borderRadius: '4px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    overflow: 'hidden'
                }}
                onClick={() => onBarClick?.(item)}
                title={`${item.name}\n${format(startDate, 'MMM dd')} - ${format(endDate, 'MMM dd')}\n${Math.round(progressPercent * 100)}% complete`}
            >
                {/* Progress bar */}
                <div
                    className="gantt-bar-progress"
                    style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        height: '100%',
                        width: `${progressPercent * 100}%`,
                        backgroundColor: 'rgba(255, 255, 255, 0.3)',
                        transition: 'width 0.3s'
                    }}
                />
                
                {/* Bar label */}
                <div
                    style={{
                        position: 'relative',
                        padding: '0 8px',
                        color: 'white',
                        fontSize: '12px',
                        fontWeight: 500,
                        lineHeight: '32px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        zIndex: 1
                    }}
                >
                    {item.name}
                </div>
            </div>
        );
    } catch (error) {
        console.error('Error rendering gantt bar:', error);
        return null;
    }
};

export default GanttBar;
