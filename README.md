# TaskFlow – Todo App

A Jira-style todo board built with [Next.js](https://nextjs.org), React and Tailwind CSS.

**Live site:** https://todoappnew-beta.vercel.app

## Features

- **Board view** with four columns: To Do, In Progress, In Review, Done. Drag cards between them.
- **List view**: a table where you can change status from a dropdown.
- **Issues** with a key (TODO-1, TODO-2…), type (Task, Bug, Story), description, assignee, labels and due date.
- **Five priorities**: Highest, High, Medium, Low, Lowest.
- **File upload**: attach files (up to 10 MB each) to any issue, with image previews and downloads.
- **Search and filters**: search text, filter by assignee, type, priority and label, quick filters (High & highest, Overdue, Due this week, Has files) and 6 sort options.
- **Progress panel** showing how many issues are done.

All data is saved in your browser (localStorage for issues, IndexedDB for files). Nothing is sent to a server.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Project structure

- `src/app/page.tsx`: main page, filters and layout
- `src/components/`: board, issue card, list view, issue window and icons
- `src/lib/issues.ts`: issue types, priorities and saving
- `src/lib/attachments.ts`: file storage in IndexedDB
