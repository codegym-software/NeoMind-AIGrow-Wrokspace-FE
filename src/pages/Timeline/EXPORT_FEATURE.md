# Export Timeline Image Feature

## 📸 Overview
This feature allows users to export the entire Timeline/Gantt Chart view as a PNG image, similar to JIRA/Trello export functionality.

## 🚀 Usage

### User Flow
1. Navigate to the **Timeline Tab** in your project
2. Click the **"Export Image"** button (top-right corner)
3. Configure export options:
   - **Timeline View**: Select scale (Days, Weeks, Months, Quarters)
   - **Start Date**: Select the beginning date for export range
   - **End Date**: Select the ending date for export range
4. Preview the timeline in the modal
5. Click **"Export"** to download the PNG file

### Export Options

#### Timeline View (Scale)
- **Days**: Detailed daily view
- **Weeks**: Weekly view (default)
- **Months**: Monthly overview
- **Quarters**: Quarterly high-level view

#### Date Range
- **Start Date** (Required): Beginning of the export range
- **End Date** (Required): End of the export range
- Only epics and tasks that overlap with this date range will be included

## 🛠️ Technical Implementation

### Technologies Used
- **html2canvas**: Converts DOM elements to canvas/image
- **React**: Component-based UI
- **Reactstrap**: Modal components
- **TypeScript**: Type safety

### Components
- `ExportTimelineModal.tsx`: Main export modal component
- `TimelineTab.tsx`: Integrated with "Export Image" button

### Key Features
- ✅ Live preview before export
- ✅ Configurable scale and date range
- ✅ High-quality export (2x scale)
- ✅ Automatic file naming with date range
- ✅ Loading state during export
- ✅ Error handling with toast notifications

## 📦 Dependencies
```json
{
  "html2canvas": "^1.4.1"
}
```

## 🔧 Configuration

### File Naming Convention
Exported files are named automatically:
```
timeline_export_{startDate}_to_{endDate}.png
```
Example: `timeline_export_2025-08-19_to_2026-01-06.png`

### Image Quality
- **Scale**: 2x (high resolution)
- **Format**: PNG
- **Background**: White (#ffffff)
- **CORS**: Enabled for external resources

## 💡 Tips
1. **Large date ranges**: May take longer to render and result in larger file sizes
2. **Scale selection**: 
   - Use "Days" for short sprints (1-2 weeks)
   - Use "Weeks" for normal sprints (2-4 weeks)
   - Use "Months" for quarterly planning
   - Use "Quarters" for annual roadmaps
3. **Preview**: Always check the preview before exporting to ensure desired content

## 🐛 Troubleshooting

### Issue: Export button not visible
- **Solution**: Check that you're on the Timeline tab of a project

### Issue: Export takes too long
- **Solution**: Reduce the date range or change scale to a higher level (e.g., from Days to Weeks)

### Issue: Empty export
- **Solution**: Ensure there are epics/tasks in the selected date range

### Issue: Export failed error
- **Solution**: 
  1. Check browser console for detailed error
  2. Ensure start date is before end date
  3. Try refreshing the page and exporting again

## 📝 Example Use Cases
1. **Sprint Review**: Export sprint timeline for presentation
2. **Stakeholder Reports**: Share visual roadmap with management
3. **Documentation**: Include timeline in project documentation
4. **Team Sync**: Share current project status visually
5. **Archive**: Keep snapshots of project timelines over time

## 🔮 Future Enhancements
- [ ] Export to PDF format
- [ ] Export to SVG for scalability
- [ ] Include additional metadata (project name, export date)
- [ ] Batch export multiple sprints
- [ ] Custom color schemes for export
- [ ] Export with filters applied (e.g., by assignee, status)
