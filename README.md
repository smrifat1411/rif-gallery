# Rifat Gallery

A Vite + React + TypeScript + Tailwind project: images scatter → form a circle
→ morph into a scroll-driven arc. Built with Framer Motion.

By **Rifat Hossain** — [github.com/smrifat1411](https://github.com/smrifat1411)

![Rifat Gallery preview](preview.png)

## Run it

```bash
npm install
npm run dev
```

Then open the URL it prints (default: <http://localhost:5173>).

> Note: the dev script is `npm run dev` (not `npm dev`).

## How to interact

- Wait ~2.5s on load: cards scatter, line up, then form a circle.
- **Scroll** while hovering the component: the circle morphs into a bottom arc.
- Keep scrolling: the arc rotates through the images.
- **Hover** a card: it flips to a "View Details" back face.
- Move the mouse: subtle parallax on the arc.

## Where things live

- `src/components/ui/rifat-gallery.tsx` — the component
- `src/App.tsx` — renders it inside a fixed-height wrapper
- `src/index.css` — Tailwind directives

## Use your own images

Open `rifat-gallery.tsx` and edit the `IMAGE_URLS` array near the top.

## Notes

- The component is `w-full h-full`, so it MUST sit inside a parent with an
  explicit height (see the wrapper in `App.tsx`). No height = blank screen.
- It has `"use client"` at the top so it also drops straight into a Next.js
  App Router project.
