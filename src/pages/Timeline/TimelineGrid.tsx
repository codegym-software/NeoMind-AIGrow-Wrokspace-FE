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
                height: '100%',
                minHeight: '400px'
            }}
        >
            {/* Month headers */}
            <div
                className="timeline-grid-header"
                style={{
                    position: 'sticky',
                    top: 0,
                    zIndex: 5,
                    backgroundColor: '#fff',
                    borderBottom: '2px solid #ddd',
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
                                borderRight: '1px solid #ddd',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 600,
                                fontSize: '13px',
                                color: '#666'
                            }}
                        >
                            {monthName}
                        </div>
                    );
                })}
            </div>

            {/* Vertical grid lines */}
            <div
                className="timeline-grid-lines"
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 1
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
                                backgroundColor: '#e0e0e0'
                            }}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default TimelineGrid;
