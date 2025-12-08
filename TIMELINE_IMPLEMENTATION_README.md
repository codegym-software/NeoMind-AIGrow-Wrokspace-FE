# Timeline Tab - Gantt Chart Implementation

## 📋 Tổng quan

TimelineTab là component hiển thị tiến độ dự án dưới dạng **Gantt Chart**, cho phép theo dõi Epic và Sprint theo timeline.

## 🎯 Tính năng

### ✅ Đã hoàn thành

1. **Timeline Visualization**
   - Hiển thị Epic và Sprint trên Gantt chart
   - Thanh Sprint headers ở đầu biểu đồ
   - Progress bar trên mỗi item
   - Grid theo tháng với vertical lines

2. **Interactive Features**
   - Click vào bar để xem chi tiết
   - Hover tooltip hiển thị thông tin
   - Today marker (dấu hiện tại)
   - Scroll to Today button

3. **View Controls**
   - 3 chế độ xem: Day / Week / Month
   - Zoom in/out timeline
   - Responsive design

### 🚧 Chưa hoàn thành (cần cài date-fns)

- Drag & Drop để thay đổi dates
- Filter theo Epic, Sprint, Status
- Export to PNG/PDF
- Real-time updates

## 📦 Cài đặt Dependencies

```bash
npm install date-fns
```

## 🔌 API Requirements

Timeline Tab cần các API endpoints sau:

### 1. Get Timeline Data
```
GET /api/projects/{projectId}/timeline
```

**Response format:**
```json
{
  "message": "Timeline retrieved successfully",
  "data": [
    {
      "id": "epic-1",
      "name": "Epic Title",
      "start": "2025-12-01",
      "end": "2025-12-31",
      "type": "epic",
      "progress": 0.65,
      "color": "#9333ea",
      "taskCount": 10,
      "completedTasks": 6
    },
    {
      "id": "sprint-1",
      "name": "Sprint 1",
      "start": "2025-12-01",
      "end": "2025-12-14",
      "type": "sprint",
      "status": "active",
      "progress": 0.8
    }
  ]
}
```

## 📁 Cấu trúc Files

```
src/
├── types/
│   └── timeline.types.ts          # TypeScript interfaces
├── apiCaller/
│   └── timeline.ts                # API functions (đã có)
├── hooks/
│   ├── useTimelineData.ts         # Fetch data hook
│   └── useGanttScale.ts           # Gantt calculations
├── pages/
│   └── Timeline/
│       ├── index.ts               # Exports
│       ├── TimelineTab.tsx        # Main container
│       ├── TimelineHeader.tsx     # Toolbar
│       ├── TimelineGrid.tsx       # Calendar grid
│       ├── SprintHeadersRow.tsx   # Sprint blocks
│       ├── GanttBar.tsx           # Bar component
│       └── TodayMarker.tsx        # Today line
└── assets/scss/pages/
    └── Timeline.scss              # Styles
```

## 🚀 Sử dụng

### Trong ProjectDetails

Timeline Tab đã được tích hợp vào ProjectDetails với tab navigation:

```tsx
// src/pages/ProjectsDetails/Section.tsx
import TimelineTab from '../Timeline/TimelineTab';

// Tab 5 = Timeline
<TabPane tabId="5">
  {projectId && <TimelineTab projectId={projectId} />}
</TabPane>
```

### Standalone Usage

```tsx
import { TimelineTab } from './pages/Timeline';

function MyComponent() {
  return <TimelineTab projectId="your-project-id" />;
}
```

## 🎨 Customization

### Thay đổi màu sắc

Edit `src/assets/scss/pages/Timeline.scss`:

```scss
.gantt-bar {
  // Epic color
  &.epic {
    background-color: #9333ea; // Purple
  }
  
  // Sprint color
  &.sprint {
    background-color: #3b82f6; // Blue
  }
}
```

### Thay đổi scale mặc định

Edit `src/pages/Timeline/TimelineTab.tsx`:

```tsx
const [scale, setScale] = useState<TimelineScale>('week'); 
// Change to 'day' or 'month'
```

### Thay đổi view range

Edit `src/hooks/useGanttScale.ts`:

```tsx
const start = startOfMonth(addMonths(now, -2)); // 2 months before
const end = endOfMonth(addMonths(now, 4));      // 4 months after
```

## 🐛 Troubleshooting

### 1. "Cannot find module 'date-fns'"

**Solution:**
```bash
npm install date-fns
```

### 2. "Timeline data is empty"

**Kiểm tra:**
- Epic và Sprint có `start_date` và `end_date` không null
- API endpoint `/timeline` trả về đúng format
- Console log để xem response data

### 3. "Bars không hiển thị"

**Kiểm tra:**
- Date format phải là ISO string: `"YYYY-MM-DD"`
- `start` và `end` phải hợp lệ
- Check console errors

### 4. "Today marker không đúng vị trí"

**Solution:**
- Clear cache và reload
- Kiểm tra timezone của server/client

## 🔄 Next Steps

### Phase 1: Fix Dependencies
```bash
npm install date-fns
```

### Phase 2: Update useTimelineData hook
Fix eslint warning về useEffect dependency

### Phase 3: Test API Integration
- Tạo Epic và Sprint có dates
- Test API endpoint `/timeline`
- Verify response format

### Phase 4: Implement Drag & Drop
- Add `react-dnd` library
- Update API calls for date changes

### Phase 5: Add Filters
- Filter by Epic
- Filter by Sprint status
- Search functionality

## 📞 Support

Nếu gặp vấn đề, check:
1. Console logs (useTimelineData có fetch data không?)
2. Network tab (API có trả về data không?)
3. Component render (có lỗi UI không?)

## 📝 Notes

- Timeline Tab dùng API đã có sẵn trong `src/apiCaller/timeline.ts`
- Component hoạt động với response format hiện tại của backend
- Cần cài `date-fns` để loại bỏ compile errors
- Timeline được tích hợp vào ProjectDetails tab 5
