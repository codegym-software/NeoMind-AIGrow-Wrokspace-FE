import React, { useState, useRef } from 'react';
import { Container, Card, Spinner, Alert, Button, Form, InputGroup, Row, Col } from 'react-bootstrap';
import { Modal, ModalHeader, ModalBody, ModalFooter, FormGroup, Label, Badge as ReactstrapBadge, UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap';
import { useTimelineData } from '../../hooks/useTimelineData';
import { TimelineItem, updateEpicTimeline } from '../../apiCaller/timeline';
import { TimelineScale } from '../../types/timeline.types';
import TimelineHeader from './TimelineHeader';
import TimelineGrid, { TimelineGridLines } from './TimelineGrid';
import SprintHeadersRow from './SprintHeadersRow';
import GanttBar from './GanttBar';
import TodayMarker from './TodayMarker';
import { createEpic } from '../../apiCaller/epics';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ExportTimelineModal from './ExportTimelineModal';

interface TimelineTabProps {
    projectId: string;
}

// CONSTANTS FOR LAYOUT
const LEFT_COL_WIDTH = 300;
const HEADER_HEIGHT = 60;
const SPRINT_HEADER_HEIGHT = 50;
const TOTAL_HEADER_HEIGHT = HEADER_HEIGHT + SPRINT_HEADER_HEIGHT;

// Define available status options - will use t() for labels
const STATUS_OPTIONS = [
    { value: 'planned', label: 'Planned', badge: 'secondary' },
    { value: 'active', label: 'Active', badge: 'info' },
    { value: 'completed', label: 'Completed', badge: 'success' },
    { value: 'cancelled', label: 'Cancelled', badge: 'danger' },
    { value: 'paused', label: 'Paused', badge: 'warning' }
];

const TimelineTab: React.FC<TimelineTabProps> = ({ projectId }) => {
    const { items, allEpics, sprints, loading, error, refetch } = useTimelineData(projectId);
    const { t } = useTranslation();
    const [scale, setScale] = useState<TimelineScale>('week');
    const timelineContainerRef = useRef<HTMLDivElement>(null);
    const [isAddingEpic, setIsAddingEpic] = useState(false);
    const [newEpicName, setNewEpicName] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [expandedEpics, setExpandedEpics] = useState<Set<string>>(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<string[]>([]);
    const [filterEpicNames, setFilterEpicNames] = useState<string[]>([]);
    const [showFiltersModal, setShowFiltersModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    // Toggle epic expansion
    const toggleEpic = (epicId: string) => {
        setExpandedEpics(prev => {
            const newSet = new Set(prev);
            if (newSet.has(epicId)) newSet.delete(epicId);
            else newSet.add(epicId);
            return newSet;
        });
    };

    // Get tasks for a specific epic
    const getEpicTasks = (epicId: string) => {
        return items.filter(item => item.type === 'task' && item.parent === epicId);
    };

    // Filter epics based on search query, status, and epic names
    const filteredEpics = React.useMemo(() => {
        let result = allEpics;

        // Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(epic =>
                epic.name.toLowerCase().includes(query)
            );
        }

        // Apply status filter
        if (filterStatus.length > 0) {
            result = result.filter(epic =>
                epic.status && filterStatus.includes(epic.status)
            );
        }

        // Apply epic name filter
        if (filterEpicNames.length > 0) {
            result = result.filter(epic =>
                filterEpicNames.includes(epic.name)
            );
        }

        return result;
    }, [allEpics, searchQuery, filterStatus, filterEpicNames]);

    // Get active filters count
    const getActiveFiltersCount = () => {
        let count = 0;
        if (filterStatus.length > 0) count++;
        if (filterEpicNames.length > 0) count++;
        return count;
    };

    // Export to CSV - only columns that Timeline has data for
    const handleExportCSV = () => {
        try {
            // Get all tasks from filtered epics
            const allTasks: any[] = [];
            
            filteredEpics.forEach(epic => {
                const tasks = getEpicTasks(epic.id);
                tasks.forEach(task => {
                    allTasks.push({
                        ...task,
                        epicTitle: epic.name
                    });
                });
            });

            // CSV Header - only columns with actual data in Timeline
            const headers = [
                t('Key'), 
                t('Task'), 
                t('Description'), 
                t('Status'), 
                t('Epic'), 
                t('Sprint'),
                t('StartDate'),
                t('EndDate')
            ];
            
            const rows = allTasks.map(task => {
                // Find sprint name
                const sprintId = task.sprintId || task.sprint_id;
                const sprint = sprintId ? sprints.find(s => s.id === String(sprintId)) : null;
                
                // Format dates
                const formatDate = (dateStr: any) => {
                    if (!dateStr) return '';
                    try {
                        return new Date(dateStr).toLocaleDateString();
                    } catch {
                        return '';
                    }
                };
                
                return [
                    task.id || '',
                    task.name || task.title || '',
                    task.description || '',
                    task.statusColumn?.name || task.status || '',
                    task.epicTitle || '',
                    sprint?.name || '',
                    formatDate(task.start || task.start_date),
                    formatDate(task.end || task.end_date)
                ];
            });

            const csv = [headers, ...rows]
                .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
                .join('\n');

            const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tasks-${projectId}-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
            
            toast.success(t('ExportedSuccessfully'), { autoClose: 1500 });
        } catch (error) {
            console.error('CSV export failed:', error);
            toast.error('Failed to export CSV');
        }
    };

    // Highlight matched text in epic name
    const highlightText = (text: string, query: string) => {
        if (!query.trim()) return text;

        const parts = text.split(new RegExp(`(${query})`, 'gi'));
        return (
            <>
                {parts.map((part, index) =>
                    part.toLowerCase() === query.toLowerCase() ? (
                        <strong key={index} style={{ backgroundColor: '#fef08a', fontWeight: 700 }}>
                            {part}
                        </strong>
                    ) : (
                        <span key={index}>{part}</span>
                    )
                )}
            </>
        );
    };

    const handleScrollToToday = () => {
        if (timelineContainerRef.current) {
            const todayMarker = timelineContainerRef.current.querySelector('.today-marker');
            if (todayMarker) {
                todayMarker.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
            }
        }
    };

    const handleScaleChange = (newScale: TimelineScale) => {
        setScale(newScale);
        // Sau khi đổi scale, tự động scroll đến today
        setTimeout(() => {
            handleScrollToToday();
        }, 100);
    };

    const handleBarClick = (item: TimelineItem) => {
        console.log('Clicked item:', item);
        // TODO: Open detail modal or sidebar
    };

    const handleEpicUpdate = async (itemId: string, startDate: string, endDate: string) => {
        try {
            await updateEpicTimeline(projectId, itemId, startDate, endDate);
            toast.success(t('EpicTimelineUpdated'));
            await refetch(); // Refresh data
        } catch (error: any) {
            console.error('Failed to update epic timeline:', error);
            toast.error(error?.message || t('FailedToUpdateEpicTimeline'));
            await refetch(); // Reload to revert changes
        }
    };

    const handleCreateEpic = async () => {
        if (!newEpicName.trim()) {
            toast.warning(t('PleaseEnterEpicName'));
            return;
        }
        setIsCreating(true);
        try {
            await createEpic(projectId, { title: newEpicName.trim(), projectId });
            toast.success(t('EpicCreatedSuccessfully'));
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
        if (e.key === 'Enter') handleCreateEpic();
        else if (e.key === 'Escape') {
            setIsAddingEpic(false);
            setNewEpicName('');
        }
    };

    // Styles for Sticky positioning
    const stickyLeftStyle: React.CSSProperties = {
        position: 'sticky',
        left: 0,
        zIndex: 10,
        backgroundColor: '#f8f9fa',
        borderRight: '1px solid #e1e5e9',
        width: `${LEFT_COL_WIDTH}px`,
        minWidth: `${LEFT_COL_WIDTH}px`,
    };

    const cornerStyle: React.CSSProperties = {
        ...stickyLeftStyle,
        position: 'sticky',
        left: 0,
        zIndex: 30,
    };

    if (loading) return <Container className="py-5 text-center"><Spinner animation="border" variant="primary" /><p className="mt-3">{t('LoadingTimeline')}</p></Container>;
    if (error) return <Container className="py-4"><Alert variant="danger"><Alert.Heading>Error</Alert.Heading><p>{error}</p></Alert></Container>;

    return (
        <Container fluid className="timeline-tab py-3">
            <Row className="mb-3 align-items-center">
                <Col md={4}>
                    <InputGroup>
                        <InputGroup.Text>
                            <i className="ri-search-line"></i>
                        </InputGroup.Text>
                        <Form.Control
                            type="text"
                            placeholder={t('SearchEpics')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <Button
                                variant="outline-secondary"
                                onClick={() => setSearchQuery('')}
                                title={t('ClearSearch')}
                            >
                                <i className="ri-close-line"></i>
                            </Button>
                        )}
                    </InputGroup>
                </Col>
                <Col md={8} className="d-flex align-items-center justify-content-end gap-2">
                    <Button
                        variant="light"
                        size="sm"
                        onClick={() => setShowFiltersModal(true)}
                    >
                        <i className="ri-filter-line me-1"></i>
                        {t('Filters')}
                        {getActiveFiltersCount() > 0 && (
                            <ReactstrapBadge color="primary" className="ms-1" pill>
                                {getActiveFiltersCount()}
                            </ReactstrapBadge>
                        )}
                    </Button>
                    <UncontrolledDropdown>
                        <DropdownToggle color="primary" size="sm" caret={false}>
                            <i className="ri-more-2-fill"></i>
                        </DropdownToggle>
                        <DropdownMenu end>
                            <DropdownItem onClick={() => setShowExportModal(true)}>
                                <i className="ri-image-line me-2"></i>
                                {t('ExportImage')}
                            </DropdownItem>
                            <DropdownItem onClick={handleExportCSV}>
                                <i className="ri-file-excel-line me-2"></i>
                                {t('ExportCSV')}
                            </DropdownItem>
                        </DropdownMenu>
                    </UncontrolledDropdown>
                </Col>
            </Row>

            <TimelineHeader
                scale={scale}
                onScaleChange={handleScaleChange}
                onScrollToToday={handleScrollToToday}
            />

            <Card className="shadow-sm">
                <Card.Body style={{ padding: 0 }}>
                    <div
                        ref={timelineContainerRef}
                        style={{
                            overflow: 'auto',
                            maxHeight: 'calc(100vh - 200px)',
                            position: 'relative',
                            width: '100%'
                        }}
                    >
                        {/* BACKGROUND GRID LINES */}
                        <div style={{
                            position: 'absolute',
                            left: `${LEFT_COL_WIDTH}px`,
                            top: `${TOTAL_HEADER_HEIGHT}px`,
                            bottom: 0,
                            zIndex: 0
                        }}>
                            <TimelineGridLines scale={scale} />
                            <TodayMarker scale={scale} />
                        </div>

                        {/* ================= HEADER ROW (Months) ================= */}
                        <div style={{
                            display: 'flex',
                            height: `${HEADER_HEIGHT}px`,
                            position: 'sticky',
                            top: 0,
                            zIndex: 20
                        }}>
                            <div style={{
                                ...cornerStyle,
                                height: '100%',
                                padding: '10px 16px',
                                fontWeight: 600,
                                fontSize: '14px',
                                borderBottom: '1px solid #dee2e6',
                                top: 0
                            }}>
                                {t('Work')}
                            </div>

                            <div style={{ flex: 1, backgroundColor: '#f8f9fa', borderBottom: '1px solid #dee2e6' }}>
                                <div style={{ minWidth: '1400px', height: '100%' }}>
                                    <TimelineGrid scale={scale} />
                                </div>
                            </div>
                        </div>

                        {/* ================= SPRINT HEADER ROW ================= */}
                        <div style={{
                            display: 'flex',
                            height: `${SPRINT_HEADER_HEIGHT}px`,
                            position: 'sticky',
                            top: `${HEADER_HEIGHT}px`,
                            zIndex: 20
                        }}>
                            <div style={{
                                ...cornerStyle,
                                height: '100%',
                                padding: '10px 16px',
                                fontWeight: 600,
                                fontSize: '13px',
                                borderBottom: '1px solid #dee2e6',
                                top: `${HEADER_HEIGHT}px`
                            }}>
                                {t('Sprints')}
                            </div>

                            <div style={{ flex: 1, backgroundColor: '#f5f5f5', borderBottom: '1px solid #dee2e6', position: 'relative' }}>
                                <div style={{ minWidth: '1400px', height: '100%' }}>
                                    {/* --- FIX HERE: Thêm prop scale={scale} --- */}
                                    <SprintHeadersRow sprints={sprints} scale={scale} />
                                </div>
                            </div>
                        </div>

                        {/* ================= MAIN CONTENT (Epics & Tasks) ================= */}
                        <div style={{ position: 'relative', zIndex: 1, minWidth: 'fit-content' }}>
                            {items.length === 0 && (
                                <div className="p-5 text-center text-muted">{t('NoTimelineData')}</div>
                            )}

                            {filteredEpics.map((epic, index) => {
                                const isExpanded = expandedEpics.has(epic.id);
                                const epicTasks = getEpicTasks(epic.id);
                                const hasNoDates = !epic.start || !epic.end;

                                return (
                                    <div key={epic.id}>
                                        <div style={{ display: 'flex', height: '50px' }}>
                                            <div style={{
                                                ...stickyLeftStyle,
                                                padding: '12px 16px',
                                                borderBottom: '1px solid #e1e5e9',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                backgroundColor: hasNoDates ? '#fff3cd' : index % 2 === 0 ? '#ffffff' : '#f8f9fa',
                                                cursor: 'pointer'
                                            }}
                                                 onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e9ecef'}
                                                 onMouseLeave={(e) => e.currentTarget.style.backgroundColor = hasNoDates ? '#fff3cd' : index % 2 === 0 ? '#ffffff' : '#f8f9fa'}
                                                 onClick={() => toggleEpic(epic.id)}
                                            >
                                                <i className={isExpanded ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'} style={{ color: '#6c757d' }} />
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#8b5cf6', flexShrink: 0 }}></div>
                                                <span style={{ fontSize: '14px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                                                    {highlightText(epic.name, searchQuery)}
                                                </span>
                                                {epicTasks.length > 0 && (
                                                    <span style={{ fontSize: '11px', color: '#6c757d', backgroundColor: 'rgba(0,0,0,0.05)', padding: '1px 6px', borderRadius: '10px' }}>
                                                        {epicTasks.length}
                                                    </span>
                                                )}
                                            </div>

                                            <div style={{ flex: 1, borderBottom: '1px solid #e1e5e9', position: 'relative' }}>
                                                <div style={{ minWidth: '1400px', height: '100%', position: 'relative' }}>
                                                    {epic.start && epic.end && (
                                                        <GanttBar item={epic} scale={scale} onBarClick={handleBarClick} onUpdate={handleEpicUpdate} />
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {isExpanded && epicTasks.map(task => (
                                            <div key={task.id} style={{ display: 'flex', height: '40px' }}>
                                                <div style={{
                                                    ...stickyLeftStyle,
                                                    padding: '8px 16px 8px 48px',
                                                    borderBottom: '1px solid #f0f0f0',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    fontSize: '13px',
                                                    backgroundColor: '#fafbfc'
                                                }}>
                                                    <i className="ri-file-list-line" style={{ fontSize: '14px', color: '#adb5bd' }} />
                                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{task.name}</span>
                                                    {task.status && (
                                                        <span style={{ fontSize: '10px', padding: '2px 4px', borderRadius: '3px', backgroundColor: task.status === 'Done' ? '#e3fcef' : '#e9ecef', color: task.status === 'Done' ? '#00875a' : '#6c757d' }}>
                                                            {task.status}
                                                        </span>
                                                    )}
                                                </div>

                                                <div style={{ flex: 1, borderBottom: '1px solid #f0f0f0', position: 'relative', backgroundColor: 'rgba(250,251,252,0.3)' }}>
                                                    <div style={{ minWidth: '1400px', height: '100%', position: 'relative' }}>
                                                        {task.start && task.end && (
                                                            <GanttBar item={task} scale={scale} onBarClick={handleBarClick} />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}

                            <div style={{ display: 'flex', borderBottom: '1px solid #e1e5e9' }}>
                                <div style={{ ...stickyLeftStyle, padding: '12px 16px', backgroundColor: '#fff' }}>
                                    {isAddingEpic ? (
                                        <InputGroup size="sm">
                                            <Form.Control
                                                autoFocus
                                                placeholder={t('NewEpic')}
                                                value={newEpicName}
                                                onChange={e => setNewEpicName(e.target.value)}
                                                onKeyDown={handleKeyPress}
                                                disabled={isCreating}
                                            />
                                            <Button variant="success" onClick={handleCreateEpic} disabled={isCreating}><i className="ri-check-line"/></Button>
                                            <Button variant="outline-secondary" onClick={() => setIsAddingEpic(false)} disabled={isCreating}><i className="ri-close-line"/></Button>
                                        </InputGroup>
                                    ) : (
                                        <Button variant="link" size="sm" onClick={() => setIsAddingEpic(true)} className="text-decoration-none text-muted p-0">
                                            <i className="ri-add-line me-1"/> {t('CreateEpic')}
                                        </Button>
                                    )}
                                </div>
                                <div style={{ flex: 1 }}></div>
                            </div>
                        </div>
                    </div>
                </Card.Body>
            </Card>

            <Modal isOpen={showFiltersModal} toggle={() => setShowFiltersModal(false)} size="lg">
                <ModalHeader toggle={() => setShowFiltersModal(false)}>
                    <i className="ri-filter-line me-2"></i>
                    {t('Filters')}
                </ModalHeader>
                <ModalBody>
                    <Row>
                        <Col md={6}>
                            <FormGroup>
                                <Label className="fw-semibold">
                                    <i className="ri-price-tag-3-line me-2"></i>
                                    {t('Status')}
                                </Label>
                                <div className="d-flex flex-column gap-2">
                                    {STATUS_OPTIONS.map(opt => (
                                        <FormGroup check key={opt.value}>
                                            <Label check>
                                                <input
                                                    type="checkbox"
                                                    checked={filterStatus.includes(opt.value)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setFilterStatus([...filterStatus, opt.value]);
                                                        } else {
                                                            setFilterStatus(filterStatus.filter(s => s !== opt.value));
                                                        }
                                                    }}
                                                    className="me-2"
                                                />
                                                <ReactstrapBadge
                                                    color={opt.badge as any}
                                                    className="me-2"
                                                >
                                                    {t(opt.label)}
                                                </ReactstrapBadge>
                                            </Label>
                                        </FormGroup>
                                    ))}
                                </div>
                            </FormGroup>
                        </Col>

                        <Col md={6}>
                            <FormGroup>
                                <Label className="fw-semibold">
                                    {t('EpicName')}
                                </Label>
                                <div className="d-flex flex-column gap-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                    {allEpics.length === 0 ? (
                                        <p className="text-muted small">{t('NoEpicsAvailable')}</p>
                                    ) : (
                                        allEpics.map(epic => (
                                            <FormGroup check key={epic.id}>
                                                <Label check>
                                                    <input
                                                        type="checkbox"
                                                        checked={filterEpicNames.includes(epic.name)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setFilterEpicNames([...filterEpicNames, epic.name]);
                                                            } else {
                                                                setFilterEpicNames(filterEpicNames.filter(n => n !== epic.name));
                                                            }
                                                        }}
                                                        className="me-2"
                                                    />
                                                    {epic.name}
                                                </Label>
                                            </FormGroup>
                                        ))
                                    )}
                                </div>
                            </FormGroup>
                        </Col>
                    </Row>
                </ModalBody>
                <ModalFooter>
                    <Button
                        color="light"
                        onClick={() => {
                            setFilterStatus([]);
                            setFilterEpicNames([]);
                        }}
                    >
                        {t('ClearAll')}
                    </Button>
                    <Button color="primary" onClick={() => setShowFiltersModal(false)}>
                        {t('ApplyFilters')}
                    </Button>
                </ModalFooter>
            </Modal>

            {/* Export Timeline Modal */}
            <ExportTimelineModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                projectId={projectId}
                items={items}
                allEpics={allEpics}
                sprints={sprints}
            />
        </Container>
    );
};

export default TimelineTab;