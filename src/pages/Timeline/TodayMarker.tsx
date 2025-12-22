import React from 'react';
import { useGanttScale } from '../../hooks/useGanttScale';
import { TimelineScale } from '../../types/timeline.types';
import { useTranslation } from 'react-i18next';

interface TodayMarkerProps {
    scale?: TimelineScale;
}

const TodayMarker: React.FC<TodayMarkerProps> = ({ scale = 'week' }) => {
    const { t } = useTranslation();
    const { getXPosition } = useGanttScale(scale);
    const today = new Date();
    const x = getXPosition(today);

    return (
        <div
            className="today-marker"
            style={{
                position: 'absolute',
                left: `${x}px`,
                top: 0,
                bottom: 0,
                width: '2px',
                backgroundColor: '#2196F3',
                zIndex: 10,
                pointerEvents: 'none',
                boxShadow: '0 0 4px rgba(33, 150, 243, 0.5)'
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    top: '-20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: '#2196F3',
                    color: 'white',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                }}
            >
                {t('Today')}
            </div>
        </div>
    );
};

export default TodayMarker;
