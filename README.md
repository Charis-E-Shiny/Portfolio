# Charis E Shiny — portfolio

A no-build static portfolio. It is designed to work on GitHub Pages and Netlify without a package install or build step.

The site uses an Arial typeface and a black-and-grey palette in both themes, with a reduced-motion-aware cursor ripple and an India-marked globe.

## Run locally

Open `index.html` in a browser, or serve this folder with any static-file server.

## Publish

### GitHub Pages

1. Push these files to the repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch and `/ (root)`, then save.

### Netlify

Import the repository in Netlify and leave the build command empty and the publish directory as `.`. You can also drag this folder into Netlify Drop.

## Notes

- The project previews link to public repositories. CADVoice's two screenshots are included in `assets/`; the other project panels are original portfolio illustrations, not product screenshots.
- `assets/profile.png` is the provided profile photo and is hosted locally with the site.
- The radio uses the browser's built-in speech synthesis; no audio starts unless a visitor presses play.
- Bengaluru's local clock uses the `Asia/Kolkata` time zone.
