# Project

## Goal

Build a website for small company providing EPD (Environmental Product Declaration) related services. Our two main services are 1. developing and publishing of EPD (target audience = products manufacturers) 2. verification of EPD (target audience = other LCA studios)

## Target Audience

- products manufacturers
- other LCA studios

## Pages

- Home
- About us
- Services
- Blog
- References
- Contact (with contact form)

## Tech Stack

- Astro
- Tailwind
- TypeScript

## Design Principles

- Fast (<100 KB JS on landing page)
- Minimalist
- Light mode
- Mobile first

## Content Strategy

- Markdown blog posts
- json references
- SEO optimized

## Translation Workflow

- Edit translation JSON files directly and preserve UTF-8 encoding.
- Do not use PowerShell text rewrites, heredocs, `Set-Content`, or `node -e` snippets for translated strings with diacritics.
- Use `apply_patch` for translation file edits when working through Codex.
- For bulk scripted translation updates, use Unicode-safe edits only.
- After translation changes, run `npm run i18n:artifacts`, `npm run i18n:check`, and `npm run build`.
- Review translations in small chunks: one language and one page or shared section at a time.

# Styles

- fonts: Kumbh Sans (headings and body), Frank Ruhl Libre (headings, emphasis)
- colors: primary(#dd6531), secondary(#292d36), grey-text(#808291)

## Do Not

- Add React unless necessary
- Add complex state management
- Add unnecessary dependencies

## Future Features

- Analytics
- i18n

## TODO: Mobile Responsiveness Audit

- [x] Remove stale responsive CSS left in page files after component extraction.
- [x] Make homepage hero buttons consistently full width on small screens.
- [x] Fix proof strip dividers when stacked on mobile.
- [x] Harden article Markdown content for mobile tables and images.
- [x] Reduce article detail title size on mobile for long titles.
- [x] Remove rigid service-card min-heights on mobile.
- [x] Fix Insights list mobile width constraints.
- [x] Make Insight and Reference card CTA buttons full width on small screens.
- [x] Reduce homepage hero report visual height on small screens.
- [x] Tune testimonial card quote mark/card spacing on narrow screens if needed.
- [x] Consider two-column team grid on larger phones.
- [ ] Consider replacing horizontal-scroll mobile nav with a more polished compact nav.
