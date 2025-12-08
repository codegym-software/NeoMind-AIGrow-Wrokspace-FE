import React from 'react';
import { TimelineItem } from '../../apiCaller/timeline';
import { useGanttScale } from '../../hooks/useGanttScale';
import { format } from 'date-fns';

interface SprintHeadersRowProps {
    sprints: TimelineItem[];
}

const SprintHeadersRow: React.FC<SprintHeadersRowProps> = ({ sprints }) => {
    const { getXPosition, getBarWidth } = useGanttScale('week');

    const getStatusColor = (status: string): string => {
        switch (status) {
            case 'active': return '#4CAF50';
            case 'planned': return '#2196F3';
            case 'completed': return '#9E9E9E';
            case 'cancelled': return '#F44336';
            case 'paused': return '#FF9800';
            default: return '#FFC107';
        }
    };

    return (
        <div
            className="sprint-headers-row"
            style={{
                position: 'relative',
                height: '60px',
                backgroundColor: '#f5f5f5',
                borderBottom: '2px solid #ddd',
                marginBottom: '10px'
            }}
        >
            {sprints
                .filter(sprint => sprint.start && sprint.end)
                .map((sprint) => {
                    try {
                        const startDate = new Date(sprint.start);
                        const endDate = new Date(sprint.end);
                        const x = getXPosition(startDate);
                        const width = getBarWidth(startDate, endDate);
                        const color = getStatusColor(sprint.status);

                        return (
                            <div
                                key={sprint.id}
                                className="sprint-header-block"
                                style={{
                                    position: 'absolute',
                                    left: `${x}px`,
                                    width: `${width}px`,
                                    height: '100%',
                                    background: `linear-gradient(135deg, ${color}dd 0%, ${color}aa 100%)`,
                                    border: `2px solid ${color}`,
                                    borderRadius: '4px',
                                    padding: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    color: 'white',
                                    overflow: 'hidden'
                                }}
                                title={`${sprint.name}\n${format(startDate, 'MMM dd')} - ${format(endDate, 'MMM dd')}\nStatus: ${sprint.status}`}
                            >
                                <div
                                    style={{
                                        fontSize: '12px',
                                        fontWeight: 'bold',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                                    }}
                                >
                                    {sprint.name}
                                </div>
                                <div
                                    style={{
                                        fontSize: '10px',
                                        opacity: 0.9,
                                        marginTop: '2px'
                                    }}
                                >
                                    {format(startDate, 'MMM dd')} - {format(endDate, 'MMM dd')}
                                </div>
                            </div>
                        );
                    } catch (error) {
                        console.error('Error rendering sprint header:', error);
                        return null;
                    }
                })}
        </div>
    );
};

export default SprintHeadersRow;
