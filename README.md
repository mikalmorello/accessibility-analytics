# Accessibility Analytics

Accessibility Analytics explores ways to improve the lives of technology users with disabilities. It is a test page that notices how someone uses accessibility features, and a report of what it noticed.

Created in 2015 by Ramiro Oliva and Mikal Morello. The original PHP project is at [rosvain/accessibilityanalytics](https://github.com/rosvain/accessibilityanalytics), and its last version is kept here on the `pre-ai` branch. The version on `main` was rebuilt in December 2026 with AI help, as plain HTML, CSS and JavaScript that GitHub Pages can host.

## What it notices

- Whether someone mainly uses the keyboard or a mouse or touch (counts only, never which keys)
- Use of the "Skip to main content" link
- Page zoom and changes to the browser's text size
- System settings for high contrast and less motion
- Browser and operating system

These are hints, not proof of a disability.

## Data

Your own visits are kept in your browser's `localStorage` (the latest 50) and are never sent anywhere. The Analytics page also has 40 invented sample visits in `site/js/sample-data.js`, under "Sample visitors".

Collecting visits from everyone would need a server and database, a way for visitors to agree to it, and a privacy notice. The code to replace is `site/js/store.js`.

One switch, `LIVE_DATA_URL` in `site/js/data-mode.js`, turns off the sample visitors, the Beta tag and the
"Beta mode: mock data" banner. Until `store.js` is changed to use that address, each person would see only their own visits.

## Run it

No install or build step.

    npm start    # http://localhost:8000, needs Python 3
    npm test     # needs Node 22

## Not carried over from 2015

- The PHP experiments in `app/`: their session, browser and stored-visit checks now run in the browser. IP addresses are not collected.
- The video player, which had no video, and so caption tracking, which was planned but not written.
- The Use Case and Team Members menu items, which had no pages.

## License

No license has been chosen. Both authors hold rights in the original code.
