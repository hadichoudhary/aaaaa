# AutoPostFlow Design Guidelines (Compacted)

## Design Principles

**Approach**: Design System inspired by Make.com, Zapier, Linear, Material Design
- Function over form - every element serves a purpose
- Information density with breathing room
- Consistent interaction patterns - learn once, apply everywhere
- Professional B2B aesthetic

---

## Typography

### Font Stack
- **UI/Body**: Inter (Google Fonts)
- **Code/Technical**: JetBrains Mono (Google Fonts)

### Scale
- **Headers**: `text-3xl font-semibold` (pages) → `text-2xl font-semibold` (sections) → `text-xl font-semibold` (canvas)
- **Body/UI**: `text-sm font-medium` (labels, headers) → `text-sm` (inputs, data)
- **Secondary**: `text-xs` (metadata, badges, helper text)
- **Code**: `text-sm font-mono` (JSON, logs) → `text-xs font-mono` (inline code, IDs)

---

## Layout & Spacing

### Structure
- **Sidebar**: `w-64` fixed
- **Top Nav**: `h-16 sticky top-0 z-50`
- **Container**: `max-w-7xl` with `p-6 md:p-8`
- **Section rhythm**: `space-y-6`

### Spacing Scale
Use: **2, 3, 4, 6, 8, 12, 16, 20, 24**
- Cards: `p-4` to `p-6`
- Form fields: `space-y-4`
- Button groups: `space-x-2` or `space-x-3`
- List items: `space-y-2` to `space-y-3`

### Grids
- **Dashboard cards**: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- **Stats row**: `grid grid-cols-2 md:grid-cols-4 gap-4`
- **Settings**: `grid grid-cols-1 lg:grid-cols-3 gap-6`

---

## Components

### Navigation

**Top Nav** (`h-16 border-b`)
- Logo (left) → Workspace switcher → Search → Credits badge → User menu (right)

**Sidebar** (`w-64`)
- Nav items: `h-10 px-3 rounded-md` with `h-5 w-5 mr-3` icons
- Active state: Distinct background
- Section headings: `text-xs font-semibold uppercase tracking-wider mb-2 px-3`

### Dashboard

**Stat Cards** (`p-6 border rounded`)
- Icon + `text-2xl font-bold` value + `text-sm` label + trend indicator
- Grid: 2-4 columns responsive

**Activity Feed** (`divide-y`)
- Items: `py-4 px-4` with workflow name + `text-xs` timestamp + status badge + actions
- Badges: `px-2.5 py-0.5 text-xs font-medium rounded-full`

### Workflow Canvas (React Flow)

**Canvas**: `h-[calc(100vh-64px)]`
- Controls: Top-right, blur backdrop
- Minimap: Bottom-right `w-48 h-32`

**Nodes** (`min-w-[200px]`)
- Header: Icon + title + handle
- Body: Config fields with `space-y-4`
- Types: Trigger (lightning), AI (sparkles), HTTP (globe), Router (branch), Delay (clock), Social (share)
- Handles: Left (input), right (output), vertically centered
- Shadow: Enhanced on hover/select

**Node Inspector** (`w-96` slide-out right)
- Header + Tabs (Config, Test, Info) + scrollable body
- Form fields: `space-y-4`, collapsible sections

**Toolbar** (`h-14 px-6`)
- Left: Editable title + breadcrumb
- Right: Save status + Run (primary CTA) + menu

### Forms

**Inputs** (`h-10 px-3 border rounded-md`)
- Focus: Ring treatment
- Full width with max-width constraints

**Select/Dropdown**: Same `h-10`, chevron right-aligned, options `py-2 px-3`

**Textarea**: `min-h-[120px] resize-y p-3`

**Checkbox/Radio**: `h-4 w-4 mr-2`, groups `space-y-2`

**Toggle**: `w-11 h-6`, label left, toggle right

### Tables

**Structure**: `min-w-full`
- Headers: `px-6 py-3 text-xs font-medium uppercase tracking-wider`
- Cells: `px-6 py-4 text-sm`
- Rows: Zebra striping or `divide-y`, hover state
- Actions: Right-aligned icon buttons

**Execution Logs**: Monospace for technical data, colored status badges, expandable rows, search bar `h-10`

### Modals

**Dialog**: `max-w-2xl` (standard) or `max-w-4xl` (settings), `p-6`
- Structure: Header (title + close) → Body (scrollable) → Footer (actions right)
- Backdrop: Dark + blur

**Confirmation**: `max-w-md`, icon above title, Cancel (secondary) + Confirm (primary/danger)

**Toasts**: Fixed top-right, `max-w-sm p-4`, auto-dismiss 5s, stack `space-y-2`

### Buttons

**Sizes**
- Default: `h-10 px-4 text-sm`
- Large: `h-12 px-6 text-base`
- Small: `h-8 px-3 text-sm`
- Icon-only: `w-10 h-10` with `w-5 h-5` icon

**Hierarchy**: Primary (solid) → Secondary (outline) → Tertiary (ghost) → Danger (destructive)

**Groups**: `flex space-x-2` or `space-x-3`, consistent sizing

### Connectors

**Account Cards** (2-3 col grid)
- `p-4`: `w-12 h-12` platform icon + name + status (check/x) + disconnect

**OAuth Flow**: `max-w-md mx-auto` centered card, large platform buttons, loading spinner

### Billing

**Credit Widget** (top nav): Badge with number, icon, dropdown on click

**Subscription Panel**: Highlighted current plan, side-by-side comparison, upgrade CTA, billing history table

**Usage Chart**: `h-64` to `h-80`, time range tabs (7d/30d/90d), hover tooltips

---

## Page Layouts

**Login/Signup**: `max-w-md` centered, logo above, `space-y-4` form, social OAuth, footer links

**Dashboard**: 3-col stats → 2-col (workflows 2/3 + activity 1/3) + quick actions

**Workflow List**: Header (search + Create) → table/grid toggle → filters → pagination

**Workflow Editor**: Full-screen canvas, top toolbar, collapsible library (left), inspector (right), status bar (bottom)

**Settings**: Sidebar nav (1/4) + content area (3/4), sticky save indicator

**Logs**: Filter bar → expandable table → real-time indicator → export button

---

## Images & Assets

**Empty States**: Centered illustration + CTA (no workflows/connections/data)

**Platform Logos**: `w-8 h-8` (lists), `w-12 h-12` (cards), official brand assets

**User Avatars**: `w-8 h-8` (nav), `w-10 h-10` (settings), initials fallback

**Dashboard Hero** (optional): `h-48` to `h-64`, subtle workflow illustration, overlay CTA

---

## Accessibility & Interaction

- **Focus states**: Ring treatment on all interactive elements
- **Validation**: Inline errors below fields with icon
- **Loading**: Skeleton screens (lists), spinners (actions)
- **Keyboard**: Full navigation, visible focus indicators
- **Screen readers**: ARIA labels, semantic HTML
- **Errors**: Friendly error pages with recovery actions

---

## Special Patterns

**Canvas Performance**: Viewport rendering, smooth zoom, bezier edge routing

**Real-time**: Pulsing dot/"Live" badge (SSE), optimistic UI, retry button on errors

**Responsive**
- **Tablet**: Collapsible sidebars, horizontal scroll tables
- **Mobile**: Stacked layouts, bottom nav
- **Editor**: Desktop-only (mobile message)

---

## Quick Reference

**Common Patterns**
- Page container: `min-h-screen flex` → `flex-1 overflow-auto`
- Card: `border rounded p-4` to `p-6`
- Status badge: `px-2.5 py-0.5 text-xs font-medium rounded-full`
- Icon size: `h-5 w-5` (UI), `h-4 w-4` (inline)
- Divider: `border-b` (horizontal), `divide-y` (list)

**Color Usage** (assumed from design system)
- Status: Success, Error, Warning, Info with semantic colors
- Interactive states: Hover, active, focus, disabled
- Backgrounds: Card, sidebar, hover with appropriate contrast