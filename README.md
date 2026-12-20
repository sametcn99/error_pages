# Error pages

Two self-contained HTML pages for [sametcc.me](https://sametcc.me/). A moonlit lake, a blinking bird and a radio beacon tell visitors what happened while the links below give them a way back.

| [404 · Page not found](public/404.html) | [503 · Service unavailable](public/503.html) |
| --- | --- |
| ![A bird blinks on top of the number 404 above a lake under a crescent moon.](preview/404-preview.gif) | ![A radio tower pulses beside the number 503 as the lights reflect on the lake.](preview/503-preview.gif) |
| Return home or browse the archive. | Retry the current URL or return home. |

[View both mobile layouts](preview/mobile.png)

## Use the pages

Open either file in [public](public/) directly in a browser. Each file embeds the artwork, fonts, favicon, styles and motion controls. The pages work offline, including when the main site cannot serve assets. The footer button pauses the animation. Reduced motion starts the scene paused, and with JavaScript disabled the scene stays still.

To serve a page, configure your web server to send its HTML as the body of the matching error response. Keep the requested URL in the address bar so **Try again** can revisit it. A static file host may otherwise send a successful `200` response.

Both files include `<meta name="robots" content="noindex, nofollow">`. The [NGINX configuration](deploy/nginx.conf) also sends these headers on both error responses.

```http
X-Robots-Tag: noindex, nofollow
Cache-Control: no-store, max-age=0
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
```

These [crawler directives](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) belong on the error pages only. Keep indexing rules for healthy pages separate.

## Customize the artwork and copy

Use Node.js 22.12 or later and npm. The generated HTML is committed so serving it requires no build step.

```sh
npm ci --ignore-scripts
npm run build
npm test
```

- Edit [src/build.cjs](src/build.cjs) to change the messages, button links, icons and animated details.
- Edit [src/page.html](src/page.html) to change the page title, footer link, typography, layout or motion controls.
- Edit [src/art.cjs](src/art.cjs) to redraw the 640 × 220 pixel landscape. The generator uses a fixed seed for each scene and encodes the image with Sharp.

If you adapt the pages for another site, replace the links in both the template and the generator. Update the corresponding assertions in [the tests](test/pages.test.cjs) when changing the copy.

## Optional deployment with Traefik

[Compose](compose.yaml) runs one unprivileged, read-only NGINX service. It joins an existing Docker network shared with Traefik and publishes no host ports. The two internal listeners serve the same response for every path on their respective port.

| Internal destination | HTTP response | File |
| --- | --- | --- |
| `samet-error-pages:8080` | 404 | `public/404.html` |
| `samet-error-pages:8081` | 503 | `public/503.html` |

1. Set `PROXY_NETWORK` to the existing Docker network name if it differs from `coolify`. Run `docker compose config -q`, then `docker compose up -d --wait`.
2. Copy [deploy/traefik.example.yaml](deploy/traefik.example.yaml) outside the watched directory. Replace the example hosts, domain pattern and entry point names. Provide DNS and TLS coverage separately.
3. Review [router priorities](https://doc.traefik.io/traefik/reference/routing-configuration/http/routing/rules-and-priority/). The example assumes a default catch-all at `-1000` and application routers above `-850`. Its last rule covers **all unmatched hosts**. Narrow that rule if the proxy serves unrelated domains.
4. Start with dedicated test hosts, then move the reviewed file into the watched directory. Check the status, headers and page body, then verify a working application and its own missing-page response.

| Priority | Request left unmatched by application routers | Result |
| --- | --- | --- |
| `-850` | A listed hostname whose route has disappeared | 503 |
| `-900` | Another single-level subdomain of the example domain | 404 |
| `-950` | Any other unmatched host | 503 |

ACME HTTP challenge paths are excluded. A new application with a normal matching route takes precedence automatically. Add its hostname to the first rule on both entry points only if you want a 503 when that route disappears. Errors returned by an existing application route keep their original responses.

To roll back, move the custom routing file outside the watched directory first. Verify the original fallback has resumed before running `docker compose down` in this project.

## Fonts

[Familjen Grotesk](src/fonts/familjengrotesk.txt) and [Azeret Mono](src/fonts/azeretmono.txt) are distributed under the SIL Open Font License 1.1. Each generated file includes the font notices.
