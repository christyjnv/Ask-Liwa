# Setting up Ask Liwa, step by step

Time needed: about 30 minutes. No coding needed. You only paste things and click.

You will set up three things:

1. **A Google Sheet**: the database (places, events, questions, submissions).
2. **A Google Apps Script backend**: the "brain" that talks to the AI. It lives inside the Sheet.
3. **The website**: `index.html`, hosted free on GitHub Pages.

> **Use a personal Gmail account** (not a school or work account). School and work accounts often hide the "Anyone" option in step 7. Without it, the website can't reach the backend.

---

## Part A: The Google Sheet and backend (15 minutes)

### 1. Create the Sheet
Open <https://sheets.new> and rename it **Ask Liwa Data** (click "Untitled spreadsheet" at the top left).

### 2. Paste the backend code
1. In the Sheet: **Extensions › Apps Script**. A new tab opens with a file called `Code.gs`.
2. Delete everything in that file.
3. Open [`src/backend/Code.gs`](src/backend/Code.gs) from this repo. On GitHub, click **Raw**, then select all and copy. Paste it into the Apps Script editor.
4. Click the 💾 **Save** icon. If asked for a project name, type **Ask Liwa**.

> Copy the whole file. It's long, and the end of it matters. If you see an error with a line number after saving, part of the file is missing: paste it again.

### 3. Run setup from the Sheet's new menu
1. Go back to the **Sheet tab** and **reload the page**.
2. After a few seconds a menu called **🐪 Ask Liwa** appears to the right of *Help*.
3. Click **🐪 Ask Liwa › 1. Set up sheets**.
4. Google asks for permission. This is normal for your own scripts:
   - **Continue** › choose your account.
   - You'll see *"Google hasn't verified this app"*. Click **Advanced › Go to Ask Liwa (unsafe)** › **Allow**.
   - It's "unverified" only because you wrote it yourself. It only touches this Sheet.
5. Click **🐪 Ask Liwa › 1. Set up sheets** again. You should see **"Setup complete ✅"**.

You now have these tabs: **Directory** (34 real places with sources), **Events** (festival schedule), **Questions**, **Clicks**, **Submissions**, **Reviews**, **Tester feedback** (answers from the website's "💬 Tester feedback" form) and **Settings**.

### 4. Get a free Gemini API key
1. Open <https://aistudio.google.com/apikey> and sign in with the same Gmail.
2. Click **Create API key**, then copy it.
3. In the Sheet: **🐪 Ask Liwa › 2. Set Gemini API key**, paste it, and click **OK**.

The key is stored privately in the script's settings. It is never in the Sheet or on GitHub.

> **No key? Everything still works.** Without a key, answers come from keyword search over the directory. With a key, the AI writes friendly answers, understands follow-up questions and labels unmet needs.

### 5. Check everything
**🐪 Ask Liwa › 3. Check everything.** Every line should be ✅. At this stage, ⚠️ "Not deployed yet" is expected.

If an AI model says *HTTP 404*, Google renamed or retired that model. Open the **Settings** tab and edit `ai_models`; the current names are listed at <https://ai.google.dev/gemini-api/docs/models>. If it says *HTTP 429*, today's free quota is used up. It resets daily, and keyword search covers the gap.

### 6. Deploy the backend as a web app
In the **Apps Script tab**:
1. Click **Deploy** (blue, top right) › **New deployment**.
2. Click the ⚙️ gear next to "Select type" › **Web app**.
3. Description: `v1`
4. **Execute as: Me**
5. **Who has access: Anyone** ← this exact option, not "Anyone with Google account"
6. Click **Deploy** (approve permissions again if asked).
7. Copy the **Web app URL**. It looks like `https://script.google.com/macros/s/AKfy…/exec`.

### 7. Test the URL
Paste the URL into a new browser tab. You should see something like:

```json
{"ok":true,"name":"Ask Liwa API","version":"1.0.0","places":34,"ai":true,...}
```

If you see a **Google sign-in page** instead, "Who has access" isn't set to **Anyone**. Go to **Deploy › Manage deployments › ✏️**, change it, and deploy again.

---

## Part B: The website on GitHub Pages (10 minutes)

### 8. Put the files on GitHub
Upload every file and folder in this repo to a **public** GitHub repository, keeping the folders as they are.

### 9. Connect the website to your backend
1. On GitHub, open `index.html` and click ✏️ **Edit**.
2. Search (Ctrl+F) for `var API_URL = "";`
3. Paste your URL between the quotes:

   ```js
   var API_URL = "https://script.google.com/macros/s/AKfy…/exec";
   ```

4. Optional: on the next line, `var WHATSAPP_NUMBER = "";` can hold your team's WhatsApp, digits only, like `"971501234567"`. Leave it empty to hide that button. The same number receives tester feedback when the backend is not connected.
5. **Commit changes**.

### 10. Turn on GitHub Pages
Repo **Settings › Pages**. Under "Build and deployment" choose **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)**, then **Save**.

After 1–2 minutes your site is live at `https://YOUR-USERNAME.github.io/YOUR-REPO/`.

### 11. Test the live site
- The chat badge should say **Live** (green). **Demo** means `API_URL` is empty. **Offline** means the site can't reach your backend.
- Ask "where can I buy fresh dates?", then "وين أقرب محطة بنزين؟". Then check the **Questions** tab in your Sheet: both questions appear there.
- Add **`?debug=1`** to the address (`…github.io/YOUR-REPO/?debug=1`) to see a status box with the exact problem if something's wrong.

### 12. Optional polish
- **WhatsApp link previews with a picture:** in `index.html`, find the commented `og:image` line near the top. Put your real address in it and remove the `<!--` and `-->` around it.
- **Your own domain:** GitHub Pages › Custom domain.

---

## Part C: Running the pilot every day

| Task | How |
|---|---|
| **Moderate submissions** | **Submissions** tab › change `status` to **approved** or **rejected**. Approved rows publish automatically and the status turns to **published**. If a row stays "approved", use **🐪 Ask Liwa › Publish approved submissions**. |
| **Edit a place** | Edit the **Directory** tab directly. The website updates within 5 minutes, or straight away with **🐪 Ask Liwa › Refresh website data now**. |
| **Hide a place** | Untick `active`. |
| **Mark a place as confirmed** | After the owner confirms by phone, WhatsApp or email, set `verification` = `owner_confirmed` and `verified_on` = the date (YYYY-MM-DD). The site then shows ✅ Confirmed by owner. |
| **Hide a silly Opportunity Board label** | **Settings** tab › `board_hidden_needs` › add the label (comma-separated). |
| **Impact numbers for judges** | **🐪 Ask Liwa › Build impact report** › *Report* tab › File › Download › PDF › put it in `/proof`. |
| **Make a QR poster for a shop** | Open `https://YOUR-USERNAME.github.io/YOUR-REPO/poster.html`, fill in the place ID and name, then **Print or save as PDF**. Each poster tracks how many visitors it brought (Report › "Where visitors came from"). |
| **Try the AI from the Sheet** | **🐪 Ask Liwa › Ask a test question** |

Directory columns:

- `verification`: `owner_confirmed`, `public_listing`, `official`, `community` or `demo`.
- `chain` = TRUE for international or national chains. The AI suggests local places first.
- `maps`: leave empty for an automatic Google Maps search, paste an exact share link, or put `-` for no Directions button.

---

## Part D: Changing the backend code later ⚠️

After you edit `Code.gs` you must publish a **new version**, or the website keeps using the old code:

**Deploy › Manage deployments › ✏️ (pencil) › Version: New version › Deploy.**

The URL stays the same. Don't use "New deployment" for updates: that creates a **new URL**, and you would have to paste it into `index.html` again.

---

## Troubleshooting

| What you see | Why | Fix |
|---|---|---|
| Badge says **Demo** | `API_URL` is empty | Step 9. Hard-refresh the page (Ctrl+Shift+R). |
| Badge says **Offline**; `?debug=1` says *"web page instead of data"* | Deployment access isn't "Anyone", or you used a `/dev` URL | Step 6: Who has access = **Anyone**. Use the **/exec** URL. |
| `?debug=1` says *Network error* | Typo in `API_URL`, or a browser extension blocks it | Copy the URL again from Deploy › Manage deployments. Try a private window. |
| Answers work but never sound like the AI | No key, or every model failed | **🐪 Ask Liwa › 3. Check everything** says which model failed and why. |
| My code change doesn't show | Old version still deployed | Part D. |
| My Sheet change doesn't show | 5-minute cache | **🐪 Ask Liwa › Refresh website data now** |
| No **🐪 Ask Liwa** menu | Script not saved, or you opened Apps Script from somewhere other than the Sheet | Save the script, reload the Sheet. The script must be created from **Extensions › Apps Script** inside this Sheet. |
| "Who has access" has no **Anyone** option | School or work Google account | Use a personal Gmail for the Sheet and script. |
| *Exception: Missing sheet* | Setup didn't run | **🐪 Ask Liwa › 1. Set up sheets** |
| Status stays "approved" | Auto-publish is best effort | **🐪 Ask Liwa › Publish approved submissions** |

---

## For developers

```bash
npm install                 # only needed for the browser tests (Playwright)
npm test                    # 25 backend tests: AI fallbacks, moderation, spam, formula injection...
npx playwright install chromium && npm run test:browser   # 25 browser checks, EN/AR, mobile, offline
npm run local               # runs the real Code.gs locally + the website: http://127.0.0.1:8788/
npm run build               # after editing data/*.csv or src/shared.js
```

- `src/shared.js` holds the search, Arabic normalisation, phone formatting and fallback replies. `tools/build.js` copies it into both `index.html` and `src/backend/Code.gs`, so the website and the backend always behave the same.
- `data/directory.csv` and `data/events.csv` are only the **starting data**. After step 3, the Google Sheet is the source of truth.
- Optional other AI provider (Groq, OpenRouter, OpenAI): in Apps Script **Project Settings › Script Properties**, add `AI_PROVIDER` = `openai`, `OPENAI_API_KEY` and `OPENAI_BASE_URL` (e.g. `https://api.groq.com/openai/v1`). Then put that provider's model names in **Settings › ai_models**.
