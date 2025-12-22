import React from 'react';
import { Row, Col, Button, ButtonGroup } from 'react-bootstrap';
import { Calendar } from 'lucide-react';
import { TimelineScale } from '../../types/timeline.types';
import { useTranslation } from 'react-i18next';

interface TimelineHeaderProps {
    scale: TimelineScale;
    onScaleChange: (scale: TimelineScale) => void;
    onScrollToToday: () => void;
}

const TimelineHeader: React.FC<TimelineHeaderProps> = ({
    scale,
    onScaleChange,
    onScrollToToday
}) => {
    const { t } = useTranslation();
    
    return (
        <Row className="timeline-header mb-3 align-items-center">
            <Col>
                <h4 className="mb-0">{t('ProjectTimeline')}</h4>
            </Col>
            <Col xs="auto">
                <ButtonGroup size="sm">
                    <Button
                        variant={scale === 'day' ? 'primary' : 'outline-primary'}
                        onClick={() => onScaleChange('day')}
                    >
                        {t('Day')}
                    </Button>
                    <Button
                        variant={scale === 'week' ? 'primary' : 'outline-primary'}
                        onClick={() => onScaleChange('week')}
                    >
                        {t('Week')}
                    </Button>
                    <Button
                        variant={scale === 'month' ? 'primary' : 'outline-primary'}
                        onClick={() => onScaleChange('month')}
                    >
                        {t('Month')}
                    </Button>
                    <Button
                        variant={scale === 'quarter' ? 'primary' : 'outline-primary'}
                        onClick={() => onScaleChange('quarter')}
                    >
                        {t('Quarter')}
                    </Button>
                </ButtonGroup>
            </Col>
            <Col xs="auto">
                <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={onScrollToToday}
                >
                    <Calendar size={16} className="me-1" />
                    {t('Today')}
                </Button>
            </Col>
        </Row>
    );
};

export default TimelineHeader;
