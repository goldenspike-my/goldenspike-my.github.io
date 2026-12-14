# UI and navigation redesign, December 2026

Branch `claude/ui-nav-redesign-e92526`. Nothing here is pushed or merged. Screenshots of every page in both
languages at 375px and 1440px are in `before/` and `after/` (same file names, so they compare one to one).

## Framework

I followed the six-section information architecture prompt from AI UX Playground
(<https://aiuxplayground.com/prompts/information-architecture>): content audit, navigation structure, content
organisation, user mental models, IA diagram, labelling. It was the only one of the prompts found that starts
from what the site already holds, which suits a redesign of a live site better than the app-from-scratch prompts.

Two rules were added from other sources:

- Decide the navigation pattern before touching any page (rocket.new's navigation prompts make the same point,
  and warn that more than five items in one bar is too many).
- Prefer visible navigation to a hidden menu. Nielsen Norman Group's hamburger-menu study
  (<https://www.nngroup.com/articles/hamburger-menus/>) found hidden navigation is discovered less and used
  later, says not to hide navigation on desktop, and on mobile allows hiding some links only when paired with
  visible ones.

Assumptions are listed at the end, as the prompts ask.

## Who the site is for

Malaysian Chinese viewers of the YouTube channel, mostly on phones, mostly arriving from a link in a YouTube
description or an Instagram or Facebook post. They land on an inner page far more often than on the home page,
so every page has to show where else they can go.

## Audit: what was wrong

Navigation

- Six flat items (seven once specimens exist), with "Home" taking a slot and no grouping.
- "About" was not in the menu at all: only the footer and a card at the bottom of the home page led to it.
- The Malaysia earthquakes page could only be reached through a tab on the monitor page.
- On phones everything sat behind the menu button. The menu did not close on Escape or on a tap outside, and
  did not move keyboard focus.
- The current page was marked by colour alone.
- The footer linked to Blog and About only.

Pages

- Every list page had a different header: Videos and Blog used the section heading, Quiz had its own dark
  banner with a hardcoded English "Quiz" label on the Chinese page, the map pages had a third layout.
- Section tabs (live quakes / Malaysia) and filter buttons used the same pill, so navigation and filtering
  looked identical.
- Home on a phone: the first thing to find out what the channel is, the About card, was at the very bottom.
  Quizzes and the Malaysia page did not appear on the home page at all.
- Golden spikes on a phone: five full-width stat boxes pushed the map more than a screen down.
- About on a phone: photo, four buttons and the Credly badge came before the first sentence about the author.
- Post on a phone: the summary under the title was set large enough to push the video off the first screen.
- The "60 Seconds" section on the Videos page had no theme class, so its heading rule lost its border.

Chinese and English

- English blog subtitle read "Video's topic deep explanation, life in Kyoto, travel".
- The label on the home page photo said "More about me" in English while linking to a blog post.
- Video cards showed the series in both languages on both sites ("地貌 · LANDFORMS").
- The monitor label started with a decorative "●" typed into the text.

Accessibility

- The gold focus ring on the light paper background had a contrast of 1.6:1.
- Borders of ghost buttons and filter pills were below 3:1.
- No skip link.

Visual system

- Font sizes, radii (4, 6, 8, 10, 12, 14, 16, 18px) and several colours were written as loose numbers in each
  file, with the same gold and ink repeated as hex codes.

## New sitemap

Every URL is unchanged. `/en/...` mirrors each one.

```
Home /
├─ Watch and read
│  ├─ Videos        /videos            (60 Seconds section at #shorts)
│  ├─ Blog          /blog              → post /blog/<slug> → its quiz
│  └─ Quiz          /quiz              → quiz /quiz/<slug>
├─ Maps and earthquakes
│  ├─ Spike Map             /golden-spikes
│  ├─ Live earthquakes      /monitor
│  ├─ Malaysia earthquakes  /malaysia-quakes
│  └─ Specimens             /gallery   (listed once there are specimens)
└─ The channel
   └─ About         /about             (+ YouTube, Instagram, LinkedIn, Email, RSS in the footer)
```

## Navigation

Primary

- Desktop (1024px and up): Videos, Blog, Quiz, Spike Map, Earthquakes, About, all visible. "Earthquakes" opens
  a small list with the two quake pages. The logo is the home link.
- Phone: a row under the header shows Videos, Blog, Quiz, Malaysia earthquakes, Live earthquakes, Spike Map,
  About without opening anything; it scrolls sideways and scrolls away with the page. The menu button stays in
  the sticky header and opens the full list in the three groups above, with Home and a Subscribe button.
- Language switch stays outside the menu on every width.

Secondary

- Tabs on the two earthquake pages (underlined tabs, no longer pills).
- Breadcrumbs on posts and quizzes.
- A full sitemap in the footer, built from the same list as the menu (`src/components/nav-links.ts`).
- Four question tiles under the home page hero, one for each common reason to visit.
- A jump link to "60 Seconds" on the Videos page.

## Core flows

1. From a YouTube description to the post and its quiz: the link opens the post; the video sits directly under
   the title on a phone; the quiz card is at the end of the post; the quiz page has a breadcrumb back to all
   quizzes. The row under the header offers Videos, Blog and Quiz from any of these pages.
2. Checking a recent Malaysian earthquake: "Malaysia earthquakes" is in the row under the header on a phone and
   under "Earthquakes" on desktop, on the home page as a tile and as a second button in the live band, and in
   the footer. On the page, "Last 30 days" switches the map. One tap from anywhere, where it used to take three.
3. First visit, finding out what the channel is: the hero sentence, then the first tile "What is this channel
   about?" which opens About. About is also in the main navigation now, and on a phone it opens with the
   introduction, not the buttons.

## What changed in the code

- `src/components/nav-links.ts` (new): one list of pages and groups for the header, phone menu and footer.
- `src/components/Nav.astro`: rewritten. Visible desktop menu with one dropdown, phone row, grouped phone menu;
  closes on Escape, outside tap and when focus leaves; current page comes from the URL and is underlined.
- `src/components/Footer.astro`: rewritten with the sitemap, tagline, latest episode and Subscribe.
- `src/styles/global.css`: tokens for type, spacing, radius and the repeated colours; shared page header
  (`.page-head`, `.page-body`), tabs (`.subnav`), breadcrumbs, chips row; focus ring that changes with the
  background; skip link; darker control borders.
- `src/layouts/Base.astro`: skip link and `id="main"` on `<main>` (markup only).
- `src/views/Home.astro`: question tiles, second button to the Malaysia page, shorter hero on phones (markup
  and CSS only).
- Videos, Blog, Quiz list, Specimens: the shared page header; filters moved into the page body.
- Monitor, Malaysia quakes: tabs. Golden spikes: two-column stats on phones. About: reading order on phones.
  Post: smaller summary on phones. Quiz: breadcrumb. All markup and CSS only; no script or frontmatter changed.
- `src/components/VideoCard.astro`: series name in the page's language; cards that open a post say so.
- `src/data/ui.json` and `.pages.yml`: 20 new strings in both languages, each with a CMS field; English blog
  subtitle rewritten; "●" removed from the monitor label (the dot is drawn in CSS now).

## Checks

- `npm run build`: passes, 70 pages.
- No horizontal overflow at 375px on any page in either language, before or after.
- Phone menu: opens, Escape closes and returns focus to the button, a tap outside closes. Desktop dropdown:
  opens on click and on the down arrow, Escape closes and returns focus.
- Contrast: body text 13.6:1 and muted text 6.6:1 on paper; muted text 8.8:1 or more on the dark backgrounds;
  deep gold links 4.8:1 on paper; focus ring 4.8:1 on paper (was 1.6:1) and 10:1 on dark; control borders
  3.4:1 or more.

## Assumptions and things left alone

- Most visitors are on phones and arrive on inner pages. No analytics were checked.
- The row under the header is not sticky, to keep the reading area tall; the menu button is.
- Blog and quiz content, `src/lib`, workflows, scripts and every `<script>` block and frontmatter in the views
  were not touched, to keep the merge with the bug-fix work simple. `PostCard.astro` and `QuakeList.astro` were
  left as they are for the same reason.
- Existing per-page styles still contain their own font sizes and hex colours. The tokens are in place and the
  rewritten files use them; converting the rest is mechanical and is better done after the bug-fix merge.

## Follow-ups worth doing

- After a quiz, offer the way back to its post and video. It needs a lookup in the quiz page's frontmatter,
  which is being edited in the bug-fix work.
- `PostCard.astro` still uses its own radius and sizes.
- The Credly badge script and Google Fonts are third-party requests that were already there; nothing new was
  added.
