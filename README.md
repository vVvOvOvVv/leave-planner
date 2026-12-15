# Leave Planner

A browser-based calendar for customizable tags such as company or school holidays, public holidays, and planned leave. Dates and preferences are stored locally in the current browser, not synchronized between devices. Clearing browser storage removes this data.

[![Vue3](https://img.shields.io/badge/TS-Vue3-blue)](https://vuejs.org) [![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-purple)](https://tailwindcss.com/)

[![Leave.Planner](https://img.shields.io/badge/Leave.Planner-1.0-green)](https://github.com/vVvOvOvVv/leave-planner)

## Getting started

```sh
npm install
npm run dev
```

Run `npm test` for date and color tests (Node.js 22.6 or newer), and `npm run build` for type-checking and a production build.

## Using the planner

- Select the month or enter a year in the calendar heading to jump directly to it, or use the navigation buttons. Years 1 through 9999 are supported.
- Click a day to select it; click a selected day again to unselect it. Ctrl-click (Cmd-click on macOS) adds or removes individual days, Shift-click selects a range, and dragging selects the inclusive range.
- Right-click a selected date to mark the current selection. Right-clicking an unselected date selects only that date first. Alternatively, use **Mark selected** with a mouse, touch, or keyboard; choose one or more tags to add them together.
- Assigning a category creates a separate group for each consecutive run. Same-category groups that share dates merge; adjacent groups stay separate. Categories may overlap.
- Add, rename, or remove tags in the sidebar. Removing a tag also removes its marked dates and unsaved list draft after confirmation.
- Use **Import public holidays** to select a country and an existing or new tag. Choose a single year or enable yearly recalculation; multiple recurring country/tag imports can coexist. Consecutive imported holidays are grouped as ranges. Date lists show recurring holidays for the displayed calendar year alongside explicit dates. Remove an occurrence from the list or calendar to exclude it, or remove a recurring import in the sidebar.
- New tags cycle through the colors currently in use. You can change each tag's color afterward.
- Calendar weeks have equal-height cells regardless of marked groups. Marked dates show their category colors as diagonal segments; hover a color segment to reveal its category bar and full label.
- Right-click a date number to mark dates. Right-click a category color segment or its revealed label bar to remove its entire group, including any parts in another week or month.
- Edit the category lists in the sidebar and select **Save list**. Each line is a date or inclusive range, such as `01/01/2026 - 07/01/2026`. Four-digit years are required. The date format can be DD/MM/YYYY (default), MM/DD/YYYY, or YYYY/MM/DD.
- Invalid lists are not saved. If the calendar changes while a list has an unsaved draft, discard the draft to load the updated list.
- Change each category's color and choose automatic, dark, or light label text. Automatic text is recommended and adjusts to the chosen color. The theme, colors, text choices, date format, and groups persist locally.

Holiday rules come from the bundled [date-holidays](https://github.com/commenthol/date-holidays) library; coverage and accuracy vary by country and year, and rules update when the application dependency is updated. Imports use country-level public holidays. No holiday API or account is required. Ranges include every calendar day.
