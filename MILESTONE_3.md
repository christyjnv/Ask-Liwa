# Milestone 3 · 15 December · working core + 2 real testers

Milestone 3 is **pass or fail**. The submission opens on the dashboard by 13 December and closes on **15 December at 23:59 UAE time**. Submit on the evening of the 15th at the latest; don't wait for the last minute.

The brief asks for three things:

1. **A working core**: the main thing Ask Liwa does, working.
2. **At least 2 real people** who tried it themselves, in person or remotely.
3. **A short recording** of the core being used, plus **written feedback from each tester** saying who they are and how they relate to the problem.

---

## 1. Ask Liwa's working core

> A visitor asks in **Arabic or English** and gets **real local places** with one tap to **call, WhatsApp or get directions**. Questions it can't answer go onto the **Opportunity Board**.

- **On GitHub Pages it works straight away** in demo mode, with keyword search over the 34 places.
- **For Milestone 3, connect the backend** ([SETUP.md](SETUP.md) Part A, about 30 minutes). Then every tester's questions, taps and feedback are counted in the Sheet, and that is your proof. The AI answers also need the free Gemini key (SETUP.md step 4).

**Check that the core works before any tester sees it:**
- [ ] The site opens at `https://YOUR-USERNAME.github.io/ask-liwa/`, and the badge in the chat says **Live**, not Demo.
- [ ] "Where can I buy fresh dates?" and «وين أحصل تمر؟» both give real places with Call / WhatsApp / Directions.
- [ ] A question it can't answer shows the honest "not yet" reply, and the **Questions** tab marks it as unmet.
- [ ] `#feedback` at the end of the address opens the feedback form, and a test answer appears in the **Tester feedback** tab. Delete that test row afterwards.
- [ ] **🐪 Ask Liwa › Build impact report** works.

---

## 2. Day by day

The Liwa International Festival is on now (11 December to 2 January), so this weekend is the best time to find visitors.

| Day | Do this |
|---|---|
| **Sat 12 Dec** | Upload the repository, switch on GitHub Pages and connect the backend. Tick the checklist above. **Message 3 or 4 possible testers today**, so that at least 2 really happen. |
| **Sun 13 Dec** | First test session, in person or remote. |
| **Mon 14 Dec** | Second and third sessions. Fix wrong listings and confusing words the testers found. |
| **Tue 15 Dec** | Fill in the Milestone 3 table in the README, put the feedback and recordings in `proof/`, and submit before the evening. |

---

## 3. Who counts as a tester

Each tester must **use Ask Liwa with their own hands**, not just watch you. Good testers, and how they relate to the problem:

- **Someone going to Liwa or the festival soon, or who went recently**: the visitor who needs local places.
- **A camper or off-roader** who has camped at Moreeb or in the Liwa desert.
- **A local business owner in Al Dhafra**, such as a farm, café, shop or home business. This person can also try **List my business** or **I can offer this**. If they're happy to, their written "yes" also counts as partnership evidence (see `partnership/`).
- **Someone who lives in Al Dhafra** and knows what visitors ask for.

Team members don't count. Neither does someone who only watched a video.

**Message to send (English)**
> Hi [name]! Going to Liwa or the festival soon, or been there before? Our student team built **Ask Liwa**, a free guide: you ask in Arabic or English and it shows real local places to call or drive to. Could you try it for 10 minutes and tell us honestly what you think? [link]

**Message to send (Arabic)**
> هلا [الاسم]! رايح ليوا أو المهرجان قريب، أو زرتها قبل؟ فريقنا الطلابي سوّى «اسأل ليوا»، دليل مجاني تسأله بالعربي أو الإنجليزي ويطلع لك أماكن محلية حقيقية تتصل فيها أو تروح لها. تقدر تجربه ١٠ دقايق وتقول لنا رأيك بصراحة؟ [الرابط]

**Ask for consent before you start** (read it out):
> This is a student project for the Tatweer Hackathon. We'd like you to try it and tell us honestly what you think. With your permission we'll record the phone screen, not your face, and use your first name and your comments in our project. You can stop at any time.

> هذا مشروع طلابي لهاكاثون تطوير. نبغاك تجربه وتقول لنا رأيك بصراحة. بإذنك بنسجّل شاشة التلفون (مو وجهك)، وبنستخدم اسمك الأول وكلامك في مشروعنا. تقدر توقف أي وقت.

---

## 4. The 10-minute test session

Hand over the phone and stay quiet. **Only help if they are stuck for more than 30 seconds**, and write down where they got stuck: that is useful feedback.

1. Open the link. **Ask 3 real questions** the tester would really have on a Liwa trip, **at least one in Arabic**. Examples: fresh dates, breakfast near Moreeb, fuel, a pharmacy, what's on at the festival tonight.
2. On one answer, tap **Call**, **WhatsApp** or **Directions**. Just opening it is enough; they don't have to call.
3. Ask for something Ask Liwa probably doesn't have yet, such as "camping gear rental", and see the honest answer.
4. Scroll to the **Opportunity Board**: unmet needs, ranked.
5. A business owner can also try **📲 List my business** or **I can offer this →**.
6. **Feedback:** tap **💬 Tried Ask Liwa?** in the "Help Ask Liwa" section, or **💬 Tester feedback** in the footer. The tester fills it in on their own. The form has its own عربي/English button.

**Remote tester?** Send them the link and these steps. Ask them to screen-record themselves (see below), fill in the feedback form, and send you the video on WhatsApp.

---

## 5. The recording (60 to 120 seconds)

How to record the phone screen:
- **iPhone:** Control Centre → ⏺ Screen Recording. Long-press it to switch the microphone on.
- **Android:** swipe down twice → **Screen recorder**.

Shot list:
1. **3 seconds:** "Ask Liwa, tested by [first name], [who they are]."
2. A question in English → real places with Call / WhatsApp / Directions.
3. A question in Arabic → an Arabic answer.
4. A tap on **Directions** or **WhatsApp**.
5. The **Opportunity Board**.
6. The tester filling in the feedback form.
7. **2 seconds:** "Ask Liwa: every visitor question is a business waiting to happen."

Then:
- **Privacy:** no faces, and blur phone numbers unless the person agreed in writing.
- **Uploading:** YouTube (Unlisted) or Google Drive (Anyone with the link can view). Put the link in the README table and in the submission. Small clips can go in `proof/recordings/`.

---

## 6. Written feedback

- **On the website:** `https://YOUR-USERNAME.github.io/ask-liwa/#feedback`, or the 💬 buttons. The form asks for name, who they are, how they're connected to visiting Liwa, what they tried, ease (1 to 5), whether they'd use it, what worked and what to change, plus a tick box for consent to share. Each answer lands in the Google Sheet tab **Tester feedback** with the date and time, and the poster code if they came from a QR poster.
- **No backend yet?** The form turns the answers into a ready WhatsApp message. Put your number in `WHATSAPP_NUMBER` near the top of `index.html` so it goes straight to you.
- **Paper or a WhatsApp message is fine too.** What matters is name, who they are, how they relate to the problem, what they tried, what worked, what to change, and the date.
- **Export for the judges:** Tester feedback tab → File → Download → CSV → save as `proof/feedback/2026-12-14_tester-feedback.csv`. Delete the `contact` column, and remove anyone who didn't tick "OK to share". Add a screenshot of the tab too.
- **Also useful:** **Build impact report** after the sessions, saved as `proof/usage/report-2026-12-14.pdf`. Say in the README how many of those questions came from the team's own testing.

---

## 7. What to submit: checklist

- [ ] Working site link (GitHub Pages)
- [ ] Recording link or links
- [ ] Written feedback from **2 or more** testers in `proof/feedback/`
- [ ] The README's **Milestone 3** table filled in: who they are, how they relate to the problem, what they tried, date and recording
- [ ] One honest line on what testers found hard and what you changed

**Be honest.** Never invent testers or feedback, and don't make a team member look like an outside tester. Two real testers with honest problems are worth more than ten perfect quotes.
