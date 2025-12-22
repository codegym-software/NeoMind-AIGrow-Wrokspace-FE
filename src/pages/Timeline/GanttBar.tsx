import React, { useState } from 'react';
import { TimelineItem } from '../../apiCaller/timeline';
import { useGanttScale } from '../../hooks/useGanttScale';
import { useEpicDragDrop } from '../../hooks/useEpicDragDrop';
import { TimelineScale } from '../../types/timeline.types';
import { format, differenceInDays } from 'date-fns';
import { parseISO } from 'date-fns/parseISO';
import '../../assets/scss/pages/GanttBar.scss';

interface GanttBarProps {
    item: TimelineItem;
    scale?: TimelineScale;
    onBarClick?: (item: TimelineItem) => void;
    onUpdate?: (itemId: string, startDate: string, endDate: string) => Promise<void>;
}

const GanttBar: React.FC<GanttBarProps> = ({ item, scale = 'week', onBarClick, onUpdate }) => {
    const { getXPosition, getBarWidth, pixelsPerDay } = useGanttScale(scale);
    const [isHovered, setIsHovered] = useState(false);

    const { isDraggable, dragState, previewDates, handleDragStart } = useEpicDragDrop({
        item,
        pixelsPerDay,
        onUpdate: onUpdate || (async () => {})
    });

    if (!item.start || !item.end) {
        return null;
    }

    try {
        const originalStartDate = parseISO(item.start);
        const originalEndDate = parseISO(item.end);

        const displayStartDate = previewDates?.start || originalStartDate;
        const displayEndDate = previewDates?.end || originalEndDate;

        const x = getXPosition(displayStartDate);
        const width = getBarWidth(displayStartDate, displayEndDate);

        const totalDays = differenceInDays(displayEndDate, displayStartDate);
        const originalDays = differenceInDays(originalEndDate, originalStartDate);
        const deltaDays = totalDays - originalDays;

        const barColor = item.type === 'epic' ? '#c084fc' : item.color || '#3b82f6';
        const progressPercent = item.progress || 0;

        const isEpic = item.type === 'epic';
        const cursor = isDraggable ? (dragState.isDragging ? 'grabbing' : 'grab') : 'pointer';

        // CSS chung cho label để tránh lặp code
        const labelStyle: React.CSSProperties = {
            position: 'absolute',
            top: '50%',                    // Đưa mép trên về giữa
            transform: 'translateY(-50%)', // Kéo lên 50% chiều cao của chính nó -> Căn giữa hoàn hảo
            backgroundColor: '#1f2937',
            color: 'white',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '11px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            zIndex: 1001,
            display: 'flex',
            alignItems: 'center',
            height: '24px' // Cố định chiều cao label cho đẹp
        };

        return (
            <div
                className={`gantt-bar gantt-bar--${item.type} ${dragState.isDragging ? 'gantt-bar--dragging' : ''}`}
                style={{
                    position: 'absolute',
                    left: `${x}px`,
                    width: `${width}px`,
                    height: '32px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: barColor,
                    borderRadius: '4px',
                    cursor,
                    transition: dragState.isDragging ? 'none' : 'all 0.2s',
                    overflow: 'visible', // Quan trọng: để label hiển thị ra ngoài
                    opacity: dragState.isDragging ? 0.8 : 1,
                    boxShadow: dragState.isDragging ? '0 4px 12px rgba(0,0,0,0.3)' : '0 2px 4px rgba(0,0,0,0.1)',
                    zIndex: dragState.isDragging ? 1000 : 1,
                    userSelect: 'none'
                }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onMouseDown={(e) => {
                    if (isDraggable && onUpdate) {
                        handleDragStart(e, 'move');
                    }
                }}
                onClick={(e) => {
                    if (!dragState.isDragging) {
                        onBarClick?.(item);
                    }
                }}
            >
                {/* Left Resize Handle */}
                {isDraggable && onUpdate && (
                    <div
                        className="resize-handle resize-handle-left"
                        style={{
                            position: 'absolute', left: 0, top: 0, bottom: 0, width: '8px',
                            cursor: 'ew-resize', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            backgroundColor: isEpic ? '#9333ea' : 'transparent', borderRadius: '4px 0 0 4px'
                        }}
                        onMouseDown={(e) => { e.stopPropagation(); handleDragStart(e, 'resize-left'); }}
                    >
                        <div style={{ width: '3px', height: '60%', backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '2px' }} />
                    </div>
                )}

                {/* --- START DATE LABEL (LEFT) --- */}
                {(isHovered || dragState.isDragging) && (
                    <div style={{
                        ...labelStyle,
                        right: '100%',     // Dính vào mép trái của bar
                        marginRight: '12px' // Cách ra một chút
                    }}>
                        {/* Mũi tên nhỏ hướng vào bar (Jira style) */}
                        <i className="ri-arrow-right-line me-1" style={{ fontSize: '10px', opacity: 0.7 }}></i>
                        {format(displayStartDate, 'MMM dd, yyyy')}

                        {isEpic && dragState.isDragging && dragState.dragType === 'resize-left' && deltaDays !== 0 && (
                            <span style={{ marginLeft: '6px', color: deltaDays > 0 ? '#34d399' : '#f87171' }}>
                                {deltaDays > 0 ? '+' : ''}{deltaDays}d
                            </span>
                        )}
                    </div>
                )}

                {/* --- END DATE LABEL (RIGHT) --- */}
                {(isHovered || dragState.isDragging) && (
                    <div style={{
                        ...labelStyle,
                        left: '100%',      // Dính vào mép phải của bar
                        marginLeft: '12px' // Cách ra một chút
                    }}>
                        {format(displayEndDate, 'MMM dd, yyyy')}
                        <span style={{ backgroundColor: '#374151', padding: '0 4px', borderRadius: '2px', fontSize: '10px', color: '#d1d5db', marginLeft: '6px' }}>
                            {totalDays}d
                        </span>
                        {isEpic && dragState.isDragging && dragState.dragType === 'resize-right' && deltaDays !== 0 && (
                            <span style={{ marginLeft: '6px', color: deltaDays > 0 ? '#34d399' : '#f87171' }}>
                                {deltaDays > 0 ? '+' : ''}{deltaDays}
                            </span>
                        )}
                    </div>
                )}

                {/* Move Delta Label (Center - Top) - Cái này giữ nguyên ở trên để dễ nhìn khi move */}
                {isEpic && dragState.isDragging && dragState.dragType === 'move' && deltaDays !== 0 && (
                    <div
                        style={{
                            position: 'absolute',
                            left: '50%', transform: 'translateX(-50%)',
                            top: '-32px', // Vẫn để ở trên khi đang move cả thanh
                            backgroundColor: deltaDays > 0 ? '#10b981' : '#ef4444',
                            color: 'white', padding: '4px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 700,
                            boxShadow: '0 2px 12px rgba(0,0,0,0.3)', zIndex: 1002, whiteSpace: 'nowrap'
                        }}
                    >
                        {deltaDays > 0 ? '+' : ''}{deltaDays} days
                    </div>
                )}

                {/* Progress bar */}
                <div className="gantt-bar-progress"
                     style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${progressPercent * 100}%`, backgroundColor: 'rgba(255, 255, 255, 0.3)', transition: 'width 0.3s', pointerEvents: 'none' }}
                />

                {/* Right Resize Handle */}
                {isDraggable && onUpdate && (
                    <div
                        className="resize-handle resize-handle-right"
                        style={{
                            position: 'absolute', right: 0, top: 0, bottom: 0, width: '8px',
                            cursor: 'ew-resize', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            backgroundColor: isEpic ? '#9333ea' : 'transparent', borderRadius: '0 4px 4px 0'
                        }}
                        onMouseDown={(e) => { e.stopPropagation(); handleDragStart(e, 'resize-right'); }}
                    >
                        <div style={{ width: '3px', height: '60%', backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '2px' }} />
                    </div>
                )}
            </div>
        );
    } catch (error) {
        console.error('Error rendering gantt bar:', error);
        return null;
    }
};

export default GanttBar;