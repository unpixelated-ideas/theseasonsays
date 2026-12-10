# 제주어 localization

`jje` uses Hangul in left-to-right text. English remains the root route. The
URL outranks the saved language preference, as with Korean and Irish. The
header is the sole language selector and there is no onboarding or settings
page. The rendering notice is bilingual, uses the existing color tokens,
and stores one dismissal flag in the current tab’s session storage.

The Jeju catalog covers the guide, controls, status and failure text, timeline,
item pages and link-copy feedback, About, terms, privacy, release log, and entry
metadata. The CSV includes Jeju names, descriptions, and suggestions in the
same order as their English counterparts. Stable item IDs and shared dates stay
ASCII. Catalog matching uses NFC on temporary comparison keys and keeps source
text intact. The app has no free-text forms, import, export, text-length limits,
or filename generation. The external form is the existing Korean form. Native
date controls, browser tooltips and their presentation, voice selection, and
emoji appearance depend on the browser or OS. The shared install manifest
retains its existing English product identity.

## Formatting

The document and alternate metadata use `jje`. Dates use explicit year,
numeric month and day labels with shared weekday names. The item year chart
uses the same month labels. Clock and percentage formatting use Korean numeric
conventions through `ko-KR`. Time zones use the Jeju local-zone label and the
actual UTC offset, including daylight-saving changes. Counts use the same noun
with every amount and countdowns use the locale's own phrasing. The product
does not use linguistic collation or segmentation for results, or Intl relative
time. Node 24's ICU reported no native `jje` support for DateTimeFormat,
NumberFormat, RelativeTimeFormat, PluralRules, Collator, or Segmenter.

## Third-party notice

| Resource | Source and version | License and use |
| --- | --- | --- |
| Nanum Barun Gothic YetHangul Regular | NAVER official [font catalog](https://hangeul.naver.com/fonts/search) and [webfont CSS](https://hangeul.pstatic.net/hangeul_static/css/NanumBarunGothicYetHangul.css). [Exact WOFF2](https://hangeul.pstatic.net/hangeul_static/webfont/NanumBarunGothicYetHangul/NanumBarunGothic-YetHangul.woff2), version 1.0.0.2, build 20140917. Embedded copyright NHN Corporation (2014), designed by FONTRIX Inc. | [NAVER Nanum family notice and SIL OFL 1.1](https://help.naver.com/service/30016/contents/18088?osType=PC), retained with the binary in [OFL-Nanum.txt](../src/fonts/OFL-Nanum.txt). Unmodified regular face, 1,678,500 bytes. SHA-256 `5d961cfe95481d3ef3b7f90f8d33695fe13193cee65d3104581397189046c239`. The file contains GDEF, GSUB and GPOS tables. |

The CSS uses a Hangul Unicode range and a separate face. The font is requested
when matching text is rendered with the Jeju font stack. The other locales'
ordinary text uses the existing system stacks. A future free-text field can opt
into the historical Hangul stack when it contains historical sequences, without
splitting the jamo. The CSS swaps in the face when it arrives and supports
synthetic bold. The production site uses its existing static host cache behavior.
It has no service worker or offline guarantee. No new runtime dependency or
external font request is required. The repository has no project license file.
The font's license applies to the font.

## Research and linguistic review

Research references were consulted for orthography, word choice, and syntax.
The project ships original copy. Dictionary definitions, example sentences,
transcription corpora, and academic tables were excluded because redistribution
terms were not verified for those materials.

- Jeju Special Self-Governing Province and Jeju Studies Research Center,
  [제주어왓](https://www.jeju.go.kr/jejueo/introduction/introduction.htm) and
  [제주어 표기법 and editorial guidelines](https://www.jeju.go.kr/jejueo/introduction/plan.htm).
- Jeju Studies Research Center,
  [Jeju transcription archive](https://www.jeju.go.kr/jedu/map/jeju.htm?act=view&seq=584).
- National Institute of Korean Language,
  [regional language and culture report](https://www.korean.go.kr/common/download.do?c_file_name=b2b85b8b-0c2d-4204-8386-a19d1a9ccc66.pdf&file_path=reportData).
- William O’Grady, Changyong Yang and Sejung Yang,
  [Integrating Analysis and Pedagogy in the Revitalization of Jejueo](https://japanesekoreanlinguisticsconference25.wordpress.com/wp-content/uploads/2016/11/12_wogrady.pdf).

Review the entire locale with a fluent Jeju speaker before public release.
Priorities include polite endings and their consistency in longer prose,
the product title and selector label, date controls and calendar terminology,
the three recommendation categories and their boundaries, imported holiday
names and food terms, and names of drinks such as cider and spirits. A
qualified reviewer should check the legal copy against the English source,
especially intent, hosting and storage disclosures, availability, and the
extent of the liability limitation. Screen-reader voices and pronunciation
need verification on real devices.

The development fixture is at `/scripts/fixtures/jeju-rendering.html` and is
outside the build's copy list. It compares the system stack and the webfont,
shows code points, and reports font loading independently of shaping.

## Verification

- The static build and 82 Node tests passed. The browser localization check
  passed route selection, storage and preference precedence, direct links,
  refresh, history, and metadata for all four locales.
- On macOS Chrome the webfont loaded and each of five historical samples
  measured one syllable block. The development fixture was also inspected
  visually. The Chrome checks covered clipboard round-trips, notice focus and
  dismissal, the localized product routes, and zero font requests in English,
  Korean, and Irish.
- On macOS Safari the fixture reported the face loaded, and visual comparison
  showed joined historical syllables, including the first syllable of
  ᄒᆞᆫ저 옵서예. The production preview also rendered the selected locale and
  both notice lines.
- iPhone 13, iPad Mini and Pixel 7 Chromium profiles passed the light and dark
  theme, blocked-font notice, and 200% root text-size checks. These profiles
  emulate viewport and input characteristics. Native iOS/iPadOS Safari,
  Android Chrome, Windows Chrome and Edge, Firefox, and screen-reader voice
  behavior were untested. The local iOS Simulator was unavailable because the
  installed Xcode license was pending acceptance.
- The browser checks can be repeated with `node scripts/localization-browser-check.mjs`
  and `node scripts/jeju-browser-check.mjs`, the built preview server, and the
  usual optional Playwright variables. Both scripts accept `PREVIEW_ORIGIN`.
