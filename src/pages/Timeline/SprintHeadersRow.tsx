import React from 'react';
import { TimelineItem } from '../../apiCaller/timeline';
import { useGanttScale } from '../../hooks/useGanttScale';
import { TimelineScale } from '../../types/timeline.types';
import { format } from 'date-fns';

interface SprintHeadersRowProps {
    sprints: TimelineItem[];
    scale?: TimelineScale;
}

const SprintHeadersRow: React.FC<SprintHeadersRowProps> = ({ sprints, scale = 'week' }) => {
    const { getXPosition, getBarWidth } = useGanttScale(scale);

    const getStatusBorderColor = (status: string): string => {
        switch (status) {
            case 'active': return '#4CAF50';
            case 'planned': return '#90CAF9';
            case 'completed': return '#BDBDBD';
            case 'cancelled': return '#EF5350';
            case 'paused': return '#FFB74D';
            default: return '#FFCA28';
        }
    };

    return (
        <>
            {/* Add CSS animation for active sprint pulse */}
            <style>
                {`
                    @keyframes pulse {
                        0%, 100% {
                            box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
                        }
                        50% {
                            box-shadow: 0 4px 16px rgba(76, 175, 80, 0.5);
                        }
                    }
                `}
            </style>
            <div
                className="sprint-headers-row"
                style={{
                    position: 'relative',
                    height: '50px',
                    backgroundColor: '#f5f5f5'
                }}
            >
            {sprints
                .filter(sprint => sprint.start && sprint.end)
                .map((sprint) => {
                    try {
                        // Type guard: filter ensures start and end exist
                        if (!sprint.start || !sprint.end) return null;
                        
                        const startDate = new Date(sprint.start);
                        const endDate = new Date(sprint.end);
                        const x = getXPosition(startDate);
                        const width = getBarWidth(startDate, endDate);
                        const borderColor = getStatusBorderColor(sprint.status);

                        return (
                            <div
                                key={sprint.id}
                                className="sprint-header-block"
                                style={{
                                    position: 'absolute',
                                    left: `${x}px`,
                                    width: `${width}px`,
                                    height: '100%',
                                    background: '#ffffff',
                                    border: `2px solid ${borderColor}`,
                                    borderRadius: '4px',
                                    padding: '8px 12px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    color: '#172b4d',
                                    overflow: 'hidden',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                }}
                                title={`${sprint.name}\nStatus: ${sprint.status}\n${format(startDate, 'MMM dd, yyyy')} - ${format(endDate, 'MMM dd, yyyy')}`}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                                    e.currentTarget.style.transform = 'translateY(-1px)';
                                    e.currentTarget.style.zIndex = '10';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.zIndex = '1';
                                }}
                            >
                                {/* Sprint Name Only */}
                                <div
                                    style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        lineHeight: 1.4,
                                        color: '#172b4d'
                                    }}
                                >
                                    {sprint.name}
                                </div>
                            </div>
                        );
                    } catch (error) {
                        console.error('Error rendering sprint header:', error);
                        return null;
                    }
                })}
            </div>
        </>
    );
};

export default SprintHeadersRow;
