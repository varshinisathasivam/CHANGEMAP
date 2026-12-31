# CHANGEMAP

**Personal Life Change Impact & Action Planning Platform**

CHANGEMAP helps users understand which responsibilities are affected by major life transitions, generates personalized action plans, maps task dependencies and sequence conflicts, and lets users test hypothetical changes in an isolated What-if Simulator.

> **Note:** This repository currently contains the frontend application running in local demo mode with `localStorage` persistence. Backend integration (e.g., Spring Boot API) is not included yet.

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS** (custom Light, Dark, and System theme system)
- **React Router 7** (with route-based lazy loading)
- **React Flow (`@xyflow/react`)** (interactive Change Impact Map & MiniMap)
- **Recharts** (progress and distribution charts)
- **React Hook Form** + **Zod** (form validation)
- **TanStack React Query** & **Axios** (API-ready service layer)
- **Lucide React** (consistent iconography)
- **Vitest** & **React Testing Library** (unit tests)

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment example (optional for local demo mode)
cp .env.example .env

# Start the development server
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run Vitest unit test suite |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
