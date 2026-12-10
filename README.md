# The Season Says

**The Season Says · 계절이 말한다 · Deir an Séasúr** This is a local, client-side seasonal almanac. It deliberately combines Northern Hemisphere astronomical boundaries with U.S., Korean, and Irish cultural traditions. The rules are editorial choices, not universal prescriptions.

## Run locally

Install Node.js 20 or newer. There are **no application dependencies to install**. Open a terminal in the project directory:

```sh
npm run dev
```

Open `http://127.0.0.1:5173`. Stop the server with Ctrl+C. Alternatively run `node scripts/dev.mjs`. Reload after changing source files; the tiny server intentionally has no hot-reload framework. Do not open `index.html` directly with `file://`: browsers require HTTP to load JavaScript modules and CSV files.

```sh
npm test
npm run build
node scripts/dev.mjs --dist
```

The build copies the static application into `dist/` and inserts the configured title and description into the HTML. Only one preview server can use port 5173 at a time. Node is a development tool; the deployed site needs no backend, accounts, API keys, database, or cloud setup. All application resources are local. Jeju uses a self-hosted font and the other languages use system font stacks. No analytics or geolocation are used.

## Project map

- `src/config/site.js`: branding, localized tagline and metadata, temporary background fallbacks, supported exploration years.
- `src/data/calendar.csv`: primary source of truth for the seasonal periods and suggestions.
- `src/data/daily-colors.csv`: 366 daily light/dark palettes imported from `in_season_daily_colors_v3.csv`.
- `src/data/annual-dates.csv`: maintained astronomical instants and Korean lunar holiday dates.
- `src/lib/`: CSV validation, local civil-date arithmetic, and calendar engine.
- `src/i18n/messages.js`: English, Korean, and Irish UI copy and countdown wording.
- `src/components/views.js`: reusable homepage card rendering; `src/components/timeline.js` renders the Seasonal Timeline.
- `src/main.js`: application state, date controls, routing, live clock, preferences.
- `src/styles/main.css`: responsive light/dark design, without shadows or gradients.
- `tests/calendar.test.js`: calendar, validation, localization, and leap-year tests.

## Working product name

The localized **`productName` map in `src/config/site.js`** defines the product name for English, Korean, and Irish. The heading, document title, build-time HTML title, and relevant page references use that configuration and follow the selected language. The build generates localized initial HTML for each language. Taglines and descriptions are independently localized in the same file. Rebuild after changing branding. Production URLs, language routes, and the shared social image are configured here too. The root asset `previewimage.png` is copied unchanged into `dist/previewimage.png`, and its absolute production URL is used for Open Graph and Twitter previews. The generic package name is deliberately independent of the product name.

## Editing `calendar.csv`

Save as UTF-8 CSV with the header intact. A spreadsheet editor or plain-text editor works. Rows describe inclusive seasonal periods, their presentation phases, or date-wide guidance. Multiple rows may be active together; they are never forced into mutually exclusive holidays.

| Columns | Meaning |
| --- | --- |
| `id` | Required unique stable identifier. Used for comparisons; not shown to visitors. |
| `name_en`, `name_ko`, `name_ga` | Names in English, Korean, and Irish. Populate all three for complete localization. |
| `category` | `season`, `holiday`, `transition`, `recognition`, `phase`, or `guidance`. Broad seasons coexist with other categories. |
| `start_rule`, `end_rule` | Required inclusive boundaries, using the rule syntax below. |
| `priority` | Numeric prominence. Higher numbers appear first in the primary card. This does not remove other periods. |
| `emoji` | Optional single seasonal symbol. Symbols appear in the primary card and the Also in Season headings. |
| `description_en`, `description_ko`, `description_ga` | Short localized introductions. |
| `permissible_{decor,food,activities,media}_{en,ko,ga}` | Optional suggestions, split into the four content groups and three languages. |
| `impermissible_{decor,food,activities,media}_{en,ko,ga}` | Optional future “for later” guidance. Intentionally blank in this prototype. No prohibitions have been invented. |
| `notes` | Internal editorial notes; not rendered. |
| `parent_id` | For a `phase` row, the broad season ID whose activation, priority, emoji, and content rules it inherits. |

Content fields can safely remain blank. The UI omits empty groups. Keep translated content aligned; it does not translate English on the fly or silently insert English into other languages.

Within a list cell, separate items with **` | `**, for example `Fresh flowers | Light linens`. A literal pipe is therefore reserved as the list delimiter. Ordinary CSV rules still apply: quote a cell containing a comma, quote, or newline, and escape literal quotation marks by doubling them. Example:

```csv
"Red, white, and blue accents"
"A book called ""Winter"""
```

### Date rules

- Fixed date: `10-01`, `01-06`, `12-26` (two-digit month/day).
- Named astronomical event: `spring`, `summer`, `autumn`, `winter`.
- Named lunar holiday: `lunar-new-year`, `chuseok`.
- Calculated Gregorian Easter: `easter` (Western Easter).
- Calculated U.S. holidays: `memorial` (last Monday in May), `labor` (first Monday in September), `thanksgiving` (fourth Thursday in November).
- Add/subtract calendar days with one integer suffix: `easter-14`, `chuseok-21`, `thanksgiving+1`, `spring-1`.

Dates include both endpoints. If the end comes before the start, the period crosses into the following year. Thus `thanksgiving+1` to `01-06` covers Black Friday through January 6. The engine also evaluates the previous year's periods, so January remains correct.

Spring continues until the day before astronomical summer. A separate summer-adjacent row begins on Memorial Day. Late summer starts on Labor Day, replacing the broad summer row. Autumn continues through the day before the astronomical winter solstice. Winter starts on the local calendar date of that solstice; this replaces the original December 1 cultural-winter rule. March 18 through the day before spring is a transitional overlay. Lunar previews use 21 days; Easter uses 14 days. Juneteenth is currently omitted; it can be restored by adding a CSV row. These offsets are editable in the CSV.

To add a period, copy a row, assign a new ID, provide its dates and three translations, and leave unused suggestions blank. Adjust `priority` only if its prominence should change. Ordinary calendar edits require no component changes. Run `npm test` and check the chosen date afterward.

### Annual astronomical and lunar data

The maintained exploration range is **1900–2127**, including leap years. `annual-dates.csv` has `year,event,date` columns. Astronomical dates are UTC instants (`YYYY-MM-DDTHH:mm:00Z`), converted to the visitor's **local calendar date**. That whole local date starts the seasonal period: this is a date-based almanac, not an instant-based astronomy clock. Lunar holidays are Korean civil dates (`YYYY-MM-DD`) and never shifted into another time zone.

Sources for maintenance (the original curated 2024–2028 records are preserved):

- [National Weather Service astronomical seasons, 2025–2030](https://www.weather.gov/dvn/Climate_Astronomical_Seasons), including UTC times.
- [U.S. Naval Observatory season data](https://aa.usno.navy.mil/data/Earth_Seasons), including the 2024 boundaries.
- [Korea Astronomy and Space Science Institute calendar data](https://astro.kasi.re.kr/kor/life/post/calendarData) for Korean lunar holidays. Future calendar publications can be provisional.
- [KASI's explanation of Korean/Chinese lunar-date differences](https://www.kasi.re.kr/publication/post/newsMaterial/2151): Korean Seollal is February 7 in 2027, not the Chinese date of February 6.

Expanded dates use [Astronomy Engine v2.1.19](https://github.com/cosinekitty/astronomy/releases/tag/v2.1.19) for equinoxes and solstices, rounded to the nearest UTC minute. Korean lunar holidays through 2050 use the [Korean lunar calendar reference table](https://github.com/usingsky/korean_lunar_calendar_py). For 2051–2128 they are **calculated projections** using Node's ICU Dangi calendar in Asia/Seoul, with ordinary lunar month 1/day 1 and month 8/day 15 (excluding leap months). These are not official future KASI publications and should be checked as official calendars become available. Astronomical times far into the future also depend on predicted Earth rotation. Historical years apply today's seasonal and holiday rules retrospectively; they do not model when holidays were established or historical changes to holiday laws.

Regenerate with `node scripts/extend-annual-dates.mjs /path/to/astronomy.cjs /path/to/korean_lunar_calendar.py [python3]`. Generation used Node 24.19.0 / ICU 78.3; runtime versions can affect projected lunar dates. The converters are maintenance inputs only: the site ships the static CSV without new runtime dependencies.

Extend the annual CSV and `minYear`/`maxYear` in site configuration together. Include the following year's spring for winter periods that cross the upper boundary. The CSV includes complete 1899 and 2128 buffer years for carryover periods and next-year countdowns. Add neighboring-year lunar dates if extending countdown support beyond the displayed range. Missing annual events are omitted; dates outside the supported range display a notice rather than inventing astronomical or lunar dates. The device clock itself always works.

## Editing `daily-colors.csv`

The active source is `src/data/daily-colors.csv`, imported unchanged from the supplied `in_season_daily_colors_v3.csv`. Edit the active source for future changes; the root file is the original import, not a second live source.

There are 366 date rows, including February 29. The columns are:

- `date_mm_dd`: calendar month/day, such as `02-29`; used for lookup, never the day-of-year index.
- `leap_day_index`: reference index within a leap year (1–366).
- `base_seasonal_color`: preserved editorial reference color; not separately applied to the UI.
- `light_background`, `light_text`, `light_slider_accent`: light appearance colors.
- `dark_background`, `dark_text`, `dark_slider_accent`: dark appearance colors.

Use six-digit hex values. System appearance chooses the matching light/dark columns. Changing the date immediately updates the page background, page text (including secondary utility copy), and slider accent. Cards and calendar-picker surfaces retain their fixed appearance colors. Non-leap years skip February 29 without shifting any later dates.

Blank or invalid display colors fall back independently to `fallbackPalette` in `src/config/site.js`. The parser also accepts the original month/day and background-only schema for compatibility. The original background fallback configuration remains available to that legacy helper.

## Validation and behavior

CSV warnings identify the file and row for invalid calendar rules, duplicate IDs, invalid month/day pairs, duplicate colors, and invalid hex values. Malformed rows are skipped; invalid optional colors fall back. An unclosed quoted CSV field is reported and that file's parsed records are discarded to avoid interpreting broken data. Blank optional fields do not cause failures. The daily-color loader warns if the valid map does not contain 366 days.

`actualNow`, `today`, and `selectedDate` have separate responsibilities. The clock ticks every second. Date exploration uses local noon civil dates; calendar-day differences use UTC ordinals of local year/month/day parts solely for arithmetic, never UTC parsing of a visitor's selected date. This avoids DST countdown errors and date shifts. When following today, local midnight updates both date controls and all seasonal content. An explored date stays fixed; “Today” restores live following. During date exploration, the live clock and time-zone text are hidden with their layout space reserved; they reappear when viewing today.

The calendar picker and native keyboard/touch slider are synchronized. The slider follows the selected year's 365 or 366 days. Native date controls may follow the browser/OS language for their internal picker chrome; application labels and formatted dates use the selected site language. Language never changes the visitor's time zone. Irish date names are bundled explicitly so browsers without Irish locale data cannot fall back to English. Time-zone labels use localized names and an accurate UTC offset; untranslated IANA identifiers are not displayed. Unknown zones fall back to a localized local-time-zone label if the browser lacks a translation.

The Seasonal Timeline (`#complete`) derives from the shared calendar engine, includes broad seasons, phases, holidays, and transitions, and preserves full cross-year ranges. The next card considers both starts and ends, so January 7 and post-holiday resets are recognized. About, Privacy Policy, Terms of Service, and Feedback are active footer links. Seasonal Timeline is an active footer link. The footer Feedback link opens the language-specific Google Form directly, configured in `src/config/site.js`.

## Tests

`npm test` runs the automated tests, including the specified seasonal boundaries, every supported day's broad-season coverage, movable holidays, cross-year overlaps, malformed CSV, duplicate identifiers/dates, leap day, color fallbacks, and translation completeness. For time-zone coverage:

```sh
TZ=America/New_York npm test
TZ=Asia/Seoul npm test
TZ=Pacific/Honolulu npm test
```

An optional `scripts/browser-check.mjs` integration script uses a separately installed Playwright package and Chromium. It is not a production dependency. Run it with the preview server running; set `PLAYWRIGHT_MODULE` to your Playwright module path if it is not locally resolvable, and optionally `BROWSER_CHANNEL=chrome` to use installed Chrome. It checks clock ticks, midnight/year rollover, pinned exploration, date controls, responsive widths, themes, all languages, footer routes, and a mocked branding rename. Screenshots are temporary files outside the repository. `scripts/localization-browser-check.mjs` checks the built and served initial HTML, preview image, direct localized routes, preference precedence, selector history, and live metadata; run it against `node scripts/dev.mjs --dist` with the same Playwright settings.

## GitHub and static hosting

The website's public URL after deployment is [The Season Says](https://unpixelated-ideas.github.io/theseasonsays/). The source repository is [unpixelated-ideas/theseasonsays](https://github.com/unpixelated-ideas/theseasonsays). Commit changes to the source CSV files; do not commit `dist/`, dependencies, environment files, or temporary screenshots.

`.github/workflows/pages.yml` tests and builds the application with Node.js 24, then publishes **only `dist/`** using GitHub's official Pages actions on every push to `main`. It can also be run manually from **Actions → Deploy to GitHub Pages → Run workflow**. There are no dependencies to install; npm only runs the existing scripts.

One-time setup on GitHub: open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. Commit and push the changes to `main` using GitHub Desktop, then wait for the deployment workflow to succeed. If the initial run happened before enabling Pages, rerun it from Actions. Leave the custom-domain field empty.

The build generates `dist/index.html` (English), `dist/ko/index.html` (Korean), `dist/ga/index.html` (Irish), and `dist/jje/index.html` (Jeju) from the single `index.html` template. All load the same application and styles in `dist/src/`. Each entry contains localized titles, descriptions, Open Graph and Twitter metadata, a self-referencing canonical, and English/Korean/Irish/Jeju plus x-default alternates before JavaScript runs.

Production canonical URLs are `https://unpixelated-ideas.github.io/theseasonsays/`, `https://unpixelated-ideas.github.io/theseasonsays/ko/`, `https://unpixelated-ideas.github.io/theseasonsays/ga/`, and `https://unpixelated-ideas.github.io/theseasonsays/jje/`. The shared preview image is `https://unpixelated-ideas.github.io/theseasonsays/previewimage.png`.

The pathname controls language and overrides `guide-language` in localStorage, including English at the root. The selector updates history without reloading, preserves hash routes such as `#privacy` and `#complete`, and supports Back/Forward. No `/en/` route is generated.

For another static host, run `npm run build` and publish only `dist/`; generated output should not be committed. Navigation discovers the host's mount point from the shared module URL. Canonical/social URLs intentionally continue to identify the official production site; update site configuration if moving it. Both `npm run dev` and `node scripts/dev.mjs --dist` serve localized entries, shared assets, and the PNG image.

Before public release, review Korean and Irish editorial copy with fluent speakers and review the legal terms for your circumstances and provide a public privacy contact method. The Jeju route uses the existing Korean Google Form. See [Jeju localization and font notes](docs/jeju.md) for coverage and review details.

## Update log

The footer Update Log button opens a keyboard-accessible modal with dated entries in English, Korean, and Irish. Add entries and translations in `src/data/updates.js`. Dates use the same localized civil-date formatting as the guide. Close it with the Close button, Escape, or a click outside the popup.

See `PALETTE_COMPARISON.md` for the historical v1/v2 comparison and background rollback. The active palette now uses v3 in full; all original imports remain unchanged.

## Allowed and Not Allowed

The cards combine all four permissible content categories into one “Allowed” list and all four impermissible categories into one “Not Allowed” list. Duplicate items are shown once. The CSV columns remain unchanged for editorial organization. Empty lists display “None specified yet,” which does not imply that all items are allowed. Both headings and the empty-state text are translated.

### Editorial reset

Automatic draft restrictions have been removed. Allowed and Not Allowed now contain only explicitly entered CSV content. Existing suggestions were cleared. Late Summer’s Not Allowed and Autumn’s Allowed share the ten approved non-Halloween items. Halloween décor is additionally Not Allowed in Late Summer, and is Allowed only in Halloween’s list. Halloween now has 13 explicitly allowed items and 8 Thanksgiving-themed items marked Not Allowed. Thanksgiving allows the eight Thanksgiving-themed items plus the ten Autumn Allowed items and disallows the twenty holiday items; Holiday Season allows those same twenty holiday items. The remaining periods’ permission lists are blank. All three languages are maintained.

### Date-limited Not Allowed lists

Optional `impermissible_end_rule` sets the inclusive final date for a period’s Not Allowed content, using the same syntax as other date rules and resolved within the period’s starting calendar year. A cutoff earlier than the period start rolls into the following year. Blank means the list lasts throughout the period. Autumn uses `09-30`: its Not Allowed list mirrors Halloween’s Allowed list through September 30, then uses Halloween’s Not Allowed list during October. Allowed content is unaffected.

Autumn uses `impermissible_override_start_rule=11-01` and `impermissible_override_source=thanksgiving` to reuse Thanksgiving’s Not Allowed content from November 1 through Autumn’s end at the winter solstice. This override takes precedence over the September cutoff and follows future edits to Thanksgiving’s list. It continues after Thanksgiving, including the overlapping Holiday Season dates, as specified.

Autumn’s October window is configured by `impermissible_interim_start_rule=10-01`, `impermissible_interim_end_rule=10-31`, and `impermissible_interim_source=halloween`. Both dates are inclusive; the list follows edits to Halloween’s Not Allowed content. November’s override still begins November 1.

New Year’s Allowed contains the 18 approved celebration items. Holiday Season lists the same items as Not Allowed through its `12-25` cutoff. These restrictions are removed on December 26 and remain absent in January; the cutoff is anchored to the period’s start year. New Year’s Allowed continues through January 6.

Winter allows snowmen, snowflakes, snow-covered scenery, and winter village décor. Its Not Allowed list contains the eleven approved Valentine-themed items; Valentine’s Day allows those same items. Winter’s Valentine restrictions apply only through January 31, using `impermissible_end_rule=01-31`; its Allowed items remain unchanged.

St. Patrick’s Day allows the fourteen approved items. Winter reuses them as Not Allowed only February 15 through the final day of February: `impermissible_interim_start_rule=02-15`, `impermissible_interim_end_rule=03-01-1`, `impermissible_interim_source=patrick`, and `impermissible_interim_source_prefix=permissible`. Subtracting one day from March 1 automatically includes February 29 in leap years. The optional source prefix defaults to `impermissible` for existing windows.

Chuseok’s Allowed list contains the eleven approved harvest and Korean cultural items. Lunar New Year’s Allowed list contains the eight approved New Year items, including tteokguk. Both lists are translated into Korean and Irish; Chuseok retains its secondary priority.

Spring, Easter, Late Spring, Summer, U.S. Independence Day, and Late Summer now have the requested Allowed lists, translated into Korean and Irish. The period names are `Late Spring` and `U.S. Independence Day`.


### v0.5 phases and date exploration

Autumn, Holiday Season, and Winter retain their broad CSV rows as the activation and content sources. Their `category=phase` rows supply localized names, descriptions, and inclusive date rules via `parent_id`. The calendar engine resolves phases inside the parent period, using maintained local astronomical dates and the existing cross-year date arithmetic. Resolved instances retain the parent ID for content sharing and carry a separate `phaseId` for change detection. Primary cards, expandable overlaps, upcoming changes, and the annual reference all use these resolved phases.

The autumn phases begin at the autumn equinox, October 1, and October 21. Holiday phases divide at December 26. Winter phases divide at February 1, February 15, March 1, and March 18; the February end rule `03-01-1` includes leap day automatically. Existing finer-grained autumn rules (October restrictions, Thanksgiving, Black Friday gray areas, and December's winter-oriented content) remain in effect within Mid to Late Autumn. Phase ranges describe the requested presentation windows; those existing cultural overlays can still change their content within a window. Holiday Season now keeps New Year’s items Not Allowed in November as well as December, until December 26.

`category=guidance` rows use the same date-rule resolver and localized content columns. They are merged into the primary card’s existing Allowed / Not Allowed lists once, without creating extra seasonal cards. Summery white attire means distinctly summery white clothing, allowed inclusively from calculated Memorial Day through Labor Day; it is not a restriction on all white clothing. Clear/light spirits run May 1–September 30 (gin, vodka, blanco tequila, light rum, spritzes, highballs, and bright citrus-forward drinks). Amber/dark spirits run October 1–April 30 (whiskey, bourbon, cognac, aged rum, Manhattans, Old Fashioneds, and richer drinks). Outside each guidance window the same translated item appears under Not Allowed.

The centered slider helper is translated in all three languages. Only January 1 reveals the previous-year control; only December 31 reveals the next-year control. Clicking crosses one civil day, synchronizes the heading, picker, slider, colors, and cards, and returns keyboard focus to the slider. Navigation stops at the maintained 1900–2127 limits rather than inventing missing astronomical/lunar data.

`tests/phases.test.js` covers the phase boundaries, all supported days, translations, cross-year and leap-year behavior, guidance transitions, overlapping names, upcoming phase changes, and the three-item v0.5 update-log entry. `scripts/phases-browser-check.mjs` checks endpoint navigation, range limits, responsive layout, themes, and languages with the same optional Playwright configuration as the other browser checks.


### Legal pages

Privacy Policy and Terms of Service use the existing `#privacy` and `#terms` routes, with translated footer links on every page. English uses `/#privacy` and `/#terms`, Korean `/ko/#privacy` and `/ko/#terms`, and Irish `/ga/#privacy` and `/ga/#terms` (beneath the GitHub Pages `/theseasonsays/` base). These fragments work on direct visits and refresh without server rewrites. The language selector keeps the current fragment, and return links retain the language pathname.

The legal text lives in `src/i18n/legal.js`. Its fixed October 10, 2026 date should change only for substantive revisions. The privacy audit found localStorage entries `guide-appearance` and `guide-language`, browser-local date/time/time-zone and system-theme processing, and same-origin CSV/module/style requests. The URL determines language; the saved language entry does not override it. The Jeju rendering notice uses sessionStorage to remember dismissal in the current tab. The application uses no cookies, analytics, profiling, third-party scripts or fonts, payment collection, or location API. GitHub hosting processes technical request information separately, as disclosed in the policy. No repository license file was found; the terms preserve any applicable licenses and third-party rights without inventing a license.

Owner review: provide a public contact method for privacy questions (none is currently published; the policy says so), confirm the terms fit your circumstances, and have fluent Korean and Irish speakers review the translations. Run `node scripts/legal-browser-check.mjs` with the built preview server and the optional Playwright configuration described above.


### About page

The translated About page uses `#about` at each existing language path, including beneath the GitHub Pages mount point. Its copy lives in `src/i18n/about.js` and its semantic article in `src/components/about.js`. The footer, return link, and brand link retain the current language and query parameters; switching language keeps the About route. The reading card shares the existing theme and responsive styles. Run `node scripts/about-browser-check.mjs` with the preview server and optional Playwright configuration described above to check all three translations, emphasis, direct visits and refresh, query preservation, navigation/history, screen sizes, and themes.


### Seasonal Timeline

The page title carries a localized Beta label, and Current year sits beneath the selected year. The year selector starts at the visitor’s current local year independently of the homepage’s selected date. Arrows, direct year selection, and Current year cover the maintained 1900–2127 range. Extend the annual date data and configured limits together to support more years. A separate Today marker is inserted among entries by start date only in the current year; ongoing experiences retain their overlapping ranges.

`timelineForYear` requests parent periods from `periodsForYear`, also including periods carried over from the previous year. The broad Holiday Season celebration is hidden on the timeline; its Holiday Season and Late Holiday Season stages remain. Homepage calls retain the default phase-only behavior. Phase emojis inherit from their parent, matching the homepage; guidance rows remain in homepage suggestions and are not separate timeline cards. Card tints reuse the daily palette at each period’s start with stable readable text in both themes. Names and descriptions come directly from CSV translations; controls use `messages` and the supported-language registry.

Each card links to `#home?date=YYYY-MM-DD`, preserving the language path and supporting refresh, sharing, and browser history. Full original start dates are retained even for carryover entries beginning before the maintained exploration range. Date changes on the homepage clear this initial deep-link date. Tests in `tests/timeline.test.js` verify all definitions, daily homepage coverage, ordering, year boundaries, leap day, movable rules, translations, and Today placement. `scripts/timeline-browser-check.mjs` checks navigation, themes, and responsive layouts using the optional Playwright setup above.

### Website icons

The root favicon files and `site.webmanifest` provide browser-tab and home-screen icons. The build copies them into `dist/`; localized pages link back to these shared assets. Manifest paths are relative so installation stays within the site’s deployed subdirectory. The manifest name is The Season Says.
