import React from 'react';
import { useGanttScale } from '../../hooks/useGanttScale';

const TimelineGrid: React.FC = () => {
    const { months, getXPosition, viewEnd, totalWidth } = useGanttScale('week');

    return (
        <div
            className="timeline-grid"
            style={{
                position: 'relative',
                width: `${totalWidth}px`,
                height: '40px', // Fixed height for header only
                minHeight: 'auto'
            }}
        >
            {/* Month headers */}
            <div
                className="timeline-grid-header"
                style={{
                    position: 'relative',
                    top: 0,
                    zIndex: 5,
                    backgroundColor: '#fff',
                    borderBottom: '1px solid #dee2e6',
                    height: '40px',
                    display: 'flex'
                }}
            >
                {months.map((month, index) => {
                    const nextMonth = index < months.length - 1 ? months[index + 1] : viewEnd;
                    const x = getXPosition(month);
                    const width = getXPosition(nextMonth) - x;

                    const monthName = month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

                    return (
                        <div
                            key={month.toISOString()}
                            style={{
                                position: 'absolute',
                                left: `${x}px`,
                                width: `${width}px`,
                                height: '100%',
                                borderRight: '1px solid #e0e0e0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 500,
                                fontSize: '12px',
                                color: '#6c757d'
                            }}
                        >
                            {monthName}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// New component for vertical grid lines in content area
export const TimelineGridLines: React.FC = () => {
    const { months, getXPosition, totalWidth } = useGanttScale('week');

    return (
        <div
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${totalWidth}px`,
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none'
            }}
        >
            {months.map((month) => {
                const x = getXPosition(month);
                return (
                    <div
                        key={month.toISOString()}
                        style={{
                            position: 'absolute',
                            left: `${x}px`,
                            top: 0,
                            bottom: 0,
                            width: '1px',
                            backgroundColor: '#e9ecef'
                        }}
                    />
                );
            })}
        </div>
    );
};

export default TimelineGrid;
