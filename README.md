# VELOCITY — 3D Sports Equipment Store

A responsive sports-equipment storefront with an interactive Three.js football hero, product filtering, add-to-bag interactions, and responsive navigation.

## Run locally
1. Extract the ZIP.
2. Open a terminal in this folder.
3. Run `python -m http.server 8000`
4. Visit `http://localhost:8000`

The Three.js module is loaded from jsDelivr, so an internet connection is required for the 3D hero and Google Fonts. The page has a simple fallback if WebGL is unavailable.

## Files
- `index.html` — page structure
- `style.css` — responsive visual design
- `main.js` — Three.js scene and interactions
