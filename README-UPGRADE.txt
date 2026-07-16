C.T. NGQOBE CHORAL FOUNDATION — PREMIUM UPGRADE
=================================================
Powered by SakhySisa IT Solutions

WHAT'S NEW
----------
1. REAL-TIME EVENTS (events.html)
   - New "Upcoming Events" section: date cards, category tags,
     WhatsApp RSVP button, Add to Calendar (.ics) download.
   - Live/demo dual mode via js/site-config.js (your standard pattern).

2. EVENTS ADMIN (events-admin.html)
   - PIN-protected panel to publish, edit and delete events.
   - Default PIN: 2026 — CHANGE IT in js/site-config.js.
   - Public page updates instantly (real-time in live mode).

3. SUPPORT & FUNDING PAGE (funding.html)
   - Funder-facing page aligned to NLC, DSAC, ECPACC, DSD and
     corporate CSI/SED mandates. Governance block, EFT details
     (placeholders), WhatsApp/email funding enquiry CTAs.
   - Linked from the main nav ("Support") and footer on every page.

4. "Powered by SakhySisa IT Solutions" credit in every footer.

GOING LIVE (REAL-TIME ACROSS ALL VISITORS)
------------------------------------------
Right now DEMO_MODE = true (localStorage, per-device). To go live:
1. console.firebase.google.com → create project → add Web App.
2. Enable Cloud Firestore (production mode).
3. Paste the web config into js/site-config.js and set DEMO_MODE: false.
4. Firestore rules (simple public-read; tighten later with Auth):
     match /events/{id} {
       allow read: if true;
       allow write: if true;   // TODO: replace with Firebase Auth check
     }
5. Upload everything to cPanel. Done — events sync in real time.

BEFORE APPROACHING FUNDERS (IMPORTANT)
--------------------------------------
NLC / DSAC / ECPACC / DSD all require:
- Registered NPO (free registration via DSD, npo.gov.za)
- A constitution + committee (min. 3 office bearers)
- Bank account in the Foundation's name
- SARS PBO + Section 18A (optional, enables tax-deductible receipts)
Fill in the [placeholders] on funding.html as each item is completed.
