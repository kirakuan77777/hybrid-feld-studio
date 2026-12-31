# HYBRID FELD Digital Studio
Public static site. Buildless HTML/CSS and original JavaScript geometry.
- Real WebGL rendering (Three.js with local MIT license; no external CDN), actual indexed 3D geometry, normal vectors, physical material, animated camera-facing form and studio-light environment.
- Software compatibility renderer projects the same parametric 3D mesh with camera rotation, perspective, z-sort and normal-based lighting on Canvas 2D. No fake video fallback.
- Three sculptural models, pointer rotation, pause, reduced-motion support. Runs entirely client-side, no tracking or visitor data.
- Existing public New Year / virtual shrine work is the only named portfolio showcase. Remaining sections describe creative areas rather than unverified client references.
- Native browser autoplay with audible sound is device-policy dependent; New Year site requests autoplay and exposes mute / first interaction unlock separately.
- Publish the `dist` folder to any HTTPS static host (e.g. GitHub Pages) if moving hosting; no server needed.

## Public files
- index.html: creator portfolio
- newyear.html: static mirror of the New Year greeting.
- greeting-4k.mp4: public download (2160×3840).
Both pages are served directly from the root of main through GitHub Pages. The original chatgpt.site URLs remain available separately.
