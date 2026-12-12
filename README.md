# VJ NEIL Movies — Free VJ Profile Research

This version removes the paid OpenAI API dependency. When a viewer opens a VJ profile, the backend searches public web results through DuckDuckGo HTML search and open knowledge sources (Wikipedia and Wikidata), then displays the returned text inside the app. It does not show search-result links in the profile.

## Included
- `VJ_NEIL_MOVIES_FREE_AUTO_VJ_RESEARCH.html` — updated app; keep it one folder above this backend folder.
- `server.js` — Node.js backend, no API key and no paid npm packages.
- Six-hour in-memory cache to reduce repeat lookups.
- `/health` endpoint for a basic server check.

## Run locally
1. Install Node.js 18 or newer.
2. Put this folder beside `VJ_NEIL_MOVIES_FREE_AUTO_VJ_RESEARCH.html`.
3. Open a terminal in this folder and run `npm start`.
4. Visit `http://localhost:3000`.

## Hosting
Deploy the folder to a Node.js host that supports a start command of `npm start`; place the HTML file at the path expected by `APP_FILE` (one level above this folder). The host must allow outbound HTTPS requests. A free host may sleep, impose usage limits, or change its free tier.

## Important accuracy limits
This is a free research starter, not an AI fact-checker or an official Google Search API. DuckDuckGo's HTML results can change or block automated requests. Wikipedia/Wikidata may have no entry for local VJs. Search snippets are not proof: movie credits, catchphrases, personal background, voice and style remain blank unless a source explicitly supports them. The profile displays collected text and a research note; a human should verify important claims.

The app keeps profile biography separate from the VJ's catalogue movies. It does not place external search buttons or source links in the profile.
