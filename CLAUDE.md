# CIRINT


GitHub Pages serves the root of main at https://cirint.com.

Run npm ci and python3 build.py to rebuild index.html, motion-assets.js and legacy URL redirects. Edit paper.js and page.html for the site and cirint-motion for the interactive film. The film loads only after PLAY.

Extract CIRINT-v30.zip and keep its files together for offline playback.

- Do not delete `CNAME` or `.nojekyll`.
- Content rules: the internal "Circuit Intelligence 图解说明书" is internal philosophy, not public copy. Public text explains ideas only: no internal folder names, commands, script names, version numbers. Never present targets or milestones as achieved results; no invented customers, investors, or team credentials. Tone: concise research notes, like pi.website.
- Preview before pushing: `python3 build.py && python3 -m http.server 8000`.
- See README.md (Chinese) for hosting, DNS and email-routing details.
