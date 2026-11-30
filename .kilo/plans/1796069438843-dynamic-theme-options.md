# Dynamic Theme Options Refactor Plan

## Summary

Refactor the existing light/dark CSS-variable theme into a registry-driven theme system. Themes are defined as data (base tokens + overrides, decorations, assets) and applied at runtime by the provider. An admin-controlled forced theme (via `ACTIVE_THEME` env var) can replace the whole palette for events such as Christmas without editing components.

## Current State

- `src/app/globals.css` defines dark tokens in `:root` and light overrides in `html[data-theme="light"]`; Tailwind v4 `@theme inline` maps CSS vars to utilities.
- `src/components/ui/theme-provider.tsx` is a custom client provider supporting only `light | dark | system`, storing preference in localStorage and setting `data-theme`.
- `src/components/Header.tsx` is the only `useTheme()` consumer and toggles light/dark.
- Components mostly consume CSS variables (`var(--purple-primary)`, etc.), but a few hardcode hex values (`#12071f` on gold buttons, `#25D366` WhatsApp, rgba shadows).
- Decorations (cosmic glow, starfield) are hardcoded in `globals.css`; `HeroCanvas` hardcodes `/images/elonas-toys-bg.png`.
- No theme registry, no event/seasonal theme support.

## Decisions

- Full theme registry: colors, surfaces, glows, backgrounds, decorative flags, and asset overrides.
- Forced/event theme overrides light/dark entirely while active.
- Activation is manual via server env var `ACTIVE_THEME`; no DB/admin UI.
- Users keep light/dark toggle only; toggle is hidden when a forced theme is active.
- Themes can override decorative effects and assets (hero background, logo, favicon).

## Target Architecture

### 1. Theme definitions (`src/themes/`)

- `types.ts`: `ThemeMode`, `ThemeAssets`, `ThemeDecorations`, `ThemeDefinition`.
- `tokens.ts`: base token maps `BASE_TOKENS.dark` and `BASE_TOKENS.light` extracted from current globals.css.
- `registry.ts`: `THEMES`, `DEFAULT_THEME_ID`, `getTheme(id)`, `resolveTheme(theme)` merging base tokens + overrides.
- Theme files such as `christmas.ts` defining only overrides, decorations, assets.

`ThemeDefinition`:
```ts
type ThemeTokenKey = keyof typeof BASE_TOKENS.dark

interface ThemeDefinition {
  id: string
  label: string
  mode: 'light' | 'dark'
  extends?: 'light' | 'dark'
  tokens: Partial<Record<ThemeTokenKey, string>>
  decorations?: { starfieldOpacity?: number; bodyGlow?: boolean; snow?: boolean; confetti?: boolean }
  assets?: { logo?: string; heroBackground?: string; favicon?: string }
}
```

Notes:
- `data-theme` remains the resolved mode for CSS/Tailwind compatibility.
- `data-theme-id` identifies the active theme for decorations and debugging.

### 2. Provider (`src/components/ui/theme-provider.tsx`)

- Add `forcedTheme?: string` prop.
- Keep user preference (`light | dark | system`) in localStorage.
- Resolve active theme id: forced theme if valid, else user preference (system resolves to light/dark).
- Expose context: `theme`, `setTheme`, `resolvedTheme` (id), `resolvedMode`, `systemTheme`, `activeTheme`.
- Apply resolved theme by setting all token variables inline on `document.documentElement`, plus decoration vars (`--starfield-opacity`, etc.).
- Set `data-theme` to `activeTheme.mode` (`light`/`dark`) for existing CSS/Tailwind compatibility, and `data-theme-id` to `activeTheme.id`.
- Toggle `dark` class based on `activeTheme.mode`.
- Apply favicon if `activeTheme.assets.favicon`.
- Ensure `useTheme()` fallback returns a safe default active theme.

### 3. Layout (`src/app/layout.tsx`)

- Read `process.env.ACTIVE_THEME`; validate via `getTheme`; pass `forcedTheme` to provider.
- Derive `forcedThemeMode` from the validated theme definition.
- Render `<html data-theme={forcedThemeMode ?? 'dark'} data-theme-id={forcedTheme ?? 'dark'}>` for initial paint.
- Inject a small inline `<style>` with forced theme variables to avoid flash.
- Render `<ThemeDecorations />` inside provider.

### 4. Decorations (`src/components/ui/theme-decorations.tsx`)

- Client component reading `useTheme()`; renders themed overlays (e.g. snow) based on `activeTheme.decorations`.

### 5. Asset consumption

- `Header.tsx`: use `activeTheme.assets.logo ?? '/images/logo.png'`; hide light/dark toggle when `forcedTheme` active.
- `HeroCanvas`: read `useTheme()` internally for `activeTheme.assets.heroBackground`; accept optional `backgroundSrc` override; reload backdrop when resolved src changes without full teardown.
- Favicon applied by provider.

### 6. CSS (`src/app/globals.css`)

- Keep base `:root` dark and light overrides for no-JS/initial paint.
- Add decoration variables (`--starfield-opacity`, etc.) with defaults.
- Use variables in `body::before`/`body::after` where possible.
- Add `--gold-foreground`, `--whatsapp`, `--whatsapp-hover` tokens.

### 7. Tailwind mappings (`@theme inline`)

- Add mappings for `--color-gold-foreground`, `--color-whatsapp`, `--color-whatsapp-hover`.

### 8. Hardcoded value cleanup

- `button.tsx`, `product-card.tsx`, `catalog-view.tsx`: `text-[#12071f]` → `text-[var(--gold-foreground)]`; opacity variants become `text-[var(--gold-foreground)]/70`.
- `about/page.tsx`: WhatsApp button → `bg-[var(--whatsapp)] hover:bg-[var(--whatsapp-hover)]`.
- `HeroCanvas`: keep setup effect stable; add a separate backdrop-loading path keyed by resolved `backgroundSrc`, with cleanup, to avoid full teardown on theme changes.

### 9. Example seasonal theme

`christmas.ts` should override only the tokens it needs (primary, berry, surfaces, gold, glows, etc.), set `mode: 'dark'`, `extends: 'dark'`, decorations `{ snow: true, starfieldOpacity: 0.35 }`, and assets such as `{ heroBackground: '/images/christmas-bg.png', favicon: '/icons/christmas-favicon.svg' }`. Adding future themes should require only a new theme file plus registration.

## Files To Change

- Create: `src/themes/types.ts`, `src/themes/tokens.ts`, `src/themes/registry.ts`, `src/themes/default.ts`, `src/themes/light.ts`, `src/themes/christmas.ts`, `src/components/ui/theme-decorations.tsx`
- Modify: `src/components/ui/theme-provider.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/Header.tsx`, `src/components/ui/hero-canvas.tsx`, `src/components/ui/button.tsx`, `src/components/ui/product-card.tsx`, `src/components/catalog-view.tsx`, `src/app/about/page.tsx`

## Out of Scope

- No end-user theme picker beyond light/dark.
- No date-based automatic activation; activation is via `ACTIVE_THEME`.
- No query-param preview mode.
- No database/admin UI.
- No visual regression tests.

## Validation

- Add/extend tests for `getTheme`, `resolveTheme`, and base/override token merging.
- `pnpm lint`
- `pnpm test`
- `pnpm build`
- Manual: set `ACTIVE_THEME=christmas`, run dev, verify palette, decorations, assets, and no hydration mismatch.
- Manual: unset env, verify light/dark toggle still works.

## Risks

- Initial paint flash if forced theme differs from default dark; mitigated by inline style and initial `data-theme`.
- Large token maps; mitigated by base + override merging.
- Dynamic favicon/HeroCanvas asset changes require client reload; handled in effects.
- No automated visual regression tests; manual verification required.
