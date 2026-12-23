# Pagemoon website

The public pages for the Pagemoon app, served by GitHub Pages at https://konapps.github.io/Pagemoon/.

| Page | Address |
|---|---|
| Home | `/` |
| Terms of Use | `/terms/` |
| Privacy Policy | `/privacy/` |
| Delete your account | `/delete-account/` |

Plain HTML and one stylesheet, with no build step: edit a page, push to `main`, and it is live a minute or two later.

- Change "Last updated" on a page whenever its meaning changes.
- The contact email appears in every page. To change it, replace it in all `.html` files.
- `404.html` uses full `/Pagemoon/` paths. Change them if the site moves to its own domain.
- The app links to `/terms/` and `/privacy/`, so keep those addresses working.

The look follows the app. `assets/site.css` holds the styles, `assets/books.css` the colours of each book on the home page, and `assets/journey.js` draws the moving scene from the pictures in `assets/journey/`.

Fonts: Newsreader and Instrument Sans, SIL Open Font License 1.1 (licence texts in `assets/fonts/`).
