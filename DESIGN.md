# Design System — RealEstimate (Survey Sheet)

Visual world: **Municipal Land-Survey Contour Sheet** (`seed:a2cd4be077070f8d`, Operate mode).

## Palette Tokens (`frontend/src/app/globals.css`)

| Role | Token | Value | Usage |
|---|---|---|---|
| Ground | `--surface-ground` | `#F5F3EE` | Primary page canvas (Drafting Bone) |
| Elevated Card | `--surface-card` | `#FCFBF8` | Cards, forms, toolbars, modals (Alabaster) |
| Recessed Well | `--surface-well` | `#ECE8DF` | Inputs, segmented tracks, secondary callouts |
| Hairline Border | `--border-subtle` | `#DDD7CA` | Standard 1px rules and dividers |
| Strong Border | `--border-strong` | `#C4BCAC` | Secondary buttons and active inputs |
| Structural Shell | `--shell-dark` | `#152520` | Top navigation bar, footer, auth split panel, user panel rail, admin header |
| Shell Elevated | `--shell-dark-elevated` | `#1E332C` | Interactive pills and cards on dark pine surfaces |
| Primary Ink | `--ink-primary` | `#171F1C` | Headings and primary copy |
| Secondary Ink | `--ink-secondary` | `#48544F` | Body copy, labels |
| Muted Ink | `--ink-muted` | `#5C6762` | Captions, metadata, helper text (AA+ verified) |
| Primary Action | `--accent-primary` | `#1B6B50` | Primary buttons, active switches, verified states |
| Primary Soft | `--accent-soft` | `#E3F1EB` | Active filter chips, positive tags, icon wells |
| Alert / Destructive | `--accent-terra` | `#C24D2C` | Errors, rejected tabs, unread badges, favorites |
| Pending / Attention | `--accent-ochre` | `#A97617` | Pending queues, warning states |

## Typography (`frontend/src/app/layout.tsx`)

- **Display / Headings (`--font-display`)**: `Bricolage Grotesque` (weights 500–800, `latin-ext` for full Turkish diacritics)
- **UI Body & Controls (`--font-sans`)**: `Figtree` (weights 400–700, `latin-ext`)
- **Tabular Data / Codes (`--font-mono`)**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` for listing numbers (`#123456`), prices, `m²`, room counts, phone numbers, and queue counts.

## Signature & Structural Rules

- **Survey Sheet Contour Plates**: Subtle architectural contour SVG texture (`.survey-contours-light` / `.survey-contours-dark`) applied sparingly to structural mastheads, split auth panels, and empty/not-found plates.
- **Zero-Chrome Directness**: All emojis replaced with uniform-stroke `lucide-react` icons; no gradient text, no glassmorphism blur blobs, no kickers above headings, and no nested rounded cards.
- **Cross-Surface Continuity**: Public catalog (`/` & `/listing`), detail & profile plates (`/listing/[slug]`, `/profile/[slug]`), editorial/support (`/about`, `/contact`), split-shell auth & recovery (`/login`, `/register`, `/forget-password`, `/reset-password`), workspace (`/panel`), and moderation console (`/admin`) all share the same Deep Survey Pine shell over Drafting Bone canvas.
