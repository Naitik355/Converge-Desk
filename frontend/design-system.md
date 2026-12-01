# ConvergeDesk Design System

The frontend uses one calm, classroom-friendly system across marketing, workspace pages, collaboration tools, and account screens. Keep future UI changes aligned with these tokens.

## Color palette

Use only these four colors for interface color. Opacity and tints of these colors may be used for surfaces, borders, overlays, and shadows.

| Color | Role |
| --- | --- |
| `#30364F` | Primary text, navigation, primary actions |
| `#ACBAC4` | Secondary surfaces, borders, supporting details |
| `#E1D9BC` | Selected states, highlights, warm emphasis |
| `#F0F0DB` | Main light surface and reversed text |

Light mode uses `#F0F0DB` as the canvas, `#30364F` for text and controls, with `#ACBAC4` and `#E1D9BC` for surface depth and selected states. Dark mode uses the Color Hunt set `#222831`, `#393E46`, `#948979`, and `#DFD0B8`. Statuses use shape, icon, and text alongside color so they remain understandable without extra hues.

## Layout and components

- Use a persistent workspace sidebar, a quiet top bar, and a clear page heading with one main action.
- Use 10 px control radii, 14 px cards, 18–24 px feature panels, and thin palette-tinted borders.
- Use the navy for primary actions. Reserve sand for selected states, callouts, and emphasis.
- Keep body text readable and metadata secondary. Use JetBrains Mono for code and technical values.
- Keep tool surfaces, dialogs, notifications, editors, whiteboards, and meeting controls on the same palette tokens.
- Support mobile navigation, flexible cards, wrapped toolbars, and horizontally scrollable board columns.

## Motion and interaction

- Use short ease-out transitions (roughly 180–260 ms) for hover, focus, and selection.
- Use staggered page reveals, a single hero entrance sequence, and tactile card/button hover states. Avoid perpetual bobbing in work areas.
- Keep focus rings visible and keyboard interactions available.
- Respect `prefers-reduced-motion` for all animation and transitions.
