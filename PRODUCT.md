# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Small software and product teams shipping projects end-to-end without switching between separate tools for planning, documentation, whiteboarding, meetings, and coding.

## Product Purpose

ConvergeDesk brings ideation, planning, real-time collaboration, and implementation into one unified workspace so teams spend less time switching tools and more time shipping together.

## Positioning

One continuous workspace from idea to implementation: collaborative documents, multiplayer whiteboards, task boards, an in-browser code editor, and live video meetings all connected inside shared projects.

## Operating Context

- Public entry and onboarding routes: landing page (`/`, `/landing`), authentication (`/login`, `/signup`), and project invitation acceptance (`/accept-project-invitation`).
- Authenticated workspace shell centered on projects (`/dashboard`, `/projects`, `/projects/:projectId`, `/projects/:projectId/boards/:boardId`, `/tasks`, `/documents`, `/whiteboards`, `/code`, `/meetings`, `/settings`).
- Real-time multiplayer collaboration across documents (Quill + Yjs + Hocuspocus), whiteboards (Excalidraw + Yjs + Hocuspocus), code editing, and LiveKit video huddles with picture-in-picture support.

## Capabilities and Constraints

- Existing modules in the codebase: project management and member invitations, Kanban/list task tracking, real-time collaborative documents, multiplayer whiteboards with AI drawing-to-code support, Monaco-based code workspace, LiveKit meetings, and global search.
- Preserve existing React + Vite frontend routes, Django REST API integrations, collaboration server connections, authentication flows, and light/dark theme switching.

## Brand Commitments

- Keep the **ConvergeDesk** name consistently across every page, screen, title, and navigation element.

## Product Principles

- Keep the thinking, the plan, and the build in the same workspace so decisions stay visible from first note to final implementation.
- Make real-time multiplayer collaboration effortless across documents, canvases, code, and live huddles.
- Maintain consistency and clarity across every workspace module without fragmenting the product.
