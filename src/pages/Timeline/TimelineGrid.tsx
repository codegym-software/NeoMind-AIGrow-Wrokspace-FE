import React, { useMemo } from 'react';
import { useGanttScale } from '../../hooks/useGanttScale';
import { TimelineScale } from '../../types/timeline.types';
import { eachDayOfInterval } from 'date-fns/eachDayOfInterval';
import { eachWeekOfInterval } from 'date-fns/eachWeekOfInterval';
import { eachMonthOfInterval } from 'date-fns/eachMonthOfInterval';
import { eachQuarterOfInterval } from 'date-fns/eachQuarterOfInterval';
import { eachYearOfInterval } from 'date-fns/eachYearOfInterval';
import format from 'date-fns/format';
import { getQuarter } from 'date-fns/getQuarter';
import { startOfYear } from 'date-fns/startOfYear';

interface TimelineGridProps {
    scale?: TimelineScale;
}

const TimelineGrid: React.FC<TimelineGridProps> = ({ scale = 'week' }) => {
    const { months, getXPosition, viewEnd, totalWidth } = useGanttScale(scale);

    // 1. TÍNH TOÁN DANH SÁCH CHO HÀNG TRÊN (TOP ROW)
    // - Nếu xem Day/Week -> Hàng trên là Tháng (Months)
    // - Nếu xem Month/Quarter -> Hàng trên là Năm (Years)
    const topRowItems = useMemo(() => {
        if (!months.length || !viewEnd) return [];
        const start = months[0];
        const end = viewEnd;
        const interval = { start, end };

        if (scale === 'day' || scale === 'week') {
            // Trả về danh sách tháng như cũ
            return months;
        } else {
            // Trả về danh sách Năm
            return eachYearOfInterval(interval);
        }
    }, [months, viewEnd, scale]);

    // 2. TÍNH TOÁN DANH SÁCH CHO HÀNG DƯỚI (BOTTOM ROW)
    // - Day -> Ngày
    // - Week -> Tuần
    // - Month -> Tháng
    // - Quarter -> Quý
    const subTicks = useMemo(() => {
        if (!months.length || !viewEnd) return [];
        const start = months[0];
        const end = viewEnd;
        const interval = { start, end };

        if (scale === 'day') return eachDayOfInterval(interval);
        if (scale === 'week') return eachWeekOfInterval(interval, { weekStartsOn: 1 });
        if (scale === 'month') return eachMonthOfInterval(interval);
        if (scale === 'quarter') return eachQuarterOfInterval(interval);

        return [];
    }, [months, viewEnd, scale]);

    // Helper: Format nhãn cho hàng trên
    const formatTopLabel = (date: Date) => {
        if (scale === 'day' || scale === 'week') return format(date, 'MMMM yyyy');
        return format(date, 'yyyy');
    };

    // Helper: Tính chiều rộng cho hàng trên (Dynamic width)
    const getTopItemWidth = (date: Date, index: number, items: Date[]) => {
        // Tìm điểm bắt đầu của item tiếp theo
        let nextDate: Date;
        if (index < items.length - 1) {
            nextDate = items[index + 1];
        } else {
            // Item cuối cùng: tính đến viewEnd
            // Nếu là Năm, item tiếp theo là đầu năm sau
            if (scale === 'month' || scale === 'quarter') {
                nextDate = startOfYear(new Date(date.getFullYear() + 1, 0, 1));
                // Fallback nếu viewEnd nhỏ hơn hết năm
                if (nextDate > viewEnd!) nextDate = viewEnd!;
            } else {
                // Logic cũ cho tháng
                nextDate = viewEnd!;
            }
        }

        const xCurrent = getXPosition(date);
        const xNext = getXPosition(nextDate);
        return Math.max(0, xNext - xCurrent);
    };

    return (
        <div className="timeline-grid" style={{ position: 'relative', width: `${totalWidth}px`, height: '100%' }}>

            {/* --- TOP ROW (Tháng hoặc Năm) --- */}
            <div className="timeline-grid-top-row"
                 style={{
                     position: 'absolute', top: 0, left: 0, width: '100%', height: '50%',
                     borderBottom: '1px solid #e0e0e0', backgroundColor: '#fff', zIndex: 6
                 }}
            >
                {topRowItems.map((date: Date, index: number) => {
                    const x = getXPosition(date);
                    const width = getTopItemWidth(date, index, topRowItems as Date[]);

                    return (
                        <div key={`top-${date.toISOString()}`}
                             style={{
                                 position: 'absolute', left: `${x}px`, width: `${width}px`, height: '100%',
                                 borderRight: '1px solid #e0e0e0', display: 'flex', alignItems: 'center',
                                 paddingLeft: '8px', fontWeight: 700, fontSize: '13px', color: '#212529',
                                 overflow: 'hidden', whiteSpace: 'nowrap'
                             }}
                        >
                            {formatTopLabel(date)}
                        </div>
                    );
                })}
            </div>

            {/* --- BOTTOM ROW (Ngày / Tuần / Tháng / Quý) --- */}
            <div className="timeline-grid-sub-row"
                 style={{
                     position: 'absolute', top: '50%', left: 0, width: '100%', height: '50%',
                     backgroundColor: '#f8f9fa', zIndex: 5
                 }}
            >
                {subTicks.map((date: Date) => {
                    const x = getXPosition(date);

                    // Tính nextDate để xác định width
                    let nextDate = new Date(date);
                    if (scale === 'day') nextDate.setDate(date.getDate() + 1);
                    else if (scale === 'week') nextDate.setDate(date.getDate() + 7);
                    else if (scale === 'month') nextDate.setMonth(date.getMonth() + 1);
                    else if (scale === 'quarter') nextDate.setMonth(date.getMonth() + 3); // +3 tháng cho 1 quý

                    const width = getXPosition(nextDate) - x;

                    // Format Label
                    let label = '';
                    if (scale === 'day') label = format(date, 'd');
                    else if (scale === 'week') label = `W${format(date, 'w')}`;
                    else if (scale === 'month') label = format(date, 'MMM');
                    else if (scale === 'quarter') label = `Q${getQuarter(date)}`;

                    const isWeekend = (scale === 'day') && (date.getDay() === 0 || date.getDay() === 6);
                    const isQuarterStart = scale === 'quarter';

                    return (
                        <div key={`sub-${date.toISOString()}`}
                             style={{
                                 position: 'absolute', left: `${x}px`, width: `${width}px`, height: '100%',
                                 borderRight: '1px solid #ebebeb', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                 fontSize: isQuarterStart ? '12px' : '11px',
                                 fontWeight: isQuarterStart ? 600 : 400,
                                 color: isWeekend ? '#ff6b6b' : '#6c757d',
                                 backgroundColor: isWeekend ? 'rgba(255,0,0,0.03)' : 'transparent'
                             }}
                        >
                            {label}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// --- COMPONENT GRID LINES ---
export const TimelineGridLines: React.FC<{ scale?: TimelineScale }> = ({ scale = 'week' }) => {
    const { months, getXPosition, viewEnd, totalWidth } = useGanttScale(scale);

    const ticks = useMemo(() => {
        if (!months.length || !viewEnd) return [];
        const interval = { start: months[0], end: viewEnd };

        if (scale === 'day') return eachDayOfInterval(interval);
        if (scale === 'week') return eachWeekOfInterval(interval, { weekStartsOn: 1 });
        if (scale === 'month') return eachMonthOfInterval(interval);
        if (scale === 'quarter') return eachQuarterOfInterval(interval);
        return eachMonthOfInterval(interval);
    }, [months, viewEnd, scale]);

    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: `${totalWidth}px`, height: '100%', zIndex: 0, pointerEvents: 'none' }}>
            {ticks.map((date: Date) => {
                const x = getXPosition(date);
                // Xác định đường kẻ đậm nhạt
                let isMajorLine = false;
                if (scale === 'day') isMajorLine = date.getDate() === 1;
                if (scale === 'week') isMajorLine = false;
                if (scale === 'month') isMajorLine = date.getMonth() === 0; // Đầu năm
                if (scale === 'quarter') isMajorLine = date.getMonth() === 0; // Đầu năm

                return (
                    <div key={`line-${date.toISOString()}`}
                         style={{
                             position: 'absolute', left: `${x}px`, top: 0, bottom: 0, width: '1px',
                             backgroundColor: isMajorLine ? '#adb5bd' : '#f1f3f5'
                         }}
                    />
                );
            })}
        </div>
    );
};

export default TimelineGrid;