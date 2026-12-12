# Directory data

`directory.csv` and `events.csv` are the **starting data**. Running **🐪 Ask Liwa › 1. Set up sheets** copies them into your Google Sheet once. After that, **edit the Sheet, not these files**. The Sheet is what the live site uses.

## Where the 34 starting places come from

Every row has a `source` column. All of them come from public sources found in December 2026: Visit Abu Dhabi, SEHA, the UAE government portal (u.ae), Khaleej Times, WAM, the Abu Dhabi Media Office, Abu Dhabi Culture, Lonely Planet, Wikipedia, hotel booking sites, Property Finder, the Liwa Dates website and talabat. Five rows came from the team's own Google Maps research.

**Nothing is made up.** Where a detail couldn't be confirmed (a phone number, opening hours), it's left blank and noted in `notes`. One row (`G03`, a grocery whose real name is unknown) is switched off (`active` = FALSE) until someone checks it.

## Verification levels (shown on every card)

| `verification` | Card shows | Meaning |
|---|---|---|
| `owner_confirmed` | ✅ Confirmed by owner | The business confirmed the details by phone, WhatsApp or email. Put the date in `verified_on`. |
| `official` | 🏛️ Official info | From a government or official tourism source (emergency numbers, festival information) |
| `community` | 👥 Added by visitors, checked | Submitted on the site and approved by a moderator |
| `public_listing` | From public listings | From public websites; not yet confirmed by the owner |
| `demo` | Demo | Example data only. Don't use it in the live pilot. |

**Goal for the pilot:** call or WhatsApp every business with a phone number and move it from `public_listing` to `owner_confirmed`. See `partnership/README.md`.

## Adding more places from Google Maps (about an hour for 20 places)

1. In Google Maps, search each of these and open every result:
   - `restaurant Mezaira'a`, `cafe Mezaira'a`, `karak Liwa`
   - `supermarket Liwa`, `grocery Mezaira'a`, `pharmacy Liwa`, `pharmacy Madinat Zayed`
   - `tyre shop Liwa`, `car wash Liwa`, `car repair Mezaira'a`
   - `camping equipment Liwa`, `camping store Madinat Zayed`
   - `dates shop Liwa`, `dates Madinat Zayed`, `honey Liwa`
   - `hotel Madinat Zayed`, `restaurant Madinat Zayed`
2. For each real place that is open and has reviews, add a row in the Sheet's **Directory** tab:
   - `id`: next free code for the category (F07, G04, U03…)
   - `name`, `type`, `area`, a one-line `description` of what they offer
   - `keywords`: words visitors might type, **in English and Arabic** (e.g. `pharmacy, medicine, صيدلية, دواء`)
   - `phone` as shown on Maps
   - `maps`: in Google Maps, **Share › Copy link**, and paste it
   - `verification` = `public_listing`, `source` = `Google Maps (checked YYYY-MM-DD)`
   - `chain` = TRUE for international or national chains
3. Then call them (Route 1 in the partnership kit) and upgrade to `owner_confirmed`.

The Opportunity Board shows what visitors ask for most. If people keep asking for something you could list (a pharmacy, a tyre shop), add it first.

## Leads to check (seen in public sources, not added yet)

- **Saddle Oasis** and **The Grove Liwa Pop-Up**: listed by Expedia as restaurants near Liwa Hotel, with no details
- **Liwa Nights**: desert glamping camp near Moreeb in older travel articles (CNN, Bayut). Check it's still operating.
- **Al Dhafra Heritage Market** at the Al Dhafra Festival in Madinat Zayed: stalls during the festival
- Home businesses in Al Dhafra on Instagram (food, dates, oud, crafts). Invite them to add themselves.

## Events

`events.csv` holds the Liwa International Festival schedule as published by Khaleej Times on 18 October 2026 (dates only), plus the Al Dhafra Festival stages from WAM. Schedules change, so check the official festival app and update the **Events** tab (`start` and `end` as YYYY-MM-DD).
