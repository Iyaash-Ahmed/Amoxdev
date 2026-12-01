# AmoxDev Portfolio

Personal developer portfolio of Iyaash Ahmed (AmoxDev). Built with plain HTML, CSS and
JavaScript, with no build step and no dependencies, so it runs on any static host.

**Live site:** https://iyaash-ahmed.github.io/Amoxdev/

## Features

- **Dark and light themes:** toggle in the navbar, saved in `localStorage`
- **JSON project data:** projects are loaded from one file instead of being hardcoded
- **Real-time search** across titles, tags and categories
- **Category filters** generated automatically from the project data
- **Sorting:** newest, oldest, A to Z (featured projects always first)
- **Project preview modal** with image, description, and live/GitHub links
- **Pagination:** 6 projects per page
- **Lazy-loaded images** with fade-in
- **Animations:** gradient background, custom cursor, magnetic buttons, card tilt,
  scroll reveals, animated counters and page transitions
- **Responsive layout:** 3–4 columns on desktop, 2 on tablet, 1 on mobile
- Respects `prefers-reduced-motion`

## Running the site

Projects are loaded from `data/projects.json` with `fetch()`, which browsers only allow
over HTTP, so run a local server:

- **VS Code:** install the Live Server extension, then right-click `index.html` and choose
  *Open with Live Server*
- **Python:** `python -m http.server 8000`, then open <http://localhost:8000>
- **Node:** `npx serve .`

If you open `index.html` directly, the site still works but shows the fallback demo
projects from `data/projects.js`.

## Adding projects

Edit `data/projects.json`. Each project looks like this:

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

- Put screenshots in `assets/images/` (JPG, PNG or WebP; about 800×500 works best)
- New categories appear in the filters automatically
- Set `"featured": true` to show a project first with a featured badge
- Use `"#"` or `""` for `liveUrl` or `githubUrl` to hide that button
- After editing `projects.json`, update `data/projects.js` as well (it is the offline fallback)

## Customising

- **Colours:** CSS variables at the top of `styles/style.css`
- **Text and sections:** `index.html` (hero, about, services, contact)
- **Contact email:** `index.html` and `js/app.js`
- **Social links:** Contact section of `index.html`

## Deployment

- **GitHub Pages:** Settings → Pages → Deploy from a branch
- **Netlify:** drag and drop the folder at <https://app.netlify.com/drop>
- **Vercel:** run `npx vercel` in the folder

## Project structure

```
Amoxdev/
├── index.html            # all page sections
├── styles/style.css      # design system, themes, animations
├── js/app.js             # cursor, buttons, reveals, theme, contact form
├── js/projects.js        # search, filters, sorting, pagination, modal
├── data/projects.json    # project data
├── data/projects.js      # offline fallback copy of the project data
└── assets/images/        # project screenshots
```

## Roadmap

Headless CMS (Supabase or Firebase), admin dashboard, blog, case studies, analytics,
multi-language support and PWA support.
