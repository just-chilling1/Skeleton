# Design direction

The permanent rules stay in `docs/DESIGN_SYSTEM.md`. The chosen values live in `src/config/brand.config.ts`.

## Product

- Name: App 2
- Audience:
- Job the app does:
- Personality (three words): modern, gentle, precise

## Palette

Light theme only. Hex values in `brand.colors`.

- Primary: #E11D3A
- Secondary: #8F0417
- Deep (reference, not a config token): #5B0A14
- Promo accent: #FF4757
- Promo CTA: #E11D3A
- Brand tint: #FFE8EB
- Soft step (reference, not a config token): #FFA3AE
- Page: #FFF8F9
- Sidebar: #FFFFFF
- Panel: #FFFFFF
- Auth page: #FFF1F3
- Text: #2A0A10
- Text secondary: #6B3A43
- Text muted (about 6.8:1 on page, 7:1 on panel; lighter than secondary on this light theme): #7A4A53
- Text on accent: #FFFFFF (about 4.7:1 on primary)
- Border: #F3D5DA

## Typography

- Brand font (`fonts.brand`): Josefin Sans
- UI font (`fonts.ui`): Figtree
- Heading style: Josefin Sans, bold, tight tracking

## Surfaces and layout

- Card treatment: default `Card` on white panels with quiet neutral elevation (soft shadow, no glow)
- Navigation: shell sidebar, 280px expanded / 76px collapsed
- Density: comfortable
- Buttons and inputs: soft rectangle, 12px radius
- What this app should not look like: the default skeleton dark gold/indigo look, neon glows, dark glass panels

## Consistency

Uses the existing shared UI in `src/components/ui` with no intentional variant differences. English only.
