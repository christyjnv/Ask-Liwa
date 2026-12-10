# Sustainability: can Ask Liwa keep running after the hackathon?

Yes. It was designed to cost close to nothing, to be run by non-programmers from a spreadsheet, and to keep working even when the AI is unavailable.

## 1. Running costs

| Part | Service | Cost |
|---|---|---|
| Website | GitHub Pages | Free |
| Backend and database | Google Apps Script + Google Sheets | Free (personal Google account quotas, e.g. 20,000 outgoing calls per day) |
| AI | Gemini API free tier | Free. Daily limits vary by model; in Oct–Nov 2026 Flash-Lite models allowed about 500 requests a day each. The model chain uses several quotas, and keyword search covers anything beyond them. |
| AI at scale (optional) | Gemini paid tier, Flash-Lite | Each question sends about 3,500 tokens. At $0.30 per million input tokens (Oct 2026 price), that is well under one US cent per question, so about US$1–3 per 1,000 questions. |
| Domain (optional) | Any registrar | About AED 40–60 a year |

**Total for a festival season on the free tiers: AED 0.**

## 2. It doesn't depend on one person or one service

- **Moderation happens in a Google Sheet.** A volunteer only changes a dropdown to "approved". No coding needed.
- **The AI is optional.** With `ai_enabled = FALSE`, or without a key, the site still answers from the directory.
- **Open source (MIT)** with a 30-minute setup guide ([SETUP.md](SETUP.md)) and automated tests. Another team, a school club or a government entity can run its own copy.
- **The data is portable.** The Sheet can be shared with, or transferred to, a local partner such as a youth council, together with all the listings and the demand history.

## 3. It grows with every season

The same directory serves several visitor seasons in Al Dhafra:

| Season | When |
|---|---|
| Liwa International Festival (Tal Moreeb) | December – January |
| Al Dhafra Festival (camel mazayna, Madinat Zayed) | Final stages in December and January |
| Winter camping season | Roughly November – March |
| Liwa Date Festival | July |

Each season adds more listings, owner confirmations, reviews and demand data. The Opportunity Board gets more useful every year.

## 4. Ways to fund it later (without hurting trust)

1. **Seasonal visitor-demand report** for organisations that plan for visitors: municipality, youth council, chamber, event organisers. "What did visitors need and not find this season?"
2. **Sponsorship by a local entity** that cares about Al Dhafra's economy, shown as "supported by…" on the site.
3. **Optional featured listings**, always clearly labelled as featured. They never replace the honest ranking or the local-first rule.
4. **Small grants or programmes** for youth-led community projects.

The free listing for local businesses and the public Opportunity Board stay free.

## 5. Risks and how they are handled

| Risk | What's built in |
|---|---|
| AI quota runs out or the model changes | Model chain, cooldown after errors, keyword-search fallback, and model names editable in the Sheet |
| Listings become outdated | "Fix a detail" form, verification dates, and every listing shows its source. Team re-confirms before each season |
| Spam or abuse | Moderation before publishing, honeypot field, rate limits, link and duplicate flags, and the Opportunity Board only shows needs asked by at least 2 visitors |
| Privacy | No sign-up. Questions are redacted, visitor IDs are salted and anonymous, location is never stored |
| The team moves on | Open source, documented, tested, data in a transferable Sheet |

## 6. Next steps after the pilot

- Re-confirm all listings and add owner WhatsApp numbers before the next season.
- Share the Opportunity Board summary with Al Dhafra youth programmes.
- A WhatsApp version (the backend already returns plain-text answers and works over HTTP).
- Reuse the same setup for other UAE regions and events.
