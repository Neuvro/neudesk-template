# Sitemap
Last changed: <date>

## Pages
| Page | Address | Content file | Purpose | Sections, in order |
|---|---|---|---|---|
| Home | `/` | `pages/home.json` | | |
| Work | `/work/` | `pages/work.json` | | |
| A project | `/work/<slug>/` | `projects.json` item | | |
| About | `/about/` | `pages/about.json` | | |
| Contact | `/contact/` | `pages/contact.json` | | |
| Not found | (any missing address) | `pages/404.json` | Says the page isn't here; offers the way back | |

## Navigation
| Label | Goes to | Order |
|---|---|---|

## Footer
- Groups and links:
- Legal or small print (the owner's text only):

## Collections
| Collection | File | Each item's fields | Who adds items (the owner in Neudesk: `items: "neudesk"`) | Sorted by |
|---|---|---|---|---|
| projects | `src/content/projects.json` | id, status, slug, year, title, summary, cover, cover_alt, seo_title, seo_description, body, ... | | |

## Links the owner may change in Neudesk
| Link | Form (href or typed) | Kinds |
|---|---|---|

## Locks and fixed fields (with reasons)
| Key or path | Reason |
|---|---|
| `<collection>@*#slug`, only if its addresses must never change | For example: links outside the site point at them. Left unlocked, Neudesk adds the redirect with the change |
