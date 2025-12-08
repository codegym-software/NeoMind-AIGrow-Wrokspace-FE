import React, { useState, useRef } from 'react';
import { Container, Row, Col, Card, Spinner, Alert, Button, Form, InputGroup } from 'react-bootstrap';
import { useTimelineData } from '../../hooks/useTimelineData';
import { TimelineItem } from '../../apiCaller/timeline';
import { TimelineScale } from '../../types/timeline.types';
import TimelineHeader from './TimelineHeader';
import TimelineGrid from './TimelineGrid';
import SprintHeadersRow from './SprintHeadersRow';
import GanttBar from './GanttBar';
import TodayMarker from './TodayMarker';
import { createEpic } from '../../apiCaller/epics';
import { toast } from 'react-toastify';

interface TimelineTabProps {
    projectId: string;
}

const TimelineTab: React.FC<TimelineTabProps> = ({ projectId }) => {
    const { items, epics, allEpics, sprints, loading, error, refetch } = useTimelineData(projectId);
    const [scale, setScale] = useState<TimelineScale>('week');
    const timelineContainerRef = useRef<HTMLDivElement>(null);
    const [isAddingEpic, setIsAddingEpic] = useState(false);
    const [newEpicName, setNewEpicName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Debug: Log data
    React.useEffect(() => {
        console.log('📊 Timeline Data:', { items, epics, sprints });
    }, [items, epics, sprints]);

    const handleScrollToToday = () => {
        // Scroll to today marker
        if (timelineContainerRef.current) {
            const todayMarker = timelineContainerRef.current.querySelector('.today-marker');
            if (todayMarker) {
                todayMarker.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    };

    const handleBarClick = (item: TimelineItem) => {
        console.log('Clicked item:', item);
        // TODO: Open detail modal or sidebar
    };

    const handleAddEpicClick = () => {
        setIsAddingEpic(true);
        setNewEpicName('');
    };

    const handleCancelAddEpic = () => {
        setIsAddingEpic(false);
        setNewEpicName('');
    };

    const handleCreateEpic = async () => {
        if (!newEpicName.trim()) {
            toast.warning('Please enter epic name');
            return;
        }

        setIsCreating(true);
        try {
            await createEpic(projectId, {
                title: newEpicName.trim(),
                projectId
            });
            toast.success('Epic created successfully!');
            setIsAddingEpic(false);
            setNewEpicName('');
            await refetch();
        } catch (error: any) {
            toast.error(error?.message || 'Failed to create epic');
        } finally {
            setIsCreating(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleCreateEpic();
        } else if (e.key === 'Escape') {
            handleCancelAddEpic();
        }
    };

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" variant="primary" />
                <p className="mt-3">Loading timeline...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="py-4">
                <Alert variant="danger">
                    <Alert.Heading>Error Loading Timeline</Alert.Heading>
                    <p>{error}</p>
                </Alert>
            </Container>
        );
    }

    if (items.length === 0) {
        return (
            <Container className="py-5">
                <Alert variant="info">
                    <Alert.Heading>No Timeline Data</Alert.Heading>
                    <p>There are no epics or sprints with dates to display in the timeline.</p>
                    <p className="mb-0">Create epics and sprints with start/end dates to see them here.</p>
                </Alert>
            </Container>
        );
    }

    return (
        <Container fluid className="timeline-tab py-3">
            <TimelineHeader
                scale={scale}
                onScaleChange={setScale}
                onScrollToToday={handleScrollToToday}
            />

            <Row>
                <Col>
                    <Card>
                        <Card.Body style={{ padding: 0, overflow: 'hidden' }}>
                            {/* Container with fixed left column and scrollable right */}
                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {/* Headers Row */}
                                <div style={{ display: 'flex', borderBottom: '2px solid #dee2e6' }}>
                                    <div style={{ 
                                        width: '280px', 
                                        minWidth: '280px',
                                        padding: '10px 16px', 
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        borderRight: '2px solid #dee2e6',
                                        backgroundColor: '#f8f9fa'
                                    }}>
                                        Work
                                    </div>
                                    <div style={{ 
                                        flex: 1,
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        padding: '10px 16px',
                                        backgroundColor: '#f8f9fa'
                                    }}>
                                        Timeline
                                    </div>
                                </div>

                                {/* Sprint Headers Row */}
                                <div style={{ display: 'flex', borderBottom: '2px solid #dee2e6' }}>
                                    <div style={{ 
                                        width: '280px',
                                        minWidth: '280px',
                                        padding: '10px 16px',
                                        fontWeight: 600,
                                        fontSize: '13px',
                                        borderRight: '2px solid #dee2e6',
                                        backgroundColor: '#f8f9fa'
                                    }}>
                                        Sprints
                                    </div>
                                    <div style={{ 
                                        flex: 1,
                                        overflowX: 'auto',
                                        overflowY: 'hidden',
                                        position: 'relative'
                                    }}>
                                        <div style={{ minWidth: '1400px', height: '50px', position: 'relative' }}>
                                            <SprintHeadersRow sprints={sprints} />
                                        </div>
                                    </div>
                                </div>

                                {/* Content Area */}
                                <div
                                    ref={timelineContainerRef}
                                    style={{
                                        display: 'flex',
                                        maxHeight: '600px',
                                        overflowY: 'auto',
                                        position: 'relative',
                                        border: '1px solid #e1e5e9'
                                    }}
                                >
                                    {/* Left: Epic Names */}
                                    <div style={{
                                        width: '300px',
                                        minWidth: '300px',
                                        backgroundColor: '#f8f9fa',
                                        borderRight: '1px solid #e1e5e9',
                                        zIndex: 1
                                    }}>
                                        {/* Header for Epic column */}
                                        <div style={{
                                            height: '40px',
                                            padding: '8px 16px',
                                            fontWeight: 600,
                                            fontSize: '14px',
                                            color: '#42526e',
                                            borderBottom: '2px solid #e1e5e9',
                                            backgroundColor: '#f8f9fa',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            Epics
                                        </div>

                                        {allEpics.map((epic, index) => {
                                            const hasNoDates = !epic.start || !epic.end;
                                            return (
                                                <div
                                                    key={epic.id}
                                                    style={{
                                                        height: '50px',
                                                        padding: '12px 16px',
                                                        borderBottom: '1px solid #e1e5e9',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '12px',
                                                        backgroundColor: hasNoDates ? '#fff3cd' : index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                                                        cursor: 'pointer',
                                                        transition: 'background-color 0.2s'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e9ecef'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = hasNoDates ? '#fff3cd' : index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                                                >
                                                    <div style={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        backgroundColor: '#8b5cf6',
                                                        flexShrink: 0
                                                    }}></div>
                                                    <span
                                                        style={{
                                                            fontSize: '14px',
                                                            fontWeight: 500,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                            flex: 1,
                                                            color: '#172b4d'
                                                        }}
                                                        title={epic.name}
                                                    >
                                                        {epic.name}
                                                    </span>
                                                    {hasNoDates && (
                                                        <i
                                                            className="ri-time-line"
                                                            style={{
                                                                fontSize: '14px',
                                                                color: '#f59e0b',
                                                                flexShrink: 0
                                                            }}
                                                            title="No dates set"
                                                        />
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {/* Add Epic */}
                                        {isAddingEpic ? (
                                            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e1e5e9', backgroundColor: '#f8f9fa' }}>
                                                <InputGroup size="sm">
                                                    <Form.Control
                                                        type="text"
                                                        placeholder="Epic name..."
                                                        value={newEpicName}
                                                        onChange={(e) => setNewEpicName(e.target.value)}
                                                        onKeyDown={handleKeyPress}
                                                        disabled={isCreating}
                                                        autoFocus
                                                        style={{ fontSize: '13px' }}
                                                    />
                                                    <Button variant="success" size="sm" onClick={handleCreateEpic} disabled={isCreating || !newEpicName.trim()}>
                                                        {isCreating ? <Spinner animation="border" size="sm" /> : <i className="ri-check-line"></i>}
                                                    </Button>
                                                    <Button variant="outline-secondary" size="sm" onClick={handleCancelAddEpic} disabled={isCreating}>
                                                        <i className="ri-close-line"></i>
                                                    </Button>
                                                </InputGroup>
                                            </div>
                                        ) : (
                                            <div style={{ padding: '12px 16px', borderBottom: '1px solid #e1e5e9' }}>
                                                <Button variant="link" size="sm" onClick={handleAddEpicClick} style={{ fontSize: '13px', width: '100%', textAlign: 'left', padding: '4px 0', textDecoration: 'none', color: '#6c757d' }}>
                                                    <i className="ri-add-line"></i> Create Epic
                                                </Button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Right: Timeline Grid + Epic Bars Combined */}
                                    <div style={{
                                        flex: 1,
                                        overflowX: 'auto',
                                        overflowY: 'hidden',
                                        position: 'relative',
                                        backgroundColor: '#ffffff'
                                    }}>
                                        <div style={{ minWidth: '1400px', position: 'relative' }}>
                                            {/* Timeline Grid as background */}
                                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 0 }}>
                                                <TimelineGrid />
                                            </div>

                                            {/* Epic Bars on top of grid */}
                                            <div style={{ position: 'relative', zIndex: 1, marginTop: '40px' }}>
                                                {allEpics.map((epic, index) => (
                                                    <div
                                                        key={epic.id}
                                                        style={{
                                                            height: '50px',
                                                            borderBottom: '1px solid #e1e5e9',
                                                            position: 'relative',
                                                            backgroundColor: index % 2 === 0 ? 'rgba(255,255,255,0.5)' : 'rgba(248,249,250,0.5)'
                                                        }}
                                                    >
                                                        {epic.start && epic.end && (
                                                            <GanttBar item={epic} onBarClick={handleBarClick} />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Today Marker */}
                                            <div style={{ position: 'absolute', top: '40px', bottom: 0, zIndex: 2 }}>
                                                <TodayMarker />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default TimelineTab;
