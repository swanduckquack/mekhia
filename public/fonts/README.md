# Custom Mekhia Font Directory

Drop your compiled `Mekhia.woff2` font file into this directory (`public/fonts/Mekhia.woff2`).

The `@font-face` rule in `src/app/globals.css` exposes `--font-mekhia` (`font-family: "Mekhia"`), and `<MekhiaScript />` will automatically detect or render it once available. Until then, `<MekhiaScript />` renders a modular geometric SVG abugida fallback incorporating Mekhia's *Fe Bas* cluster connectors and *Hol Bas* terminal marks.
