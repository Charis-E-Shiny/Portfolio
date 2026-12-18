# Charis E Shiny — portfolio

A no-build, multi-page static portfolio. It is designed to work on GitHub Pages and Netlify without a package install or build step.

The site uses an Arial typeface and a black-and-grey palette in both themes, with a reduced-motion-aware cursor ripple and an India-marked globe.
The project archive is a pannable map, and the arcade is an original Three.js WebGL world. Three.js is loaded from jsDelivr only on the arcade page; the other pages remain usable without it.

## Run locally

Serve this folder over HTTP so the arcade's JavaScript modules can load. For example, from this folder run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`. If WebGL or the Three.js CDN is unavailable, the arcade page links to the same projects through the work map.

## Publish

### GitHub Pages

1. Push these files to the repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch and `/ (root)`, then save.

### Netlify

Import the repository in Netlify and leave the build command empty and the publish directory as `.`. You can also drag this folder into Netlify Drop.

## Notes

- Pages: `index.html` (home), `work.html` (pannable project map), `arcade.html` (3D world), `entertainment.html`, and `about.html`. Each project also has its own page in `projects/`.
- The arcade needs a WebGL-capable browser and an internet connection to fetch Three.js from jsDelivr.
- The project previews link to public repositories. CADVoice's two screenshots are included in `assets/`; the other project panels are original portfolio illustrations, not product screenshots.
- `assets/profile.png` is the provided profile photo and is hosted locally with the site.
- The radio uses the browser's built-in speech synthesis; no audio starts unless a visitor presses play.
- Bengaluru's local clock uses the `Asia/Kolkata` time zone.
