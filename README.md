# Allada Vaishno · DevOps Engineer portfolio

Live at https://saivaishno143.github.io

An interactive 3D portfolio built with React, TypeScript, Tailwind CSS, Three.js (React Three Fiber), GSAP and Framer Motion.

## Layout

- `site/` holds the source code. All content lives in `site/src/data/profile.ts`.
- The repository root holds the built site that GitHub Pages serves.
- `.github/workflows/publish.yml` rebuilds `site/` on every push to `main` and publishes the build to the root.

## Edit and run locally

```bash
cd site
npm install
npm run dev      # local preview
npm run build    # type-check and production build into site/dist
```

Add `?nogl` to the URL to preview the non-3D fallback.
