# ResumeCraft – Professional Resume Builder

Build professional resumes with customizable templates, dynamic sections, live preview, and PDF export.

## Features

- **Customizable Resume Templates**: Choose from multiple ATS-friendly layouts and switch templates instantaneously without losing your content.
- **Dynamic Sections & Reordering**: Add, rename, reorder, show/hide, and edit resume sections and custom fields with full flexibility.
- **Live A4 Preview**: Real-time preview with zoom controls, interactive crop preview, and fullscreen viewing mode.
- **Typography & Theme Controls**: Customize font families, accent colors, spacing density, profile photo visibility, and dark/light workspace themes.
- **PDF Export & Print Support**: Export high-resolution A4 PDF documents directly in the browser or use print-ready A4 styling.
- **JSON Import & Export**: Save and restore your resume data locally via JSON files, alongside automatic browser `localStorage` persistence.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4
- **Build Tool**: Vite
- **PDF & Rendering**: `jspdf`, `html2canvas-pro`
- **Icons & Fonts**: `lucide-react`, `@fontsource/*`

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
npm install
```

### Development

Start the local development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

Build the optimized static bundle into `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Type Checking

```bash
npm run lint
```

## Deployment

ResumeCraft builds to a self-contained static bundle in `dist/` and can be deployed to any static hosting provider such as GitHub Pages, Vercel, Netlify, or Cloudflare Pages.
