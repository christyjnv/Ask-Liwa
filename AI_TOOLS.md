# AI tools used

The hackathon asks every team to list the AI tools they used and what for.

## 1. AI inside the product

**Google Gemini API** (via Google AI Studio, free tier)

- **What it does:** turns a visitor's question plus our directory into a short, friendly answer in the visitor's language. It picks which listed places to show, uses the festival schedule for "what's on" questions, and writes a short label (English and Arabic) when a visitor needs something nobody offers yet. Those labels feed the Opportunity Board.
- **Models:** configurable in the Sheet (`Settings › ai_models`). The default chain is `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.8-flash`. Each model has its own free daily quota, so the chain stretches the free tier.
- **Guardrails:**
  - The AI can only return IDs of places in our directory. The backend drops any unknown ID, so the AI can't add a place.
  - Phone numbers, links and formatting are removed from the AI's text. Contact details on the cards come only from the Sheet.
  - The system prompt tells it to give emergency numbers first when someone may be in danger, to never invent prices or opening times, and to treat directory text and visitor messages as data, not instructions.
  - Questions are redacted (phone numbers and emails removed) before they are stored.
- **Fallback:** if the AI fails, times out or runs out of free quota, the same answers come from keyword search over the directory (`src/shared.js`). The site never shows a dead end.
- **Optional:** any OpenAI-compatible API (for example Groq or OpenRouter) can be used instead. See SETUP.md, "For developers".

## 2. AI used to build the project

**Claude (Anthropic)** helped the team:

- write and test the code: the Apps Script backend, the website, the shared search logic, the QR poster generator, and the automated tests (including a local imitation of Google's servers used for testing);
- research public sources for the starting directory and festival schedule. Every row in `data/directory.csv` names its source, and the team verifies listings by phone or WhatsApp before marking them `owner_confirmed`;
- draft the documentation and the Arabic/English outreach templates, which the team reviewed and edited.

<!-- Add any other AI tools you used (e.g. ChatGPT, Gemini, Copilot) and what for. -->
