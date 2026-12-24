# Sitemap
Last changed: Nov 21 2026

Every page is built in each region (`src/config/regions.json`): the US at `/`, the UK at `/uk/`. The design system page
and the page-not-found page are built once, at the root.

| Address | Page | Sections, in order (`sections` in its file) |
|---|---|---|
| `/` | Home (`pages/home.json`) | hero (split), logos (marquee), features (grid), work (grid), testimonials (carousel), pricing (cards), journal (grid), questions (accordion), call to action (band) |
| `/landing/` | A landing page (`pages/landing.json`) | hero (centered), features (tabs), logos (grid), testimonials (grid), pricing (rows), questions (list), call to action (split) |
| `/contact/` | Contact: a sample form that posts nowhere (`pages/contact.json`) | |
| `/work/`, `/work/<slug>/` | Work and its projects (`pages/work.json`, `projects.json`) | |
| `/journal/`, `/journal/<slug>/` | Journal and its posts (`pages/journal.json`, `posts/*.json`) | |
| `/documents/` | Documents in the downloads folder (`pages/documents.json`, `documents.json`) | |
| `/legal/`, `/legal/<slug>/` | Legal and its documents, the cookie policy among them (`pages/legal.json`, `legal-documents.json`) | |
| `/system/` | The design system page (`pages/system.json`): internal, noindex, linked from nowhere | |
| any other address | Page not found (`pages/404.json`) | |

- **Navigation** (`globals/navigation.json`): Work, Journal, Documents, Sample landing page, Contact, Sample project one,
  Example link.
- **Footer** (`globals/footer.json`): Site, Legal and Elsewhere columns; the cookie settings button; the region links.
- **Collections:** `projects`, `posts`, `legal-documents`, `documents` (`neudesk.json`).
