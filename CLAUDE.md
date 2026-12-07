# Updating the site

When the owner says **"update my website from LinkedIn"**:

1. Read `linkedin-profile.pdf` and compare it with `js/data.js`.
2. Update `js/data.js` with any new or changed experience, skills, education, certifications, and projects. Do not change the design or animations.
3. Show the owner a short summary of what changed.
4. Run a local test for console errors (e.g. `python3 -m http.server` in the repo root), then commit and push to `main` — never force-push.

## Repo layout

- `index.html` — markup only (no inline styles/scripts beyond module entry)
- `css/main.css` — all styling incl. dark/light theme variables
- `js/data.js` — single source of truth for owner content (bio, education, experience, skills, certifications, projects, social links, YouTube video IDs)
- `js/main.js` — all interaction & animation logic (GSAP, ScrollTrigger, Lenis, Three.js, cursor, palette, theme)
- `assets/` — place `photo.jpg`, `resume.pdf`, `model.glb` here (repo root per brief)
- `CLAUDE.md` — this file

## Content rule

Never invent facts. `js/data.js` is the only place content lives; if it's not in `linkedin-profile.pdf` or the owner's stated details, don't add it.

## Publish

`git add -A`, commit, `git push origin main`. The site deploys from `main` via GitHub Pages at https://bondx21.github.io.
