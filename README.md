# AmoxDev — Portfolio Website

A premium, animated developer portfolio for **AmoxDev** — business website developer.
Built with pure HTML, CSS and JavaScript (no build step, no dependencies), so it runs
anywhere and deploys to any static host for free.

## ✨ Features

- 🌙 **Dark / Light mode** — toggle in the navbar, saved in `localStorage`
- 🗂 **JSON-based project CMS** — no hardcoded projects, edit one file
- 🔍 **Real-time search** — searches titles, tags and categories
- 🏷 **Category filters** — chips generated automatically from your data
- ↕️ **Sorting** — Newest, Oldest, A→Z (featured projects always first)
- 🖼 **Live preview modal** — big image, description, Live & GitHub buttons
- 📄 **Pagination** — 6 projects per page, handles any collection size
- ⚡ **Lazy-loaded images** with fade-in
- 🎨 **Animations** — animated gradient background, custom cursor, mouse spotlight,
  magnetic buttons, 3D card tilt, scroll reveals, staggered loading, floating hero,
  animated counters, smooth page transitions
- 📱 **Fully responsive** — 3–4 columns desktop, 2 tablet, 1 mobile
- ♿ Respects `prefers-reduced-motion`

## 🚀 Running the site

The projects are loaded from `data/projects.json` with `fetch()`, which browsers only
allow over HTTP. So run a tiny local server (any option works):

**Option A — VS Code (easiest):** install the **Live Server** extension → right-click
`index.html` → *Open with Live Server*.

**Option B — Python:** `python -m http.server 8000` then open <http://localhost:8000>

**Option C — Node:** `npx serve .`

> If you double-click `index.html` instead, the site still works but shows built-in
> demo projects (from `data/projects.js`) and a small notice.

## ✏️ Adding your own projects

Edit **`data/projects.json`**. Each project looks like this:

```json
{
  "id": 9,
  "title": "My New Client Website",
  "category": "Business",
  "image": "assets/images/my-project.jpg",
  "description": "What the project is and what you built.",
  "liveUrl": "https://client-site.com",
  "githubUrl": "https://github.com/you/repo",
  "featured": true,
  "tags": ["SEO", "React"],
  "date": "2026-07-01"
}
```

- Put the screenshot in `assets/images/` (JPG/PNG/WebP, ~800×500 looks best)
- `category` chips are generated automatically — new categories just appear
- Set `"featured": true` to pin a project to the front with a ★ badge
- Use `"#"` or `""` for `liveUrl`/`githubUrl` to hide that button in the modal
- **Tip:** after editing `projects.json`, also update `data/projects.js` (same data,
  used only as offline fallback) — or just ignore it if you always use a server

## 🎨 Customising

- **Colors:** edit the CSS variables at the top of `styles/style.css`
  (`--accent`, `--accent-2`, backgrounds, etc.)
- **Your name/text:** edit `index.html` (hero, about, services, contact)
- **Email:** search for `iyaashahmed7@gmail.com` in `index.html` and `js/app.js`
- **Socials:** update the links in the Contact section of `index.html`

## 🌍 Deploying (free options)

- **GitHub Pages:** push this folder to a repo → Settings → Pages → deploy from branch
- **Netlify:** drag & drop this folder at <https://app.netlify.com/drop>
- **Vercel:** `npx vercel` in this folder

## 📁 Structure

```
Amoxdev/
├── index.html            # the whole site (all sections)
├── styles/style.css      # design system, themes, animations
├── js/app.js             # cursor, magnetic buttons, reveals, theme, form
├── js/projects.js        # CMS: search, filter, sort, pagination, modal
├── data/projects.json    # ← YOUR PROJECTS LIVE HERE
├── data/projects.js      # offline fallback copy of the same data
└── assets/images/        # project screenshots (SVG templates included)
```

## 🔮 Future upgrades (planned)

Supabase/Firebase CMS · admin dashboard · blog · case studies · analytics ·
multi-language · PWA support
