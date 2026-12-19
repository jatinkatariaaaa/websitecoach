# Smart Money Institute — website

Glassmorphism website for a Forex / Price Action / Smart Money Concepts online trading institute in India, with alternating dark and light sections.
Pure HTML + CSS + JS, no dependencies (Google Fonts only).

**Dark or light sections:** every `<section>` is dark by default. Add `theme-light` to its class list (for example `class="section theme-light"`) to turn it white; remove it to make it dark again. All colours live as tokens at the top of `css/style.css`.

## Folders

| Path | What it is |
| --- | --- |
| `website/` | The actual site. **Deploy this folder.** |
| `website/index.html` | All page content (sections, pricing, FAQ, footer, embedded demo and WhatsApp links) |
| `website/css/style.css` | Design system: colours, glass cards, layouts, animations, responsive rules |
| `website/js/main.js` | Interactions: animations, curriculum tabs, SMC chart walkthrough, live IST session clock, challenge calculator |
| `website/assets/3d/` | Original 3D renders (including the certificate). `.webp` files are used on the site, `.png` masters are for social posts/ads |
| `tools/server.js` | Small local server (no install needed) |
| `tools/3d-studio/` | three.js studio that renders the 3D images |

## Preview locally

```bash
node tools/server.js
```

Then open http://localhost:5173. You can also just double-click `website/index.html`.

## Deploy

Production runs at https://websitecoach-alpha.vercel.app/ from the main branch.
Vercel builds with Node.js using `node tools/build-blog.mjs` and publishes `dist/`.
Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in the project environment.
The blog uses a read-only query against `public.blog_posts` with row level security for published posts.
No student information is stored. Application links open a prefilled chat on WhatsApp.

## Blog updates

Edit posts in the Supabase Table Editor. Each record has a unique lowercase hyphenated slug,
a numeric position, a title, a summary, a sections JSON array of [heading, paragraph] pairs,
and a published flag. Redeploy on Vercel after editing to rebuild the HTML pages.
The build fails if the database request fails so the last successful deployment remains available.

The existing GitHub Pages workflow serves `website/` directly. To refresh that snapshot
and the local preview, set the same environment variables locally, run
`node tools/build-blog.mjs --snapshot`, and commit the generated pages in `website/blog/`.
Remove obsolete static article folders from the snapshot when retiring posts.
The Vercel build excludes this snapshot and uses the published records from Supabase.

## Assets

Photos are locally hosted Unsplash stock images. The certificate is a sample render.

## Re-render the 3D images (e.g. to change colours)

```bash
node tools/server.js
```

Open http://localhost:5173/studio/ and click **Render all & save**. Materials, colours and lighting live in `tools/3d-studio/studio.js`. The studio loads three.js from a CDN, so it needs internet.
