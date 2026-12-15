# Leave Planner

A browser-based calendar for customizable tags such as company or school holidays, public holidays, and planned leave. Dates and preferences are stored locally in the current browser, not synchronized between devices. Clearing browser storage removes this data.

[![Vue3](https://img.shields.io/badge/TS-Vue3-blue)](https://vuejs.org) [![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.3-purple)](https://tailwindcss.com/)

[![Leave.Planner](https://img.shields.io/badge/Leave.Planner-v1.1-green)](https://github.com/vVvOvOvVv/leave-planner)

> [!NOTE]
> I made this because, at the time of writing this, the leave application system at my workplace isn't the most intuitive nor convenient thing to use.
>
> That, and I just like visualizing my leave and holidays on a calendar.

## Using the planner

### UI-focused usage (calendar)

Use the calendar to see tagged dates at a glance. Choose a month and year with the controls above it, or select **Today** to return to the current month.

- Click a date to select it. Shift-click selects a range from the previous date; Ctrl-click (Cmd-click on macOS) toggles individual dates. You can also drag across the calendar to select a range.
- Select **Mark selected** to add or remove tags from the selected dates. Right-click a date number to mark that date directly.
- Each tag has its own color slice on marked dates. Hover over a slice to reveal its tag; right-click a slice to remove that entire date group.
- Use the sidebar to choose a date format. It applies to dates shown and entered throughout the planner.

### List-focused usage

Use the sidebar lists to enter or edit date groups directly for each tag. Enter one date or inclusive range per line, using the selected date format and a four-digit year. For example:

```text
25/12/2026
01/01/2027 - 03/01/2027
```

Editing a list creates a draft; select **Save list** to apply it to the calendar, or **Discard draft** to reload the saved dates. Invalid dates and ranges are reported beside the list. If the calendar changes while you have an unsaved draft, resolve the conflict by discarding the draft before saving.

You can add, rename, recolor, and remove tags in the sidebar. Choose **Auto**, **Dark**, or **Light** for each tag's label text to control its contrast against the tag color.

## Development

### Getting started

Clone the repo:

```sh
git clone https://github.com/vVvOvOvVv/leave-planner.git
```

Alternatively, if you use GitHub CLI:

```sh
gh repo clone vVvOvOvVv/leave-planner
```

### Starting a development server

In a terminal at the repository root,

```sh
npm i
npm run dev
```

There will then be an `http` link label `Local`, (i.e., `Local: http://locahost:5173/`).
Simple copy and open that link in the browser of your choice.

Frontend changes are updated on the development server automatically.

Holiday rules come from the bundled [date-holidays](https://github.com/commenthol/date-holidays) library; coverage and accuracy vary by country and year, and rules update when the application dependency is updated. Imports use country-level public holidays. No holiday API or account is required. Ranges include every calendar day.
