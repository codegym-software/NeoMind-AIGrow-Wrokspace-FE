import React, { useState, useRef, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Form, FormGroup, Label, Input, UncontrolledDropdown, DropdownToggle, DropdownMenu, DropdownItem } from 'reactstrap';
import html2canvas from 'html2canvas';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { TimelineScale } from '../../types/timeline.types';
import TimelineGrid, { TimelineGridLines } from './TimelineGrid';
import SprintHeadersRow from './SprintHeadersRow';
import GanttBar from './GanttBar';
import TodayMarker from './TodayMarker';
import { TimelineItem } from '../../apiCaller/timeline';

interface ExportTimelineModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    items: TimelineItem[];
    allEpics: TimelineItem[];
    sprints: any[];
}

// CONSTANTS FOR LAYOUT (same as TimelineTab)
const LEFT_COL_WIDTH = 300;
const HEADER_HEIGHT = 60;
const SPRINT_HEADER_HEIGHT = 50;
const TOTAL_HEADER_HEIGHT = HEADER_HEIGHT + SPRINT_HEADER_HEIGHT;

const ExportTimelineModal: React.FC<ExportTimelineModalProps> = ({
    isOpen,
    onClose,
    projectId,
    items,
    allEpics,
    sprints
}) => {
    const { t } = useTranslation();
    
    // Form states
    const [scale, setScale] = useState<TimelineScale>('month');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [isExporting, setIsExporting] = useState(false);
    
    const previewRef = useRef<HTMLDivElement>(null);

    // Initialize dates on mount - always start from beginning of month
    useEffect(() => {
        if (isOpen) {
            const today = new Date();
            
            // Start from beginning of current month
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            
            // End 6 months later
            const endOfPeriod = new Date(today.getFullYear(), today.getMonth() + 6, 0); // Last day of 6 months later
            
            setStartDate(formatDateForInput(startOfMonth));
            setEndDate(formatDateForInput(endOfPeriod));
        }
    }, [isOpen]);

    const formatDateForInput = (date: Date): string => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Normalize dates to start/end of month
    const normalizeToMonthBoundaries = (start: string, end: string) => {
        const startDateObj = new Date(start);
        const endDateObj = new Date(end);
        
        // Start from beginning of start month
        const normalizedStart = new Date(startDateObj.getFullYear(), startDateObj.getMonth(), 1);
        
        // End at last day of end month
        const normalizedEnd = new Date(endDateObj.getFullYear(), endDateObj.getMonth() + 1, 0);
        
        return { normalizedStart, normalizedEnd };
    };

    // Calculate timeline width based on date range and scale
    const calculateTimelineWidth = () => {
        if (!startDate || !endDate) return 4800;
        
        const { normalizedStart, normalizedEnd } = normalizeToMonthBoundaries(startDate, endDate);
        const diffTime = Math.abs(normalizedEnd.getTime() - normalizedStart.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Width based on scale
        let pixelsPerDay = 8;
        if (scale === 'week') pixelsPerDay = 12;
        if (scale === 'month') pixelsPerDay = 8;
        if (scale === 'quarter') pixelsPerDay = 4;
        
        const calculatedWidth = diffDays * pixelsPerDay;
        
        // Minimum 3000px, maximum 12000px
        return Math.min(Math.max(calculatedWidth, 3000), 12000);
    };

    const timelineWidth = calculateTimelineWidth();

    // Filter items based on date range
    const filteredItems = React.useMemo(() => {
        if (!startDate || !endDate) return items;
        
        const { normalizedStart, normalizedEnd } = normalizeToMonthBoundaries(startDate, endDate);
        
        return items.filter(item => {
            const itemStartDate = item.start || item.start_date;
            const itemEndDate = item.end || item.end_date;
            if (!itemStartDate || !itemEndDate) return false;
            
            const itemStart = new Date(itemStartDate);
            const itemEnd = new Date(itemEndDate);
            
            // Check if item overlaps with selected date range
            return itemStart <= normalizedEnd && itemEnd >= normalizedStart;
        });
    }, [items, startDate, endDate]);

    // Filter epics based on date range
    const filteredEpics = React.useMemo(() => {
        if (!startDate || !endDate) return allEpics;
        
        const { normalizedStart, normalizedEnd } = normalizeToMonthBoundaries(startDate, endDate);
        
        return allEpics.filter(epic => {
            const epicStartDate = epic.start || epic.start_date;
            const epicEndDate = epic.end || epic.end_date;
            if (!epicStartDate || !epicEndDate) return false;
            
            const epicStart = new Date(epicStartDate);
            const epicEnd = new Date(epicEndDate);
            
            return epicStart <= normalizedEnd && epicEnd >= normalizedStart;
        });
    }, [allEpics, startDate, endDate]);

    // Get tasks for a specific epic
    const getEpicTasks = (epicId: string) => {
        return filteredItems.filter(item => item.type === 'task' && item.parent === epicId);
    };

    const handleExport = async () => {
        if (!startDate || !endDate) {
            toast.warning('Please select start date and end date');
            return;
        }

        if (new Date(startDate) > new Date(endDate)) {
            toast.warning('Start date must be before end date');
            return;
        }

        const elementToCapture = previewRef.current;
        
        if (elementToCapture) {
            setIsExporting(true);
            try {
                // Wait a bit for the preview to fully render
                await new Promise(resolve => setTimeout(resolve, 500));

                const canvas = await html2canvas(elementToCapture, {
                    scale: 2, // Higher quality
                    useCORS: true,
                    backgroundColor: '#ffffff',
                    logging: false,
                    windowWidth: elementToCapture.scrollWidth,
                    windowHeight: elementToCapture.scrollHeight
                });

                // Convert to image and download
                const image = canvas.toDataURL('image/png');
                const link = document.createElement('a');
                link.href = image;
                
                // Format: timeline_2025-11_to_2026-04_months.png
                const startMonth = startDate.substring(0, 7); // YYYY-MM
                const endMonth = endDate.substring(0, 7); // YYYY-MM
                link.download = `timeline_${startMonth}_to_${endMonth}_${scale}.png`;
                
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                toast.success('Timeline exported successfully!');
                onClose();
            } catch (error) {
                console.error('Export failed:', error);
                toast.error('Failed to export timeline image');
            } finally {
                setIsExporting(false);
            }
        }
    };

    const handleExportCSV = () => {
        if (!startDate || !endDate) {
            toast.warning('Please select start date and end date');
            return;
        }

        if (new Date(startDate) > new Date(endDate)) {
            toast.warning('Start date must be before end date');
            return;
        }

        setIsExporting(true);
        try {
            // CSV Header
            const headers = [
                'Type',
                'ID', 
                'Epic Name',
                'Task Name',
                'Status',
                'Priority',
                'Start Date',
                'End Date',
                'Duration (days)',
                'Assignee',
                'Sprint',
                'Tags',
                'Progress (%)',
                'Tasks Completed',
                'Total Tasks'
            ];
            
            // CSV Rows - Include both epics and their tasks
            const rows: string[][] = [];
            
            filteredEpics.forEach(epic => {
                const epicStartDate = epic.start || epic.start_date || '';
                const epicEndDate = epic.end || epic.end_date || '';
                
                // Calculate duration
                let epicDuration = 0;
                if (epicStartDate && epicEndDate) {
                    const start = new Date(epicStartDate);
                    const end = new Date(epicEndDate);
                    epicDuration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                }
                
                const completed = epic.completedTasks || epic.completed_tasks || 0;
                const total = epic.taskCount || epic.task_count || 0;
                const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
                
                // Epic row
                rows.push([
                    'Epic',
                    epic.id,
                    `"${epic.name.replace(/"/g, '""')}"`,
                    '',
                    epic.status || 'active',
                    '',
                    epicStartDate,
                    epicEndDate,
                    epicDuration.toString(),
                    '',
                    '',
                    '',
                    progress.toString(),
                    completed.toString(),
                    total.toString()
                ]);
                
                // Get tasks for this epic
                const tasks = getEpicTasks(epic.id);
                tasks.forEach(task => {
                    const taskStartDate = task.start || task.start_date || '';
                    const taskEndDate = task.end || task.end_date || '';
                    
                    let taskDuration = 0;
                    if (taskStartDate && taskEndDate) {
                        const start = new Date(taskStartDate);
                        const end = new Date(taskEndDate);
                        taskDuration = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                    }
                    
                    // Find sprint name
                    const sprintName = task.sprintId || task.sprint_id 
                        ? sprints.find(s => s.id === (task.sprintId || task.sprint_id))?.name || ''
                        : '';
                    
                    rows.push([
                        'Task',
                        task.id,
                        `"${epic.name.replace(/"/g, '""')}"`, // Parent epic name
                        `"${task.name.replace(/"/g, '""')}"`,
                        task.status || '',
                        (task as any).priority || '',
                        taskStartDate,
                        taskEndDate,
                        taskDuration.toString(),
                        '', // Assignee - would need to fetch from task data
                        sprintName,
                        ((task as any).tags || '').replace(/"/g, '""'),
                        ((task as any).progress || 0).toString(),
                        '',
                        ''
                    ]);
                });
            });
            
            // Create CSV content
            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.join(','))
            ].join('\n');
            
            // Add BOM for UTF-8 to support Vietnamese characters in Excel
            const BOM = '\uFEFF';
            const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            link.href = url;
            
            // Format: timeline_2025-11_to_2026-04.csv
            const startMonth = startDate.substring(0, 7);
            const endMonth = endDate.substring(0, 7);
            link.download = `timeline_${startMonth}_to_${endMonth}.csv`;
            
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            toast.success('Timeline exported to CSV successfully!');
            onClose();
        } catch (error) {
            console.error('CSV export failed:', error);
            toast.error('Failed to export CSV');
        } finally {
            setIsExporting(false);
        }
    };

    const getStatusBadge = (status: string | undefined) => {
        if (!status) return 'secondary';
        switch (status) {
            case 'active': return 'info';
            case 'completed': return 'success';
            case 'planned': return 'secondary';
            case 'cancelled': return 'danger';
            case 'paused': return 'warning';
            default: return 'secondary';
        }
    };

    const stickyLeftStyle: React.CSSProperties = {
        position: 'sticky',
        left: 0,
        zIndex: 10,
        backgroundColor: '#f8f9fa',
        borderRight: '1px solid #e1e5e9',
        width: `${LEFT_COL_WIDTH}px`,
        minWidth: `${LEFT_COL_WIDTH}px`,
    };

    return (
        <Modal isOpen={isOpen} toggle={onClose} size="xl" style={{ maxWidth: '90vw' }}>
            <ModalHeader toggle={onClose}>
                Export image
                <div className="text-muted small mt-1">Required fields are marked with an asterisk *</div>
            </ModalHeader>
            <ModalBody>
                <div className="row">
                    {/* LEFT SIDE: Controls */}
                    <div className="col-md-3">
                        <FormGroup>
                            <Label for="timelineView">Timeline view</Label>
                            <Input
                                type="select"
                                id="timelineView"
                                value={scale}
                                onChange={(e) => setScale(e.target.value as TimelineScale)}
                            >
                                <option value="week">Weeks</option>
                                <option value="month">Months</option>
                                <option value="quarter">Quarters</option>
                            </Input>
                        </FormGroup>

                        <FormGroup>
                            <Label for="startDate">
                                Start date <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="month"
                                id="startDate"
                                value={startDate ? startDate.substring(0, 7) : ''}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        // Convert YYYY-MM to YYYY-MM-01
                                        setStartDate(e.target.value + '-01');
                                    }
                                }}
                                required
                            />
                        </FormGroup>

                        <FormGroup>
                            <Label for="endDate">
                                End date <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="month"
                                id="endDate"
                                value={endDate ? endDate.substring(0, 7) : ''}
                                onChange={(e) => {
                                    if (e.target.value) {
                                        // Convert YYYY-MM to last day of that month
                                        const [year, month] = e.target.value.split('-');
                                        const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
                                        setEndDate(`${e.target.value}-${String(lastDay).padStart(2, '0')}`);
                                    }
                                }}
                                required
                            />
                        </FormGroup>
                    </div>

                    {/* RIGHT SIDE: Preview */}
                    <div className="col-md-9">
                        <Label>Preview</Label>
                        <div
                            style={{
                                backgroundColor: '#2b2b2b',
                                padding: '20px',
                                borderRadius: '4px',
                                maxHeight: '600px',
                                overflow: 'auto'
                            }}
                        >
                            {/* Preview Container */}
                            <div
                                ref={previewRef}
                                id="timeline-export-preview"
                                style={{
                                    backgroundColor: '#ffffff',
                                    width: 'fit-content',
                                    minWidth: '100%',
                                    position: 'relative',
                                    minHeight: '400px'
                                }}
                            >

                                {/* HEADER ROW (Months/Quarters) */}
                                <div style={{
                                    display: 'flex',
                                    height: `${HEADER_HEIGHT}px`,
                                    borderBottom: '1px solid #dee2e6'
                                }}>
                                    <div style={{
                                        ...stickyLeftStyle,
                                        height: '100%',
                                        padding: '10px 16px',
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        position: 'static'
                                    }}>
                                        Work
                                    </div>

                                    <div style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
                                        <div style={{ width: `${timelineWidth}px`, height: '100%' }}>
                                            <TimelineGrid scale={scale} />
                                        </div>
                                    </div>
                                </div>

                                {/* SPRINT HEADERS ROW */}
                                <div style={{
                                    display: 'flex',
                                    height: `${SPRINT_HEADER_HEIGHT}px`,
                                    borderBottom: '1px solid #dee2e6',
                                    position: 'relative'
                                }}>
                                    <div style={{
                                        ...stickyLeftStyle,
                                        height: '100%',
                                        padding: '8px 16px',
                                        fontWeight: 500,
                                        fontSize: '13px',
                                        color: '#6c757d',
                                        position: 'static'
                                    }}>
                                        Sprints
                                    </div>

                                    <div style={{ flex: 1, backgroundColor: '#ffffff', position: 'relative' }}>
                                        {/* Today marker across all rows */}
                                        <div style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            pointerEvents: 'none',
                                            zIndex: 5
                                        }}>
                                            <TodayMarker scale={scale} />
                                        </div>
                                        <div style={{ width: `${timelineWidth}px`, height: '100%' }}>
                                            <SprintHeadersRow sprints={sprints} scale={scale} />
                                        </div>
                                    </div>
                                </div>

                                {/* EPICS ONLY (No Tasks) */}
                                {filteredEpics.length > 0 ? (
                                    filteredEpics.map(epic => {
                                        return (
                                            <div
                                                key={epic.id}
                                                style={{
                                                    display: 'flex',
                                                    minHeight: '60px',
                                                    borderBottom: '1px solid #e9ecef',
                                                    position: 'relative'
                                                }}
                                            >
                                                <div style={{
                                                    ...stickyLeftStyle,
                                                    padding: '16px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '12px',
                                                    position: 'static'
                                                }}>
                                                    <i className="ri-folder-line" style={{ color: '#8b5cf6', fontSize: '18px' }}></i>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>
                                                            {epic.name}
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                            {epic.status && (
                                                                <span
                                                                    className={`badge bg-${getStatusBadge(epic.status)}`}
                                                                    style={{ fontSize: '11px' }}
                                                                >
                                                                    {epic.status}
                                                                </span>
                                                            )}
                                                            {epic.taskCount > 0 && (
                                                                <span style={{ fontSize: '12px', color: '#6c757d' }}>
                                                                    {epic.completedTasks || 0}/{epic.taskCount} tasks
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ flex: 1, position: 'relative', backgroundColor: '#ffffff' }}>
                                                    {/* Grid lines for this row */}
                                                    <div style={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        width: '100%',
                                                        height: '100%',
                                                        zIndex: 0,
                                                        minHeight: '60px'
                                                    }}>
                                                        <TimelineGridLines scale={scale} />
                                                    </div>
                                                    <div style={{ width: `${timelineWidth}px`, position: 'relative', minHeight: '60px', zIndex: 1 }}>
                                                        {(epic.start || epic.start_date) && (epic.end || epic.end_date) && (
                                                            <GanttBar
                                                                item={epic}
                                                                scale={scale}
                                                                onBarClick={() => {}}
                                                                onUpdate={async () => {}}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={{ padding: '40px', textAlign: 'center', color: '#6c757d' }}>
                                        No epics found in the selected date range
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </ModalBody>
            <ModalFooter>
                <Button color="secondary" onClick={onClose} disabled={isExporting}>
                    Cancel
                </Button>
                <UncontrolledDropdown>
                    <DropdownToggle color="primary" caret={false} disabled={isExporting || !startDate || !endDate}>
                        {isExporting ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Exporting...
                            </>
                        ) : (
                            <>
                                <i className="ri-more-2-fill"></i>
                            </>
                        )}
                    </DropdownToggle>
                    <DropdownMenu>
                        <DropdownItem onClick={handleExport} disabled={isExporting}>
                            <i className="ri-image-line me-2"></i>
                            Export as Image (PNG)
                        </DropdownItem>
                        <DropdownItem onClick={handleExportCSV} disabled={isExporting}>
                            <i className="ri-file-excel-line me-2"></i>
                            Export as CSV
                        </DropdownItem>
                    </DropdownMenu>
                </UncontrolledDropdown>
            </ModalFooter>
        </Modal>
    );
};

export default ExportTimelineModal;
