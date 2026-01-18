# Margarita - Work Station

Margarita is a modern, productivity-focused web application designed to help users manage tasks, finances, notes, wishlist, and links in a unified, distraction-free environment.

## 🚀 Project Overview

- **Name**: Margarita
- **Type**: Productivity Dashboard / PWA
- **Design Philosophy**: Soft, minimal, pastel-themed UI with a focus on low visual noise and high readability.
- **Copyright**: © 2026 Work station

## 🛠️ Technology Stack

- **Framework**: React 19 (via Vite)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 (Vanilla CSS variables for theming)
- **State Management**: Redux Toolkit (optional/as needed), React Context
- **Routing**: React Router DOM (Single Page Application)
- **Drag & Drop**: @dnd-kit/core & @dnd-kit/sortable
- **Icons**: React Icons (FontAwesome 5/6)

## 📂 Project Structure

```
src/
├── app/                # Redux store setup
├── components/         # Reusable UI components
│   ├── board/          # Kanban board specific components (TaskCard, Column, etc.)
│   ├── ui/             # Generic UI primitives (Button, etc.)
│   ├── DashboardLayout.tsx # Main layout wrapper (Sidebar + Outlet)
│   ├── Sidebar.tsx     # Navigation sidebar
│   ├── Topbar.tsx      # Top header bar
│   └── ...
├── lib/                # Utilities (cn, helpers)
├── pages/              # Route page components
│   ├── WorkPage.tsx    # Main Kanban board page
│   ├── OtherPages.tsx  # Placeholders for future modules (Fin, Notes, etc.)
│   └── ...
├── App.tsx             # Main router definition
├── main.tsx            # Entry point
└── index.css           # Global styles & Tailwind theme configuration
```

## 🎨 Design System

- **Colors**: Defined in `src/index.css` using CSS variables (`--color-primary`, `--bg-body`, etc.).
- **Active States**: Use `bg-sidebar-active-bg` and `text-sidebar-active-text` for all active navigation items, tabs, and selected states to ensure consistency.
- **Dark Mode**: Fully supported via `.dark` class and CSS variables.
- **Typography**: Inter (Google Fonts).

## 📝 Instruction Set & Guidelines

### 1. Code Quality Standards
- **Strict TypeScript**: Avoid `any` types. Define interfaces for all props and state.
- **Components**: Keep components small, functional, and focused. Use named exports.
- **Styling**: Use Tailwind utility classes. For complex conditionals, use `cn()` utility. Avoid inline styles.
- **Clean Code**: Remove unused imports, variables, and console logs before committing.
- **Linter**: Ensure no ESLint warnings or errors exist.

### 2. Contribution Workflow
1.  **Pull Updates**: Always start with the latest `main` branch.
2.  **Create Feature Branch**: `git checkout -b feature/your-feature-name`
3.  **Implement**: Follow the design system layout.
4.  **Verify**: Check mobile responsiveness and dark mode support.
5.  **Commit**: Use descriptive commit messages.

### 3. Running Locally
```bash
npm install
npm run dev
```

### 4. Build
```bash
npm run build
```

---
**Maintained by Work station**
