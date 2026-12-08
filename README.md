# Leave Planner

A browser-based calendar for customizable tags such as company or school holidays, public holidays, and planned leave. Dates and preferences are stored locally in the current browser, not synchronized between devices. Clearing browser storage removes this data.

## Getting started

```sh
npm install
npm run dev
```

Run `npm test` for date and color tests (Node.js 22.6 or newer), and `npm run build` for type-checking and a production build.

## Using the planner

- Select the month or enter a year in the calendar heading to jump directly to it, or use the navigation buttons. Years 1 through 9999 are supported.
- Click a day to select it; click a selected day again to unselect it. Ctrl-click (Cmd-click on macOS) adds or removes individual days, Shift-click selects a range, and dragging selects the inclusive range.
- Right-click a selected date to mark the current selection. Right-clicking an unselected date selects only that date first. Alternatively, use **Mark selected** with a mouse, touch, or keyboard.
- Assigning a category creates a separate group for each consecutive run. Same-category groups that share dates merge; adjacent groups stay separate. Categories may overlap.
- Add, rename, or remove tags in the sidebar. Removing a tag also removes its marked dates and unsaved list draft after confirmation.
- Marked dates show their category colors across the cell; overlapping categories appear as diagonal segments.
- Right-click a category label or use its **×** to remove its entire group, including any parts in another week or month.
- Edit the category lists in the sidebar and select **Save list**. Each line is a date or inclusive range, such as `01/01/2026 - 07/01/2026`. Four-digit years are required. The date format can be DD/MM/YYYY (default), MM/DD/YYYY, or YYYY/MM/DD.
- Invalid lists are not saved. If the calendar changes while a list has an unsaved draft, discard the draft to load the updated list.
- Change each category's color and choose automatic, dark, or light label text. Automatic text is recommended and adjusts to the chosen color. The theme, colors, text choices, date format, and groups persist locally.

The calendar uses explicit dates, not recurring holidays or automatically fetched holiday lists. Ranges include every calendar day.
