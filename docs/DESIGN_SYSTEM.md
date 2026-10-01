# Design system

This is the permanent foundation. App-specific identity belongs in `DESIGN_DIRECTION.md`, copied from `docs/DESIGN_DIRECTION.template.md`, and in `src/config/brand.config.ts`.

## Source of truth

`src/config/brand.config.ts` defines the product name, palette, and fonts. `getBrandCssVars()` in `src/lib/brand-vars.ts` turns that config into CSS variables on `<html>`. Tailwind theme tokens in `src/app/globals.css` read those variables.

Changing a color or font in `brand.config.ts` is enough. Do not also hardcode it in a component.

| Token | CSS variable | Tailwind |
| --- | --- | --- |
| Page background | `--bg-page` | `bg-page` |
| Sidebar | `--bg-sidebar` | `bg-sidebar` |
| Panel / card | `--bg-panel` | `bg-surface` |
| Border | `--bg-border` | `border-border-dim` |
| Primary | `--brand-primary` | `bg-accent`, `text-accent` |
| Secondary | `--brand-secondary` | `text-accent-muted` |
| Primary text | `--text-primary` | `text-text-primary` |
| Secondary text | `--text-secondary` | `text-text-secondary` |
| Muted text | `--text-muted` | `text-text-muted` |
| Text on accent | `--text-on-accent` | `text-text-on-accent` |
| UI font | `--font-ui` | `font-sans` |
| Brand font | `--font-brand` | `font-heading`, `.brand-font` |

Status colors `--color-success` and `--color-error` are shared, not brand-specific.

## Typography

- UI copy uses `--font-ui`. Headings and `.brand-font` use `--font-brand`.
- The root layout loads both families from `brand.fonts`.
- Keep a clear step between primary, secondary, and muted text. Do not brighten every line to the same color.

## Spacing and shape

Use the existing scale: `gap-2` through `gap-10`, card padding `p-6`, page rhythm `gap-8 sm:gap-10`. Buttons and inputs use `rounded-lg`. Cards use `rounded-xl`. Do not invent a new radius on one page.

## Components

Shared UI lives in `src/components/ui`. Use these instead of new one-off treatments:

- `Button`: `primary`, `secondary`, `ghost`
- `Input`, `Select`, `Checkbox`, `FormField`
- `Card`: `default`, `interactive`
- `Badge`, `Alert` (`info`, `success`, `error`), `EmptyState`
- `Modal`, `Tabs`, `Table`, `Skeleton`
- `PageHeader`, `PageContainer`, `SectionHeader`

The CSS classes `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.card-base`, `.card-interactive`, and `.input-base` are the styles those components use.

## Contrast

Normal text must be at least 4.5:1 against the page and the panel. Muted text is included. Primary text stays the brightest, then secondary, then muted. `npm run check:design` measures the configured pairs.

## Responsive behavior

Layout uses the shell: a sidebar from the `lg` breakpoint and a bottom nav below it. Pages should stack with `flex-col` and wrap actions with `flex-wrap`. Touch targets stay at least the height of `.btn-primary` and `.input-base`.

## Hardcoded color

Shared application UI uses semantic tokens. A hardcoded color is allowed only when the surface is deliberately independent of the app theme:

- skeleton fallbacks in `:root` and `brand.config.ts`
- status colors in `globals.css`
- hosted pages and generated assets that ship their own palette, such as money-page themes

## What stays in core

Auth, the app shell, theme configuration, and shared UI are the skeleton. Feature modules under `src/features/` stay in the repo and stay off until `enabledFeatures` in `src/config/features.config.ts` turns them on. Presets live in `src/config/features.config.example.ts`.
