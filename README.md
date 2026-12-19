<p align="center"><img src="assets/logo.png" alt="Ask Liwa logo" width="170"></p>

# Ask Liwa · اسأل ليوا

**Every visitor question is a business waiting to happen.**

Ask Liwa is a free AI guide for visitors to Liwa and Al Dhafra. Ask it anything in Arabic or English, from fresh dates to a late-night karak near the dune, and it points you to a real local place, with one tap to call, WhatsApp or get directions. When it can't answer, the question isn't wasted. It goes onto a public **Opportunity Board** that shows the people of Al Dhafra what visitors want and can't find yet.

Built for the **Tatweer Hackathon Edition 2, Track 2: Community** ("From visitors to opportunity").

> **Status:** live pilot for the Liwa International Festival, **11 December 2026 to 2 January 2027**.
> **Try it:** [https://christyjnv.github.io/Ask-Liwa/](https://christyjnv.github.io/Ask-Liwa/) · **Set it up yourself:** [SETUP.md](SETUP.md)
> ▶️ **2-minute demo video:** PASTE-ASKLIWA-YOUTUBE-LINK
> 📵 **No signal at the dunes?** The [offline QR poster](https://christyjnv.github.io/Ask-Liwa/offline-cards.html) holds emergency numbers and key places inside its QR codes as plain text. A phone's built-in Camera or "Scan QR code" tile shows them with no internet at all.

---

## The story in 30 seconds

It's 9 pm at Tal Moreeb. A family from Dubai has been camping for two days. They're out of firewood, they want fresh Liwa dates to take home, and their kids want breakfast somewhere that isn't the car.

About 20 minutes' drive away, in Mezaira'a, there's a co-op with water and supplies and a hilltop hotel that serves breakfast, and Liwa Dates sells boxes of local dates. They'll never find each other. The family drives home with their money still in their pocket.

Multiply that by **more than 700,000 visitors** (last edition of the festival, 23 days, [TradeArabia](https://tradearabia.com/News/488185)). That's the problem Ask Liwa solves.

## The problem

- Most of the value of festival visits leaves Al Dhafra with the visitors. Many campers stay around Tal Moreeb and never reach Liwa's villages, forts or Madinat Zayed.
- The festival's official app covers the event calendar, announcements and camping/RV bookings ([Khaleej Times](https://www.khaleejtimes.com/travel/uae-attractions/abu-dhabi-liwa-international-festival-2026-start-official-app)). It doesn't point visitors to local businesses across the region.
- Nobody records what visitors look for but can't find. That demand simply disappears, so young people in Al Dhafra have no data on what new businesses visitors would pay for.

## How Ask Liwa works

**For visitors: ask, find, go**
1. Scan a QR poster at a local shop or open the link. No app, no sign-up.
2. Ask in Arabic or English, the way you'd ask a friend. Follow-up questions work ("and in Madinat Zayed?").
3. Get real places from our directory with phone, hours (where known), distance ("📍 Near me") and the source of every listing.
4. One tap to **call**, **WhatsApp** (pre-filled: *"I found you on Ask Liwa"*) or get **directions**.
5. Ask "what's on today?" to get the festival schedule. In an emergency it gives 999 and 998 first.

**For local businesses: be found**
- Free listing, by filling a short form on the site. A volunteer checks it, then it goes live.
- A count of how many visitors were sent their way (calls, WhatsApps, directions), plus a free QR poster that tracks visitors it brings.

**For the community: the Opportunity Board**
Every question Ask Liwa can't answer is labelled ("Camping gear rental", "Tyre puncture repair"), counted and ranked publicly. Each item has an **"I can offer this →"** button. A local person can sign up to meet that need, a volunteer approves it, and Ask Liwa starts sending visitors to them. **Demand → board → new local business → visitors.** That's the loop.

```mermaid
flowchart LR
  V[Visitor's phone<br/>QR poster or link] -->|question, Arabic or English| W[Website<br/>GitHub Pages]
  W --> A[Apps Script backend]
  A <--> D[(Google Sheet<br/>Directory + Events)]
  A <-->|directory + question| G[Gemini AI]
  A --> L[(Questions + Clicks<br/>anonymous)]
  L --> B[Opportunity Board<br/>+ impact numbers]
  B -->|I can offer this| S[(Submissions)]
  S -->|volunteer approves| D
```

## Built to be trusted

- **No made-up places.** The AI may only recommend places from the directory, by ID. The backend throws away any ID it doesn't know, and removes phone numbers and links from the AI's text. Contact details come only from the directory.
- **Every listing shows where it came from:** ✅ Confirmed by owner · 🏛️ Official info · 👥 Added by visitors (checked) · From public listings. Each row in the Sheet has a `source` column.
- **Never a dead end.** If the AI is down or out of free quota, the same answers come from keyword search over the directory. If the internet is weak, the site answers from a saved copy of the directory.
- **Moderated community input.** New places, corrections and reviews go to a moderation sheet first. Spam traps, rate limits and protection against spreadsheet formula injection are built in.
- **Privacy first.** No sign-up, no names. Phone numbers and emails typed into questions are redacted before saving. Visitors are counted with a salted, anonymous ID. Location is used only to sort results and is never stored.
- **Local first.** Chains are labelled, and the AI suggests family and local businesses first.

## What we measure (live numbers from the pilot)

The site shows these live in the "Proof, not promises" section, and **🐪 Ask Liwa › Build impact report** exports them.

| Metric | Value (update before submission) |
|---|---|
| Questions asked | — |
| Visitors helped (anonymous) | — |
| Calls, WhatsApps and directions to local places | — |
| Places in the directory / confirmed by their owners | 34 / — |
| Unmet needs on the Opportunity Board | — |
| Found the answer helpful (👍) | — |
| Visitors brought by partner QR posters | — |

## Who benefits

| Who | What they get |
|---|---|
| 🧳 Visitors and campers | Fast, honest answers in Arabic or English about where to eat, shop, refuel, stay and explore, plus emergency numbers |
| 🏪 Local businesses | More customers, for free. Proof of how many visitors were sent to them |
| 🚀 Young people and families in Al Dhafra | Real demand data before they spend a dirham |
| 🏛️ Youth council, municipality, event organisers | A seasonal report of what visitors needed and couldn't find |

## Why it's different

See [EXISTING_SOLUTIONS.md](EXISTING_SOLUTIONS.md) for the full comparison. In short:

| | What exists today | Ask Liwa |
|---|---|---|
| Official festival app | Calendar, announcements, camping bookings | Points visitors to local businesses across Al Dhafra |
| Map apps and search | Listings, often incomplete for small Liwa businesses | Conversational answers from a sourced directory, Arabic first |
| Delivery apps | Vendors on their platform, mainly in Madinat Zayed | Farms, home businesses, heritage, festival info, emergency numbers |
| General AI chatbots | Can invent places and numbers | Can only recommend listed places, and shows the source of each |
| Visitor demand | Disappears | Public Opportunity Board with "I can offer this" |

## Repository structure

```
index.html            The website (GitHub Pages serves the repo root)
assets/               Logo, icons (logo-original.jpg is the untouched file)
poster.html           Printable QR poster with per-shop visitor tracking
og-image.png          Link-preview image
src/
  backend/Code.gs     Google Apps Script backend: paste into your Sheet (SETUP.md)
  backend/appsscript.json  Optional Apps Script manifest
  shared.js           Search and fallback logic shared by website and backend
data/                 Starting directory and events (public sources), see data/README.md
proof/                Anonymised usage data, screenshots, recordings, feedback
partnership/          Remote partnership kit: scripts, letter templates, tracker
tests/                Backend tests, browser tests, local mock of Google's servers
tools/build.js        Copies shared.js + data into the website and backend
EXISTING_SOLUTIONS.md · AI_TOOLS.md · SUSTAINABILITY.md · PILOT_PLAN.md · MILESTONE_3.md · SETUP.md
```

## Tech stack

- Mobile-first website in one HTML file: no framework, no build needed to deploy, works on any phone browser, fully bilingual with right-to-left Arabic.
- Google Apps Script + Google Sheets: free, and the team moderates everything from a spreadsheet.
- Google Gemini API (free tier), with a chain of models and keyword-search fallback. Any OpenAI-compatible API can be used instead.
- API keys are stored in Apps Script's private Script Properties, never in this repository.
- Tested with Node's built-in test runner and Playwright (demo, live and failure modes; English and Arabic; desktop and mobile).

## Milestone 3: tested with real people

The working core (ask in Arabic or English → real local places with one tap to call, WhatsApp or get directions → unanswered needs on the Opportunity Board → **List my business**) was tried by real local business people. The sessions are shown in our demo video.

| Tester | Who they are | How they relate to the problem | What happened | Date | Recording |
|---|---|---|---|---|---|
| Baqala owner (name not published) | Owner of a local grocery (baqala) | A local business that visitors need to find | We explained Ask Liwa's aim, then helped him add his business with **List my business** | Dec 2026 | Demo video |
| Manager, Wadi Al Markhaniya restaurant | Restaurant manager | A local business that visitors need to find | Same steps: heard the aim, then added the restaurant with **List my business** | Dec 2026 | Demo video |

What we added since testing: the **offline QR poster** ([offline-cards.html](offline-cards.html)), so visitors with no signal can still read emergency numbers and key places.

## Team

- Christy
- Amal

## AI tools used

AI is part of the product (the chat guide) and was used to help build it. Full details in [AI_TOOLS.md](AI_TOOLS.md), as the hackathon requires.

## License

MIT License, see [LICENSE](LICENSE). This project is open source, as required by the Tatweer Hackathon.

*Ask Liwa: because every question a visitor asks is an opportunity for Al Dhafra.*
