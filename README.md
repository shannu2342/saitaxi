# SaiVeena Tours and Travels

Scroll-driven travel website. GitHub Pages address: https://shannu2342.github.io/saitaxi/

Plain HTML, CSS and JavaScript: no build step, no WordPress, no database.

## Run it on your computer
`python3 -m http.server` in this folder, then open http://localhost:8000. Opening `index.html` by double-click will not work, because browsers block the film files that way.

## Change content
- Tours, prices, countries, WhatsApp number: `js/data.js`
- Text, address, phone numbers, questions: `index.html`
- Colours and layout: `css/style.css`

Every push to `main` updates the live site after a minute or two.

## Move it to saitaxi.com
Upload everything here to the hosting (for cPanel, the `public_html` folder).
