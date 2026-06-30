# Sanitization Console

A single-screen, zero-scroll dashboard that demonstrates client-side XSS sanitization — type a payload and watch it rendered two ways, side by side: raw (vulnerable) and escaped (safe).

![status](https://img.shields.io/badge/stack-HTML%20%2B%20Tailwind%20%2B%20Vanilla%20JS-14181C) ![backend](https://img.shields.io/badge/backend-none-1F7A4D) ![purpose](https://img.shields.io/badge/purpose-education-D7263D)

## What it does

Cross-Site Scripting (XSS) happens when untrusted input gets rendered as live HTML instead of plain text, letting an attacker's markup or script execute inside the page. This tool makes that distinction visible instead of theoretical.

Type anything into the input panel — including real attack payloads — and two output panels update in real time:

| | Box A — Unsanitized | Box B — Sanitized |
|---|---|---|
| Render method | `element.innerHTML` | `element.textContent` + manual entity encoding |
| Behavior | Parsed as live HTML. Scripts and event handlers execute. | Always rendered as inert text. Nothing can execute. |
| Status seal | `EXECUTING` | `NEUTRALIZED` |

Box A is genuinely vulnerable, not just styled that way — including a small trick to force injected `<script>` tags to actually run (browsers normally leave script tags inserted via `innerHTML` inert; this app rebuilds and reinserts them so the demo reflects what a real DOM-based XSS sink would do). Event-handler payloads like `onerror=` fire immediately on their own.

Try the built-in payload chips (`<script>`, `<img onerror>`, `<svg onload>`) or write your own.

## Why it's safe to play with

Everything runs entirely in your own browser tab. There's no backend, no network request, no storage. Whatever "attack" fires in Box A is happening against this page only, because you typed it yourself.

## How the sanitizer works

The core logic lives in `sanitizeInput()` inside `app.js`. It's a deliberately manual, regex-free implementation, written to be read and understood rather than dropped in as a black box:

```js
function sanitizeInput(rawString) {
  const ENTITY_MAP = {
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;'
  };

  let safeString = '';
  let dangerousCharCount = 0;

  for (let i = 0; i < rawString.length; i++) {
    const currentChar = rawString[i];
    if (Object.prototype.hasOwnProperty.call(ENTITY_MAP, currentChar)) {
      safeString += ENTITY_MAP[currentChar];
      dangerousCharCount++;
    } else {
      safeString += currentChar;
    }
  }

  return { safeString, dangerousCharCount };
}
```

It walks the input character by character and swaps five characters for their HTML entity equivalents:

- **`<` `>`** — define HTML tags. Left unescaped, a string like `<script>` stops being text and becomes a real element.
- **`"` `'`** — close quoted HTML attributes early. These are what let an attacker break out of something like `value="..."` and inject a new attribute (e.g. `onerror=`) next to it.
- **`/`** — escaped to prevent an attacker from forging a closing tag sequence (e.g. sneaking `</script>` into a string meant to stay inside an existing script block).

Box B demonstrates two complementary defenses:
1. **`element.textContent = rawString`** — the browser-native fix. It never parses the string as markup, regardless of content. This is usually the right call when you just need to *display* user input.
2. **The encoded entity string itself** — useful when the value needs to be re-embedded into an HTML template or string rather than set via a DOM property.

## Project structure

```
.
├── index.html          # layout, structure, content
├── style.css           # design tokens, fonts, animations, custom utilities
├── app.js              # sanitization logic + render pipeline (clean)
└── app.commented.js    # same logic, heavily annotated for teaching/reference
```

## Running it

No build step, no dependencies to install.

```bash
git clone <this-repo>
cd sanitization-console
open index.html   # or just double-click it / drag into a browser
```

Tailwind is loaded via CDN and fonts via Google Fonts, so an internet connection is needed on first load for styling — the sanitization logic itself works fully offline.

## Design notes

The visual language is a "security-audit console": light paper background, thick ink borders, a blocky 3-row grid, and rubber-stamp status seals on each output panel, set in JetBrains Mono throughout. Built to read as a diagnostic instrument rather than a generic dashboard template.

## Disclaimer

This is a teaching tool, not a production sanitizer. The five-character entity map covers the classic HTML-injection vectors but is **not** a complete XSS defense for real applications — it doesn't handle context-aware escaping (HTML vs. attribute vs. JS vs. URL contexts), CSS injection, or more advanced bypass techniques. For real projects, use a maintained library (e.g. [DOMPurify](https://github.com/cure53/DOMPurify)) and follow [OWASP's XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html).

## License

MIT — use it, fork it, teach with it.
