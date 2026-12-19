# Minwa Bentley · Personal identity

A responsive personal profile built with HTML, CSS and JavaScript ES modules. The 300 × 480 identity card hangs from the header rail, swings, responds to pointer and keyboard input, and turns over to reveal its reverse. The page also includes a persistent theme switch, a typed tagline, email copying and a downloadable vCard.

## Run locally

Use Node.js 22 or newer and npm.

```sh
npm install
npm start
```

Open the URL printed by `serve`. The start script runs `npx serve .`, which may download the server on first use. ES modules require an HTTP server and will not run from `file://`. Any static HTTP server can serve the project without a build step. Clipboard access works best on HTTPS or localhost.

```sh
npm test
npm run typecheck
```

Tests use Node's built-in test runner. TypeScript is the only development dependency and checks the JavaScript without emitting files.

## Architecture

- **Domain** contains pure functions for the pendulum, tap detection, theme resolution, email validation, typewriter state and vCard formatting. These functions have no browser dependencies or timers.
- **Services** wrap storage, clipboard, downloads, media queries and the animation frame loop. The loop stops once the pendulum settles. The drag uses a spring target, and the clip has its own secondary rotation.
- **Features** connect the domain and services to page elements. Each feature owns one part of the interface.
- **Shared** holds the checked DOM lookup helpers. A missing element or incorrect element type produces a descriptive error.
- **Config** contains the validated, frozen identity details. **Boot** runs a small classic script before the stylesheet loads to apply the initial theme. **Main** starts the features.

The CSS imports settings, base rules, layout and components in that order. Google Fonts are bundled locally with their Open Font License files, so rendering does not require a font service.

## Project tree

```text
index.html
package.json
package-lock.json
jsconfig.json
assets/
  icon.svg               Page icon
  fonts/                  WOFF2 fonts and licenses
  images/
    profile.jpg           Original photo
    portrait.jpg          768 × 648 cropped portrait
src/
  scripts/
    boot/theme-init.js
    config/site.config.js
    domain/               Physics, theme, email, typewriter, vCard
    services/             Browser API wrappers
    shared/dom.js
    features/
      identity-card/
      theme-toggle/
      tagline/
      contact/
      profile/
    main.js
  styles/
    settings/tokens.css
    base/
    layout/
    components/
    main.css
tests/
  domain/                 Tests for each domain module
```

## Customise

- Edit `src/scripts/config/site.config.js` for the name, role, email, portrait and taglines. Update the static HTML copy and page description too if changing the identity. The portrait path is relative to the page.
- Edit `src/styles/settings/tokens.css` for colours, fonts, card dimensions and shared timing values. The card uses contrasting colours in each theme.
- Tune the frozen `PHYSICS` object in `src/scripts/domain/physics.js`. Gravity is `clamp(10900 / length, 18, 36)`, with shared damping 2.2, air drag 0.55 and four integration substeps. Push and release use the same damping. The drag spring uses 380/36 stiffness/damping and a soft 0.9-radian pull limit. The clip uses 70/6 stiffness/damping with a 0.35-radian limit. Entrance drop, push strength and release damping are also set here. Run the physics tests after changing these values.
- The hanger uses `--s` for scale and `--strap` for viewport-based strap length. Short desktops, tablets and phones set their scale in `src/styles/layout/responsive.css`. The desktop strap reserve is 200px, or 162px on short screens. The phone strap is 86px at rendered scale.
- Card dimensions, padding, photo size, shadow colours and flip duration live in `src/styles/settings/tokens.css`. Card faces, suspension and hover shadows are styled in `src/styles/components/identity-card.css`.
- Adjust `TYPE_TIMING` in `src/scripts/domain/typewriter.js` for typing, holding, erasing and inter-phrase delays.
- Responsive breakpoints live in `src/styles/layout/responsive.css`. The short-desktop adjustment also uses the height media query in `src/styles/components/profile.css`.

## Interaction and accessibility

Drag the card with a mouse or touch, or tap it to turn it over. The buttons also flip and push it. With **Give it a swing** focused, use the left and right arrow keys to push in either direction. The card itself responds to Enter and Space.

The theme follows the system preference until a choice is saved under `minwa-theme`. Reduced motion disables the entrance, swing, animated flip and blinking caret, and displays all taglines as static text. Status messages announce card flips and contact actions. The hidden card face is excluded from the accessibility tree.
