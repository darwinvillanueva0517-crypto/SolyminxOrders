# 🌸 Solyminx Orders - Official Version History & Changelog

Welcome to the official version history and release log for the **Solyminx Floral Business Management Suite**. This document is built for developers and administrators to easily track all milestones, bug fixes, feature additions, and system updates.

---

## 📜 Version History

### 🏷️ Solyminx App v1.4.21 (Happy Anniversary Reveal, True Raider Fi Silhouette & Real Exhaust Audio)
*   **Release Date:** January 1, 2027
*   **Key Changes:**
    *   **Happy Anniversary Heart Reveal:** Added glowing rose-gold `"Happy Anniversary!"` bloom animation triggered immediately as the double-layered Sakura & Gold Heart firework bursts.
    *   **Authentic Suzuki Raider R150 Fi Silhouette:** Rebuilt 2D Raider Fi with long exposed chrome twin-clamp forks, floating Predator LED headlamp with open air gap, deep U-dip underbone frame, upright radiator + exposed vertical DOHC engine, slim Ecstar Blue wing fairings, razor-thin pointed tail, flat seat + grab bar, skinny 17" Y-spoke wheels, and rainbow burnt-titanium Daeng open pipe.
    *   **Real Recorded Exhaust MP3 Audio:** Bundled real Wikimedia Commons CC-BY-3.0 motorcycle rev clips (`public/sfx/rfi-rev.mp3` modest single-cylinder rev + `public/sfx/zx-rev.mp3` loud screaming Kawasaki inline-4 Lextek open pipe rev-limiter) synced to the comedy chase timeline.

### 🏷️ Solyminx App v1.4.20 (New Year 2027 Mobile Show, Mobile Polish & Compact Settings)
*   **Release Date:** January 1, 2027
*   **Key Changes:**
    *   **January 1-Only Mobile New Year Celebration:** Added frosted-glass New Year overlay (`NewYearCelebrationOverlay.js`) with non-repetitive choreographed fireworks (comet trails, radial blooms, whistle/boom/crackle audio) + realistic 2D Suzuki Raider R150 Fi (single-cylinder open pipe) vs Green Kawasaki Ninja ZX-4RR (15,500 RPM inline-4 scream) comedy chase show; auto-plays on open and replays on tapping `Home`, auto-disables after Jan 1.
    *   **iPhone Safe-Area & Mobile Layout Fixes:** Fixed `Order Details` / `Receipt` `×` close button under Dynamic Island (`env(safe-area-inset-top)` + sticky `38×38px`), redesigned mobile Calendar (centered 1-line month nav, 50/50 `TODAY` & `Shopping List`, `3×2` unclipped filter chips, uniform `54px` cells), balanced `Today's Timeline` buttons (`2 + 1`), super-compact `54×54px` Quick Copy Images rows, and removed stray floating `🗂️` icon.
    *   **Compact Settings, Sales Target & Unified Order Form:** Collapsed `Card Message Font`, `Market List Bundle Rules`, `Business Information`, `Printing & Receipt`, and `Insights` into click-to-open rows; moved `Monthly Target` to `Sales & Analytics` with live monthly revenue progress bar; unlocked `Feb 15` on Calendar; and unified all 3 Order Forms (`Copy Blank Form`, `Auto Form`, `Quick Copy Messages` rev `2027-01-01-v15`) via `src/domain/orderFormTemplate.js`.

### 🏷️ Solyminx App v1.4.19 (QR Ph, Auto Form Quick Amount & Streamlined Options)
*   **Release Date:** December 30, 2026
*   **Key Changes:**
    *   **QR Ph Support:** Added `public/qr-ph.jpg` to the `💳 QR Codes` tab in Quick Copy Images (auto-merged into existing `localStorage`) and included `QR Ph (for Credit Card / bank scan)` in all 3 Order Forms (`2026-12-30-v14`).
    *   **GoTyme Account Name:** Updated to `Shaina Cadlaon` across all 3 Order Forms.
    *   **Auto Order Form Builder Polish:** Numeric search input auto-applies as base price when no bouquet is selected, removed `Booking time` / `Right after bouquet is finished` toggles, and removed `⚡ Rush (+15%)` (keeps `⚡ Rush (+10%)`).

### 🏷️ Solyminx App v1.4.18 (Welcome Message Cleanup)
*   **Release Date:** December 30, 2026
*   **Key Changes:**
    *   **Welcome & Catalog Template:** Removed `"walk-ins welcome"` (updated to `pick-up available—message early!`, template rev `2026-12-30-v12`).

### 🏷️ Solyminx App v1.4.17 (Admin View Catalog Preview & Short Welcome Message)
*   **Release Date:** December 30, 2026
*   **Key Changes:**
    *   **View Catalog Preview Button:** Added `👁 View Catalog` button in Catalog Manager that opens the public brochure with `?preview_key=solyminx-admin-preview` so admins can inspect the catalog while customers still see the maintenance screen.
    *   **Compact Welcome & Catalog Message:** Updated Quick Copy template (`2026-12-30-v11`) with store hours and courier info at 381 characters (fits under 500-character auto-reply limits).

### 🏷️ Solyminx App v1.4.16 (Auto Order Form Builder, Payment QRs & Valentine’s Prep)
*   **Release Date:** December 30, 2026
*   **Key Changes:**
    *   **Auto Order Form Builder:** Added `📝 Auto Form` modal on Home with searchable bouquet picker (hidden until typing), `+ Custom Total`, `⚡ Rush (+10% / +15%)`, `✨ Customize (+20%)`, `🛵 Shop books Lalamove (+₱20)`, auto 50% DP & balance math, and fixed scrollable preview box.
    *   **Unified Order Form & Payment Details:** Synced Quick Copy Messages (`2026-12-30-v9`), `Auto Form`, and `Add Order` blank form with **GCash, Maya, MariBank, and GoTyme Bank**, removed address/maps lines, added self-booking courier note, and added `"Please note that changing the scheduled time won’t be accepted."` to **Confirmation Receipt**.
    *   **Quick Copy QR Codes Tab:** Added `💳 QR Codes` tab containing default `GoTyme Bank QR` and `Maya QR` images.
    *   **Calendar, Sizes & Polish:** Marked `2027-02-15` closed by default across Calendar/Home/OrderForm/Reschedule, updated Catalog size chips to `Small / Medium / Large`, removed brand name placeholder (`Ferrero`), and fixed `Take Down` / `Bring Online` confirm button labels.

### 🏷️ Solyminx App v1.4.15 (Short 3-Line Ready Message & Cloud-Synced Quick Copy Messages)
*   **Release Date:** December 29, 2026
*   **Key Changes:**
    *   **Cloud-Synced Quick Copy Messages:** Synced `QuickMessages` to Firestore (`settings/quick_messages`) so template edits persist across PC, iPhone Safari, and iOS PWA, and updated the 4 default templates (`Order Form`, `Pick-up Address`, `Welcome & Catalog`, `Confirmation Receipt`).
    *   **Ultra-Clean 3-Line Ready Message:** Shortened `buildReadyDispatchMessage` to a crisp 3-line format without emojis, greeting the buyer's username or first name.

### 🏷️ Solyminx App v1.4.14 (Available Add-ons, Receipt Balance Box, iOS Scroll Lock & Pending Export)
*   **Release Date:** December 29, 2026
*   **Key Changes:**
    *   **Available Add-ons:** Added `💐 Bouquet` vs `🎁 Available Add-on` management in Catalog Manager (synced to the public catalog's `#addons` section) and 1-tap add-on chips in `OrderForm`.
    *   **Receipt Balance Due Highlight:** Made `BALANCE DUE` the prominent callout box on both on-screen and exported PNG receipts (red when unpaid, green `PAID` when settled).
    *   **iOS Modal Scroll Lock:** Locked background `html`/`body` scroll while `OrderDetailModal` is open + added `overscroll-behavior: contain` across modals so iPhone Safari/PWA never scrolls behind modals.
    *   **Quick Polish:** Removed emojis and prioritized buyer username in `buildReadyDispatchMessage`, restored `+ New Order` FAB on Home, and scoped Admin Feedback ZIP export to **Pending reports only** (`Download pending (N)`).

### 🏷️ Solyminx App v1.4.13 (Order Details Modal Stacking Fix)
*   **Release Date:** December 22, 2026
*   **Key Changes:**
    *   **Modal Z-Index Fix:** Ordered modal layers cleanly (`OrderSummarizeModal: 10015` < `OrderDetailModal: 10040` < `LightboxViewer: 10080`) so tapping any customer chip or `Open ›` inside Flower Shopping Summary displays Order Details right on top.

### 🏷️ Solyminx App v1.4.12 (Calendar Shopping List & Mobile Bundle Controls)
*   **Release Date:** December 22, 2026
*   **Key Changes:**
    *   **Calendar Multi-Date Shopping List:** Moved the Shopping List workflow directly into the **📅 Calendar** tab with multi-date tap selection (`✓` badges + `🛒 See Needed Flowers` bar) and a 1-day `🛒 Shopping List` shortcut inside the Calendar day modal.
    *   **Home Shortcut & Cleaner Mobile Nav:** Added a `🛒 Shopping List` button on **Home** that opens **Calendar** directly in date-selection mode, and removed the redundant `Market List` sidebar item so mobile bottom navigation stays crisp and uncrowded.
    *   **Mobile Bundle Rules Fix:** Added 1-tap `−` / `+` stepper buttons and Backspace-friendly `inputMode="numeric"` draft editing to **Settings → Market List Bundle Rules**.

### 🏷️ Solyminx App v1.4.11 (Multi-Date Summarize, Settings Bundle Rules & Clickable Orders)
*   **Release Date:** December 22, 2026
*   **Key Changes:**
    *   **Multi-Date Calendar "Make a List" Modal (`src/components/OrderSummarizeModal.js`):** Added a `🛒 Make a List` button in **Active Orders** with an interactive mini calendar showing order counts per day, multi-date selection (e.g., Dec 23–25), live flower summary with bouquet breakdown, `⚠️ Needs Manual Check`, `📋 Copy List`, and `🛒 Send to Market List`.
    *   **Market List Bundle Rules in Settings:** Added configurable default bundle/bunch sizes in **Settings → Preferences** (`Fillers & Mums`, `Roses`, `Carnations / Gerberas / Tulips`, `Sunflowers`) persisted in `localStorage`, plus interactive `− / +` bundle steppers on per-bundle rows.
    *   **Clickable Customer Order Inspection:** Added clickable customer chips on every flower and `Needs Manual Check` item in both Summarize and Market List to open full `OrderDetailModal` immediately.

### 🏷️ Solyminx App v1.4.10 (Market List Tab Fix & Mobile Polish)
*   **Release Date:** December 22, 2026
*   **Key Changes:**
    *   **Mounted Market List Route:** Wired `{activeTab === 'inventory' && <InventorySection ... />}` in `src/App.js`, added the `🛒 Market List` sidebar nav item and mobile header title, and hid the floating `+ New Order` FAB on the Market List tab.
    *   **Mobile Layout Polish:** Added `box-sizing: border-box`, bottom safe spacing above the mobile nav bar, and horizontal overflow protection on narrow mobile screens.

### 🏷️ Solyminx App v1.4.9 (Smart Flower Market Shopping List)
*   **Release Date:** December 22, 2026
*   **Key Changes:**
    *   **Live Flower Stem & Filler Tally (`src/domain/shoppingList.js`):** Parses real Catalog `mainFlowers` and `fillers` recipes (matching exact bouquet variants via `catalogImage` or variant number), keeping flower colors separate while sorting them side-by-side by flower family.
    *   **Market Bunch & Bundle Estimates:** Displays exact stems/pcs with market bunch hints for main flowers and configurable `1 bundle per N bouquets` (default `5`) estimates for fillers & mums.
    *   **Upgraded Shopping List Tab + Home Shortcut:** Added Today / Tomorrow / Next 3 Days / This Week / Specific Date / All Pending filters, live breakdown preview, `⚠️ Needs Manual Check` for custom bouquets, `📋 Copy List`, `✨ Add Tally to Checklist`, and a `🛒 Market List` shortcut on Home.

### 🏷️ Solyminx App v1.4.8 (Unlimited Time Slots & Auto Priority Queue)
*   **Release Date:** December 21, 2026
*   **Key Changes:**
    *   **No Slot Cap / No Blockers:** Removed the hard `alert()` blocker in `RescheduleModal` and removed the conflict confirmation interruption in `OrderForm` so unlimited orders can be scheduled into any time slot.
    *   **Escalating Auto Priority Queue:** Added `getNextSlotPriorityRank`, `getOrderPriorityRank`, and `getPriorityBadgeText` in `src/App.js` so overlapping orders automatically receive **`priorityRank: 2` (`🔸 2nd Priority`)**, **`3` (`🔸 3rd Priority`)**, **`4` (`🔸 4th Priority`)**, and so on.
    *   **Sorted & Visible Everywhere:** Updated Home timeline sorting and badges across Home, Orders, Calendar day modal, and Order Details to display the exact priority rank.

### 🏷️ Solyminx App v1.4.7 (Cumulative What's New Since Last Open)
*   **Release Date:** December 21, 2026
*   **Key Changes:**
    *   **Cumulative Release Notes Popup:** Added `src/domain/changelog.js` with structured release history (`v1.3.3`–`v1.4.7`) and semver comparison so the **"New Update Available!"** popup lists **every missed version** since the user's last opened version (e.g. `✨ What's New Since v1.4.0:`) inside a clean scrollable list.

### 🏷️ Solyminx App v1.4.6 (Chronological Returning Order Rank)
*   **Release Date:** December 21, 2026
*   **Key Changes:**
    *   **Exact Order Rank Fix:** Updated `getCustomerOrderBadge` in `src/App.js` to sort each customer's orders chronologically (`deliveryDate` → `preferredTime` → `createdAt` → `id`) so History and Orders show **`✨ 1st Order`**, **`✨ Returning (2nd)`**, **`✨ Returning (3rd)`**, **`✨ Returning (4th)`**, **`✨ Returning (5th)`** instead of repeating the total count on every row.

### 🏷️ Solyminx App v1.4.5 (Card Message Font Picker & Live Preview)
*   **Release Date:** December 21, 2026
*   **Key Changes:**
    *   **Card Message Font Selector:** Added 6 curated Google Fonts (`Playfair Display`, `Cormorant Garamond`, `Lora`, `Dancing Script`, `Great Vibes`, `Sacramento`) inside **Settings → Preferences** (`CARD_FONT_OPTIONS` in `src/domain/cardImage.js`).
    *   **Interactive Live Preview:** Added a live preview card using the real `/card-template.png` floral template with an editable sample message box so you can test each font before printing.
    *   **Persistent & Synced:** Saves your selected font in `localStorage` (`solyminx_card_font`) and applies it automatically to single Card PNGs, Bulk ZIP exports, and Print All sheets.

### 🏷️ Solyminx App v1.4.4 (Feedback Reports Fixes & Mobile Polish)
*   **Release Date:** December 21, 2026
*   **Key Changes:**
    *   **Card Messages Date Sync (Report #4):** Synced the date picker inside `CardMessagesModal` whenever switching between `Today` and `Tomorrow` (or reopening the modal) so it never displays the previous date.
    *   **Mobile Copy Buttons Row (Report #5):** Placed `Copy Receiver` / `Copy Customer` buttons in a clean wrapping `.copy-btn-row` inside `OrderDetailModal` with zero left-margin overflow on narrow phones.
    *   **Google Maps Link Overflow Fix (Report #6):** Added `overflow-wrap: anywhere`, `word-break: break-word`, and flex `min-width: 0` on `.order-area`, `.order-header`, `.classic-value`, and `.classic-value-group`.
    *   **Card Message Orphan/Widow Prevention (Report #7):** Balanced `wrapParagraphLines` in `src/domain/cardImage.js` so a single lonely word is no longer stranded on the last line of a paragraph.
    *   **Returning Customer Order Count (Report #1):** Updated Returning badges in Orders and History to display the customer's ordinal order count (e.g., `✨ Returning (2nd)`).

### 🏷️ Solyminx App v1.4.3 (Quick Copy Images - Card & Sticker)
*   **Release Date:** December 20, 2026
*   **Key Changes:**
    *   **Quick Copy Images Widget:** Added a collapsible widget directly below Quick Copy Messages on Home with separate **Cards** and **Stickers** tabs (pre-loaded with the official floral card template and Solyminx logo sticker).
    *   **1-Tap Actions & Custom Uploads:** Supports tapping thumbnails to preview, 1-tap `Copy` image to clipboard, `Save` PNG, and uploading custom Cards or Stickers stored locally.

### 🏷️ Solyminx App v1.4.1 (UI & Usability Audit Fixes)
*   **Release Date:** December 20, 2026
*   **Key Changes:**
    *   **Dark Mode Contrast Fix:** Synced `dark` and `dark-theme` body classes so Settings, Card Messages, Admin, and Lalamove Quick Copy cards render with proper dark surfaces and crisp contrast.
    *   **FAB & Calendar Overlap Fixes:** Hidden redundant floating `+ New Order` FAB on Orders, Sales, and Settings; made Calendar `💰` unpaid badge non-blocking and repositioned it cleanly on mobile.
    *   **Layout & Copy Polish:** Fixed crushed `App Theme Style` label on desktop Settings, widened `CardMessagesModal` (`680px`) with `nowrap` buttons and styled date picker, fixed sidebar email overflow, mobile timeline pill labels, `Lalamove: Payer Pending` wrapping, 2-column Home stats row, `Catalog` / `Sales` top bar titles, Calendar day modal spacing (`justifyContent` typo fix), stray `📍` pins, and singular/plural order counts.

### 🏷️ Solyminx App v1.4.0 (Lalamove 4-Box Quick Copy)
*   **Release Date:** December 18, 2026
*   **Key Changes:**
    *   **🛵 Lalamove Quick Copy Panel:** Added a dedicated 2×2 tap-to-copy strip inside Order Details for Lalamove orders (`1. Maps Link`, `2. Address`, `3. Receiver`, `4. Phone`, plus `Copy All`), with green `✅` checkmarks tracking each field you've copied while filling out Lalamove's separate boxes.

### 🏷️ Solyminx App v1.3.9 (1-Tap Ready / Balance Dispatch Message)
*   **Release Date:** December 18, 2026
*   **Key Changes:**
    *   **1-Tap Ready / Balance Msg:** Added a `💬 Copy Ready / Balance Msg` button in Order Details that copies a ready-to-send Messenger/TikTok message pre-filled with the customer's name, bouquet items, remaining balance + GCash details (or Fully Paid status), and delivery/pick-up info.

### 🏷️ Solyminx App v1.3.8 (Card Checklist Sections & Mobile Polish)
*   **Release Date:** December 17, 2026
*   **Key Changes:**
    *   **Exact Checkbox Control:** Checking off a card now only triggers when clicking the checkbox itself (tapping customer names or card text no longer toggles completion).
    *   **Separate Done / Printed Area:** Checked cards automatically move out of `To Print / Write` into a separate collapsible `Done / Printed` section below so the next card to print stays at the top.
    *   **Responsive PC & Mobile Layout:** Improved mobile action button grid, date input sizing, and card row wrapping inside `CardMessagesModal`.

### 🏷️ Solyminx App v1.3.7 (Tomorrow & Upcoming Card Printing)
*   **Release Date:** December 17, 2026
*   **Key Changes:**
    *   **Date & Upcoming Scope Switcher:** Added `Today`, `Tomorrow`, `All Upcoming`, and a Date Picker right inside `CardMessagesModal` so upcoming or tomorrow's cards can be viewed, downloaded, or printed from Home or Calendar.
    *   **Direct Print Sheet (`🖨️ Print All`):** Added a 1-click Print All button that renders printable Canva-style floral cards onto a clean 2-column print sheet.

### 🏷️ Solyminx App v1.3.6 (Official Canva Card Template & Playfair Display)
*   **Release Date:** December 17, 2026
*   **Key Changes:**
    *   **Official Canva Floral Card Background:** Replaced the fallback procedural floral border with the official Solyminx Canva floral card template (`public/card-template.png`, `1800 × 1277`).
    *   **Playfair Display Typography:** Loaded `Playfair Display` bold italic in `public/index.html` to match Canva's greeting card aesthetic.

### 🏷️ Solyminx App v1.3.5 (Bulk Card Messages, Printable Card PNGs & Landmark Copy)
*   **Release Date:** December 17, 2026
*   **Key Changes:**
    *   **Bulk Card Messages View:** Added a `💌 Card Messages` modal in Home (`Today's Timeline`) and Calendar (per date) with check-off tracking, `All` / `To Write` filters, `📋 Copy All`, and `🖼️ All Cards ZIP`.
    *   **Printable Floral Card Generator:** Automatically renders card dedication messages onto a Canva-style printable PNG (`1200 × 850`) with bold italic serif typography, bottom floral border + Solyminx logo, and smart letter spacing/tabbing (greeting, indented body, right-aligned sign-off like `-Darwin`).
    *   **Landmark Copy & Magic Paste Fix:** Added a `📋 Copy` button to Landmark links in Order Details, and guarded `normalizePhone` against short street numbers when `Contact Number (customer):` is left blank.

### 🏷️ Solyminx App v1.3.4 (Feedback Export, Lightbox Fix & Contact Copy)
*   **Release Date:** December 17, 2026
*   **Key Changes:**
    *   **Admin Feedback Export & Bulk Resolve:** Added "Download reports" ZIP export (`feedback-reports.csv`, `feedback-reports.json`, `attachments/`, and error log) and "Resolve all" bulk action with confirmation.
    *   **iPhone Lightbox Close Fix:** Added `safe-area-inset-top` positioning, higher `z-index`, and stronger button contrast so the `×` close button stays visible and clickable on iOS devices.
    *   **Separate Contact Copy Buttons:** Order Details now renders separate **Copy Receiver** and **Copy Customer** buttons whenever both numbers are present.

### 🏷️ Solyminx App v1.3.3 (iOS Safari & Web App Login Fix)
*   **Release Date:** December 14, 2026
*   **Key Changes:**
    *   **Same-Origin Firebase Auth Proxy:** Added a Cloudflare Pages Function (`functions/__/[[path]].js`) and `_routes.json` to serve `/__/auth/*` and `/__/firebase/*` directly on `solyminxorders.pages.dev`, preventing iOS Safari cross-site `sessionStorage` partitioning (`missing initial state`).
    *   **iOS Home Screen Web App Sign-In:** Automatically uses in-scope same-origin redirect authentication inside mobile standalone PWAs and falls back cleanly when popups or cross-origin iframes are blocked (`auth/network-request-failed`).
    *   **PWA Manifest Scope:** Explicitly defined `start_url: "/"` and `scope: "/"` so iOS keeps OAuth callbacks inside the standalone Web App.

### 🏷️ Solyminx App v1.3.2 (Full-Year Monthly Volume)
*   **Release Date:** November 3, 2026
*   **Key Changes:**
    *   **All 12 Months:** Expands Monthly Order Volume from a rolling six-month view to January through December of the current year.
    *   **Zero-Order Months Included:** Every month stays visible even when it has no completed orders.
    *   **Responsive Annual Chart:** Keeps all month labels readable in one chart on both desktop and mobile without horizontal scrolling.

### 🏷️ Solyminx App v1.3.1 (TikTok Customer Handles)
*   **Release Date:** November 3, 2026
*   **Key Changes:**
    *   **Returning Customer TikTok Names:** Shows a customer's saved TikTok username beneath their name in Top Returning Customers when available.
    *   **Accurate Platform Matching:** Only usernames from TikTok orders receive the TikTok badge; Messenger and other handles are not mislabeled.
    *   **Latest Clean Handle:** Uses the latest saved TikTok username and removes duplicate `@` prefixes before display.

### 🏷️ Solyminx App v1.3.0 (Gallery Coming Soon)
*   **Release Date:** November 3, 2026
*   **Key Changes:**
    *   **Gallery Navigation:** Replaces the Shopping tab with Gallery across desktop and mobile layouts.
    *   **Coming Soon Page:** Opens a clean, responsive placeholder without gallery content, uploads, or data yet.
    *   **Safe Transition:** Keeps the previous shopping implementation internally while removing it from navigation and normal routing.

### 🏷️ Solyminx App v1.2.9 (November 1 Archive)
*   **Release Date:** November 3, 2026
*   **Key Changes:**
    *   **Archive Folder:** Moves completed November 1 arrangements into a dedicated folder inside Catalog Manager.
    *   **Images and Records Preserved:** Archived bouquets remain viewable and editable; no Firestore document or image is deleted.
    *   **Public Catalog Cleanup:** Archived bouquets are excluded from the public brochure and from new-order bouquet suggestions.
    *   **One-Click Restore:** Editing an archived bouquet can return it to the active public catalog at any time.

### 🏷️ Solyminx App v1.2.8 (Unlimited November 1 Curation)
*   **Release Date:** October 25, 2026
*   **Key Changes:**
    *   **No Selection Limit:** Any number of catalog bouquets can now be included in the November 1 collection from the Add or Edit Flower form.
    *   **Clear Live Count:** The Add Flower form shows the current number of selected November 1 arrangements without enforcing a maximum.

---

### 🏷️ Solyminx App v1.2.7 (November 1 Catalog Curation)
*   **Release Date:** October 25, 2026
*   **Key Changes:**
    *   **November 1 Feature Control:** Add and Edit Flower forms include a clear November 1 collection choice that updates the public memorial collection in real time.
    *   **Four-Item Limit:** Prevents more than four arrangements from being featured, keeping the public layout focused and consistent.
    *   **Clear Catalog Marking:** Selected products display a visible November 1 badge in Catalog Manager.

---

### 🏷️ Solyminx App v1.2.6 (Reliable Orders, Payments & Mobile Fixes)
*   **Release Date:** October 12, 2026
*   **Key Changes:**
    *   **Receipt Totals:** Thermal receipts no longer add delivery fees twice; subtotal, paid amount and remaining balance use rounded money calculations.
    *   **Reliable Saving:** Order, payment and expense success messages wait for confirmed persistence. Failed saves retain inputs, duplicate submissions are guarded, and photo retries reuse the saved order and successful uploads.
    *   **Payments:** Editing delivery fees preserves received payments; completion/reversion keeps balances consistent; reopening the payment modal clears stale custom amounts.
    *   **Shopping:** All items in multi-bouquet orders are counted, variant numbers are not quantities, legacy orders remain supported, and estimated wrapping materials are labeled clearly.
    *   **Mobile:** Profile names no longer overlap header titles; shopping expense amounts have a readable full-width input.
    *   **Maintenance:** Extracted shared calculation/persistence helpers and inventory component; corrected session refresh classification and added regression tests.
*   **Verification:** 64 app tests and 13 worker tests passed; production build succeeded; browser checks at 375×667 and 390×844 passed. Physical iPhone Safari and live photo uploads remain unverified.
*   **Separate Deployment Required:** Version-controlled Firestore rules and authenticated/deduplicated reminder worker sources are included, but Git push does not itself deploy those resources. Rules emulator verification requires Java 21+; credentials/IAM, worker configuration and live notifications remain pending. No existing orders are migrated or deleted by this release.

---

### 🏷️ Solyminx App v1.2.5 (Order Pictures Stay With The Order)
*   **Release Date:** October 8, 2026
*   **Key Changes:**
    *   **Order Pictures Fix:** Bouquet pictures in orders (Home timeline, Calendar, Order Details, Receipt view) used a hardcoded `/flowers` list, so pictures changed in the Catalog still showed the old picture. New orders now save the catalog picture (`catalogImage`, `catalogId`) on each item when the order is saved.
    *   **Old Pictures Are Kept:** Changing a catalog picture later does not change existing orders, so old pictures can still be found through search. Orders made before this update keep the picture they showed before. Editing an order only re-saves the picture of items whose bouquet name was changed.

---

### 🏷️ Solyminx App v1.2.4 (Quick Messages, Shopping List & Smart Magic Paste)
*   **Release Date:** September 6, 2026
*   **Key Changes:**
    *   **Quick Copy Messages:** Added a high-visibility, mobile-optimized collapsible widget on the Home page with glowing **"📋 PINDUTIN PARA I-COPY 👆"** badges that allow 1-tap instant copying of essential customer templates (Order Form, Thank You, Order Confirmed, GCash/Bank details) with custom template creation, editing, and deletion.
    *   **Smart Flower Market Shopping List:** Added a dedicated Shopping tab to manage flower market trips (Dangwa):
        *   **📅 Delivery Date Filter & Auto-Fill:** Automatically computes needed bouquet flowers and materials specifically for Tomorrow's deliveries, Next 3 Days, This Week, or a Specific Date to keep flowers fresh.
        *   **⚡ 1-Tap Quick Presets:** Fast add chips for Red Roses, Carnations, Sunflowers, Baby's Breath, Korean Wrap, Satin Ribbon, Floral Foam, and Message Cards.
        *   **💸 1-Click Convert to Expenses:** Converts checked/bought items directly into the Sales Tracker expense ledger with custom amount logging.
    *   **Enhanced Smart Magic Paste Parser:** Rewrote the parser regex to handle receiver/customer dual contact numbers, Google Map links, and timezone-resilient local date parsing (avoiding previous day date rollbacks).
    *   **Additional Payment Shortcut:** Added a green `💸 Additional Payment` action button directly in the Order Details breakdown modal for orders with remaining balances to quickly invoke the partial/full payment modal.
    *   **Price Search in History:** Added price search support across the History tab (e.g., typing `350` finds all orders containing ₱350 items/totals).

---

### 🏷️ Solyminx App v1.2.2 (Catalog Maintenance Mode & Live Status Switch)
*   **Release Date:** September 1, 2026
*   **Key Changes:**
    *   **Catalog Maintenance Toggle:** Added a prominent **Live / Down** status banner directly above the form in the **Brochure Catalog** tab.
    *   **Safety Confirmations & Real-Time Sync:** Toggling between LIVE and DOWN prompts a safety confirmation dialog and automatically syncs to Firestore `bouquets/_catalog_status` and `settings/catalog_status`.
    *   **Customizable Notice & Presets:** Added a **⚙️ Notice Settings** drawer with quick presets (*🌸 Updating Catalog*, *🌿 Restocking Fresh Flowers*, *✨ Taking a Short Break*) and custom headline/description inputs.

---

### 🏷️ Solyminx App v1.2.1 (Payment Modal, Revert Balance & Catalog Stock Availability)
*   **Release Date:** August 25, 2026
*   **Key Changes:**
    *   **Interactive Payment Modal:** Clicking any remaining balance badge (`⚠️ Bal: ₱...`) on Home and Dashboard opens a dedicated Payment Modal with two streamlined choices:
        *   `✅ Fully Paid`: Instantly clears remaining balance to ₱0 and sets status to "Fully Paid".
        *   `💸 Custom Amount`: Allows typing partial payments to subtract from the remaining balance with live remaining balance preview.
    *   **Revert Fully Paid Status:** Clicking the `✅ Fully Paid` badge prompts an English confirmation dialog to safely revert to unpaid status and restore the previous balance.
    *   **Lalamove Delivery Fee Payer English Clarity:** Updated all fee-payer badges, dropdown menus, and confirmation dialogs to 100% English (`💳 Sender Pays Lalamove`, `🤝 Recipient Pays Lalamove`, `⚠️ Lalamove: Payer Pending`).
    *   **Catalog Stock Availability (Sold Out / Not Available):** Added stock availability management to the catalog:
        *   Add/Edit forms now include a clean toggle (`[✅ Available]` vs `[🚫 Not Available]`).
        *   Catalog cards and details modal feature 1-click toggles (`🚫 Mark Sold` / `✅ Mark Available`).
        *   Out-of-stock items feature a bold, glowing red center blocking stamp overlay (`🚫 NOT AVAILABLE / CURRENTLY OUT OF STOCK`) and warning alert banners.

---

### 🏷️ Solyminx App v1.2.0 (Theme Switcher & Clean Session Logs)
*   **Release Date:** August 20, 2026
*   **Key Changes:**
    *   **Theme Switcher (Noob vs Hacker Theme):** Default theme is set to "🌸 Noob Theme by Shaina" (smooth original pastel theme). Users can toggle to "🟢 Hacker Theme by Pro Wey" (featuring 15% lag/dropped-click simulation and CRT scanlines/glitch effects) instantly in Settings Preferences without blocking confirmation prompts.
    *   **Clean Session History & Tracking:** Prevented duplicate session entries per device by reusing active sessions. Added pinned active sessions header (`🟢 ACTIVE NOW`), filter toggles (All / Active / Past), quick search bar, and compact 2-line timeline view with clear time ranges (e.g., 8:00 AM – 9:00 AM) and total durations.
    *   **Strict Access Whitelisting:** Restricted access exclusively to `solyminx2026@gmail.com` and `loyminx2026@gmail.com`.

---

### 🏷️ Solyminx App v1.1.9 (Flow Simplification & Quick Payments)
*   **Release Date:** August 8, 2026
*   **Key Changes:**
    *   **Fully Paid Button:** Added a "💸 Paid" quick-action button on Home and Dashboard order cards that have remaining balances. Clicking it marks the order balance as 0 and payment as "Fully Paid" instantly.
    *   **Simplified Status Tracking:** Removed "Booked" and "Shipped" statuses from the app entirely to simplify the order tracking flow. Orders now use just Incoming, Preparing, Bouquet Done, and Completed.

---

### 🏷️ Solyminx App v1.1.8 (Calendar Availability & Not Available Marking)
*   **Release Date:** August 8, 2026
*   **Key Changes:**
    *   **Calendar "Mark as Not Available":** Admins can toggle any calendar date as "Not Available" with a custom reason/note (e.g., "Paalis ako").
    *   **Order Form Non-Blocking Warning:** When adding or editing an order on an unavailable date, a clear warning banner displays the reason. Admins can still continue with the order or change the date.
    *   **Reschedule Modal Warning:** Picked unavailable dates in the reschedule modal display an inline warning alert.
    *   **Visual Indicators & Banners:** Blocked calendar cells feature distinct 🚫 badges and coral styling. Today's unavailability shows as a banner across the Home and Dashboard tabs.

---

### 🏷️ Solyminx App v1.1.7 (Catalog Sync & Home UX Polish)
*   **Release Date:** August 2, 2026
*   **Key Changes:**
    *   **Live Catalog Sync in Add Order:** Bouquets in the Add Order form suggestions are now dynamically fetched live from the Firebase `bouquets` collection. Any bouquet added via the Catalog tab (e.g. Nami 8, Nami 9, Solace 1-5, Mochi 7-8) automatically appears in Add Order without manual updates.
    *   **Home Lightbox Thumbnails:** Clicking bouquet image thumbnails directly on Home timeline cards opens them in the fullscreen lightbox preview.
    *   **Lalamove Fee Confirmation:** Added an English confirmation prompt before updating the Lalamove fee payer status on Home timeline cards.
    *   **Bouquet Done Glow Behavior:** Orders with status 'Bouquet Done', 'Shipped', or 'Booked' no longer trigger urgent glowing on the Home timeline.
    *   **Admin Dashboard Polish:** Added a 📋 Copy button to Admin feedback cards and fixed auto-scroll to top when navigating to Admin Dashboard.
    *   **Timeline Filter Label:** Updated timeline filter label from 'Make' to 'To Make'.

---

### 🏷️ Solyminx App v1.1.6 (Delivery Fee Payer & Primary Priority Timeline Sorting)
*   **Release Date:** August 1, 2026
*   **Key Changes:**
    *   **Delivery Fee Payer Tracking:** Added "Paid by Sender" and "Paid by Recipient" options under Lalamove delivery method. Includes optional field in Order Form and clean 1-click inline buttons on Home timeline cards, Dashboard cards, and Classic detail views so admins can update payment status instantly without opening full edit modals.
    *   **Primary / Secondary Priority Timeline Ordering:** Restructured Today's Timeline sorting algorithm so Primary Priority orders are guaranteed at the top of conflict slots, Secondary Priority orders are positioned underneath, and ties are ordered by original order placement time (`createdAt` / `id`).

---

### 🏷️ Solyminx App v1.1.5 (Priority Queue, Time TBD & Notes Visibility)
*   **Release Date:** August 1, 2026
*   **Key Changes:**
    *   **Priority Queue System:** Scheduling time conflicts are now a non-blocking warning instead of a strict blocker. Admins can choose "Add as Secondary Priority" to save overlapping orders with an `isSecondary` flag. A 🔸 Secondary badge is prominently displayed across Home timeline, Dashboard, Calendar, and Order Details views to keep the team aligned on priority order.
    *   **Time TBD Toggle:** Added a "⏰ Time TBD" checkbox to the Order Form (mirroring Date TBD) for orders where preferred delivery time is pending. Skipping time conflict checks and displaying "⏰ TBD" clearly on all cards.
    *   **Notes Visibility:** Order notes are now cleanly displayed in the Classic receipt view and inside the Order Details modal when accessed directly from the Home timeline.

---

### 🏷️ Solyminx App v1.1.4 (Catalog Access Control)
*   **Release Date:** July 12, 2026
*   **Key Changes:**
    *   **Admin Catalog Security:** Restricted the Catalog tab and Catalog manager functionality exclusively to the solyminx2026@gmail.com admin account. Non-admin users can no longer view or access the catalog management interface.

---

### 🏷️ Solyminx App v1.1.3 (Catalog UI Refinements & Auto-Numbering)
*   **Release Date:** July 11, 2026
*   **Key Changes:**
    *   **Combined Title & Variant Number:** Merged the bouquet variant number directly into the main title (e.g., "Nami Bouquet 7") and wrapped the entire text within the signature light pink pill enclosure for a cleaner, unified catalog aesthetic.
    *   **Smart Auto-Numbering Engine:** Fixed an issue where the catalog fallback assigned a continuous global array index (up to 47) instead of a specific variant number. The engine now calculates the sequence per bouquet name, and the "No." prefix has been removed to match the refined aesthetic.

---


### 🏷️ Solyminx App v1.1.2 (Catalog UX & Auto-Numbering Engine)
*   **Release Date:** July 11, 2026
*   **Key Changes:**
    *   **Per-Bouquet Auto-Numbering:** Replaced the global index fallback with an intelligent, per-bouquet numbering engine. Unnumbered items like "Veto Bouquet" will now dynamically calculate their number independently (e.g., No. 1, No. 2) based on their specific name occurrences in the catalog.
    *   **Popup Edit Modal:** Transformed the Catalog Edit workflow from an intrusive top-page scroll into a centralized, focus-driven popup modal, improving the overall user experience and spatial awareness for admins.
    *   **Automated Currency Formatting:** Implemented real-time form validation that automatically prepends the Philippine Peso (₱) sign on all price inputs to enforce visual consistency across the database.
    *   **Desktop Responsive Grid:** Optimized the Catalog layout for PC displays, extending the container width to comfortably support a 3-column grid without affecting the mobile and tablet responsive behaviors.
    *   **Drag & Drop Search Bug Fix:** Addressed a critical bug where reordering catalog items while a search filter was active would incorrectly map the array index, leading to corrupted sorting data. Drag-and-drop operations now reference the absolute document ID.

---

### 🏷️ Solyminx App v1.1.1 (Brochure Sync & Best Seller Engine)
*   **Release Date:** July 10, 2026
*   **Key Changes:**
    *   **Best Seller Sync:** The admin app now automatically computes the top 3 best-selling bouquets from completed orders and syncs an `isBestSeller` flag directly onto the bouquet's Firestore document.
    *   **Brochure Independence:** The public brochure no longer needs read access to the sensitive `orders` collection. It safely reads the pre-computed `isBestSeller` and `salePrice` flags directly from the `bouquets` collection.

---

### 🏷️ Solyminx App v1.1.0 (True AMOLED Black & Facebook-Style Dark Mode)
*   **Release Date:** July 10, 2026
*   **Key Changes:**
    *   **True AMOLED Black Restoration:** Solidified the dark theme to strictly use pure AMOLED black (`#000000`) for the application background, maximizing battery savings on OLED devices while retaining premium depth.
    *   **Facebook-Style Component Overhaul:** Redesigned all interactive components (Calendar grids, Action buttons, Filter chips, Hero banners, Status Selectors, and Feedback Admin cards) to seamlessly blend into the dark mode using deep grey surfaces (`#111111`) and subtle borders (`#222222`), mimicking the polished aesthetics of Facebook's dark UI.
    *   **Global Style Coverage:** Eliminated all remaining hardcoded white backgrounds across the application, ensuring a completely immersive and consistent dark mode experience from the Home timeline to the deepest Settings panels.
    *   **Deployment Ready:** Finalized all styling and logic layers, marking this build as the stable release candidate ready for production deployment.

---

### 🏷️ Solyminx App v1.0.9 (Brochure Catalog Redesign, History Analytics & iOS Fix)
*   **Release Date:** July 10, 2026
*   **Key Changes:**
    *   **Brochure-Style Catalog Cards:** Completely redesigned the admin Catalog cards to match the Solyminx flower brochure website design — featuring Playfair Display typography, tall 4:5 aspect ratio images, sage/rose themed flower ingredient tags, premium card borders, and hover zoom effects.
    *   **History Analytics Dashboard:** Added a comprehensive analytics panel at the top of the History section with summary stat cards (Total Completed, Total Revenue, Avg Order Value, Unique Customers), a horizontal bar chart of the Top 8 Best-Selling Bouquets, a 6-month vertical bar chart showing Monthly Order Volume trends, and a Top 5 Returning Customers leaderboard with gold/silver/bronze rankings. The entire panel is collapsible via a Show/Hide toggle.
    *   **iOS Bottom Nav Overflow Fix:** Increased the bottom content padding from `100px` to `130px + safe-area-inset-bottom` to prevent the last catalog entries and form elements from being cut off behind the fixed bottom navigation bar on iOS devices.

---

### 🏷️ Solyminx App v1.0.8 (Catalog & Brochure Upgrade, Magic Paste Fix, Receipt Patch)
*   **Release Date:** July 09, 2026
*   **Key Changes:**
    *   **Unified Catalog Management:** Redesigned the admin Catalog to feature interactive brochure-style cards, full drag-and-drop position reordering synced to Firebase, and an elegant preview modal.
    *   **Fallback Numbering:** Added automatic fallback numbering ("No. X") to catalog and brochure cards lacking a specific variant number to ensure variants remain clearly identifiable.
    *   **Magic Paste Fallback Parser:** Resolved an issue where the line-by-line backup parser ignored lines 5 and beyond. It now correctly captures the remaining lines as the card dedication message.
    *   **Receipt Math Logic:** Corrected receipt totals ensuring Subtotal correctly reflects the sum of the items without subtracting delivery fees, and Total accurately combines Subtotal + Delivery Fee.
    *   **Home Screen Layout:** Removed the experimental financial summary cards to restore the clean daily orders focus on the Home page.

---

### 🏷️ Solyminx App v1.0.7 (iOS Dynamic Island UI Patch & Multi-Screenshots)
*   **Release Date:** June 10, 2026
*   **Key Changes:**
    *   **Multiple Screenshot Gallery:** Replaced the single "Reference Image" at the bottom of the Order Form with a Multi-Screenshot Upload gallery. Users can now upload raw, high-quality chat screenshots or multiple references, which are beautifully displayed in the Order Details modal and Calendar view.
    *   **Detailed Upload Progress:** Upgraded the global image upload toast to show OneDrive-style precise byte tracking (e.g., "Uploading 2.0MB • 50KB left").
    *   **Swipeable Fullscreen Lightbox:** The image preview modal is now a fully interactive gallery. Users can navigate through multiple screenshots using on-screen arrows or by swiping left/right on mobile devices.
    *   **iOS Safari Bug Fixes:** Resolved an issue where the "Magic Paste" button required a double-tap on iPhones by removing conflicting hover events. Also implemented a `useRef` protection system to prevent the iOS "ghost click" bug from instantly closing the image lightbox after swiping.
    *   **Dynamic Island Safe Area:** Added `env(safe-area-inset-top)` CSS padding to the global background upload bar and toast notifications to prevent the iOS Dynamic Island/Notch from covering them.

---

### 🏷️ Solyminx App v1.0.6 (Parallel Uploads, Image Edit Fix & UI Enhancements)
*   **Release Date:** June 7, 2026
*   **Key Changes:**
    *   **Parallel Image Uploads:** Background uploads are now parallelized, completely removing the long "Finalizing" wait time during order submissions.
    *   **Image Edit Database Cleanup:** Properly updating Firestore state to wipe old images when replacing or deleting images during the "Edit Order" flow, ensuring old images don't randomly reappear.
    *   **Update Notification Modal:** Implemented a one-time "New Update Available!" splash screen that greets users upon loading the app after a version update, summarizing the changelog.
    *   **Magic Paste Clipboard Button:** Added a one-click 📥 Paste button next to the Magic Paste form that automatically pulls copied text from the clipboard.
    *   **Calendar Usernames:** Customers' @usernames are now visibly appended to their names in the interactive Calendar cells.
    *   **Mobile Shimmer Loaders:** Redesigned the skeleton loading screens to look like Facebook's mobile feed loaders on small screens, hiding unnecessary sidebar placeholders.
    *   **Edit Modal Uploading Indicator:** Implemented an "Uploading Image..." spinner on the Edit Order modal if a user tries to edit an order that is currently uploading its image in the background. Note: Due to localhost environment, actual Cloudinary upload testing is limited and requires production deployment to fully verify the transition from spinner to actual image.
    *   **Expanded Catalog System:** Integrated 11 new bouquet variants into the internal pricing and image engine, including Mallows (3), Mochi (7-8), Nala (2), Nami (8-9), and the complete Solace series (1-5).

---

### 🏷️ Solyminx App v1.0.5 (Terminal Statuses, Meet-up Detection & Form Update)
*   **Release Date:** May 31, 2026
*   **Key Changes:**
    *   **Terminal Order Statuses:** Added three new inactive status options — `Canceled` ❌, `Did Not Reply` 🔇, and `Did Not Get` 🚫 — accessible from the Order Details modal, and quick-select card menus in both the Home and Dashboard views. Each status routes the order to the History section with a distinct color-coded badge, keeping active queues clean without permanently deleting orders.
    *   **Canceled/Inactive Orders in History:** Updated History view to display Canceled, Did Not Reply, and Did Not Get orders alongside Completed ones, with unique status tags and correct "Scheduled on" date labels (instead of "Delivered on"). Orders can be reverted back to Incoming at any time.
    *   **Smart Meet-up vs. Delivery Detection:** Rewrote the Magic Paste delivery method detection from scratch. Previously it incorrectly matched "Meet-up" from the field label itself (`Delivery Address / Meet-up Location:`), causing all pasted addresses to be flagged as Meet-up. The new logic inspects only the customer's typed value: if it contains street address keywords (Block, Lot, Street, Barangay, etc.) it is treated as `Lalamove`; if it contains common venue keywords (SM, mall, church, hospital, etc.) or the word "meet-up" it is treated as `Meet-up`; otherwise it defaults to `Lalamove`.
    *   **Updated Order Form Template:** Replaced the "Copy Blank Form" button template with the new official Solyminx order form, featuring the expanded `📌 ORDER & RESERVATION POLICY` (6 policy bullets), restructured `💳 GCash Payment Details` block, a `📸` payment screenshot reminder, and the new branded closing line.
    *   **Parser Noise Filter Hardened:** Extended the `cleanText` splitter in the Magic Paste parser to strip all new policy/payment sections — including `ORDER & RESERVATION POLICY`, `GCash Payment Details`, `Account Name`, `50% Downpayment`, `Remaining Balance`, `By placing an order`, and `Thank you for trusting` — preventing any footer text from bleeding into parsed order fields (especially the card message).
    *   **Active View Filters:** Dashboard card list, Home today's orders stat, and Calendar day-cell order counts now exclude Canceled, Did Not Reply, and Did Not Get orders to avoid visual clutter in active workspaces.

---

### 🏷️ Solyminx App v1.0.4 (Quantity Parsing, Receipt Capture & Layout Fix)
*   **Release Date:** May 28, 2026
*   **Key Changes:**
    *   **Quantity Parsing Fix:** Prevented the scheduling system and timeline prep-time calculators from interpreting the catalog variant number suffix (e.g., "(4)" in Nami Bouquet (4)) as the bouquet quantity. Standard catalog bouquets now count as exactly 1, preventing scheduling slot blockages and time-slot conflicts.
    *   **Receipt Style Capture Fix:** Resolved layout and styling loss on downloaded/copied receipt images by introducing an `onclone` callback inside `html2canvas`. This temporarily repositions the hidden container back to relative positioning at `(0, 0)` in the cloned rendering document, forcing the browser to compute CSS variables, borders, and custom Courier New fonts.
    *   **Robust Data Formatting:** Implemented safe parsing for `order.createdAt` dates with fallback to the current timestamp to prevent "Invalid Date" displays, and conditional string interpolation to omit parentheses placeholders (`()`) when no payment mode is specified.

---

### 🏷️ Solyminx App v1.0.3 (Local Dev Bypass, Image Upload Fix & Stability Patch)
*   **Release Date:** May 26, 2026
*   **Key Changes:**
    *   **Today's Notes on Home & Dashboard:** Added integration to read saved Day Notes from the calendar and display them as a pink gradient banner at the top of both the Home page and Active Orders list for the current day.
    *   **Calendar Bouquet Photo Grid:** Replaced the legacy catalog-only image list in the expanded calendar details card with a styled grid that renders reference photos for all order items—supporting both custom uploaded bouquet images and standard catalog images.
    *   **Form Photo Preview Cleanup:** Simplified the bouquet selection card in the order form by eliminating duplicate rendering of the reference photo, and enabled click-to-fullscreen lightbox expansion directly on the thumbnail preview.
    *   **Local State Integrity Fix:** Swapped stale state updates inside all localhost database handlers (`addOrder`, `updateOrder`, `completeOrder`, `revertOrder`, etc.) with React functional updates (`setOrders(prev => ...)`). This prevents background asynchronous image uploads from overwriting the orders array and losing newly added orders.
    *   **Localhost Session Reset:** Enabled a localhost bypass in the logout routine to reset user state locally without calling Firebase auth `signOut`.
    *   **Image Compression React State Fix:** Refactored image upload handlers in the Order Form to use unified functional state updates. This prevents stale closures from discarding fields or failing to render reference image previews during background compression.
    *   **Search & Search Guard Safeguards:** Added nullish checks to Dashboard and History search logic (e.g., matching item names) to prevent crashes when searching orders with empty or custom item arrays.
    *   **Sales Tracker Crash Prevention:** Integrated safety guards inside the Sales Tracker transaction table and expense filters to handle null or undefined `total`, `payment`, `status`, or expense fields without breaking the UI.

---

### 🏷️ Solyminx App v1.0.2 (Search, Scheduling, Platform Display & Mobile Polish)
*   **Release Date:** May 23, 2026
*   **Key Changes:**
    *   **Admin Dashboard Search:** Added full search capabilities to filter system feedback and requests by customer name, email, feedback content, and status in the Admin Dashboard.
    *   **Mobile Zoom Prevention:** Set search input font size to 16px to prevent automatic zooming on iOS Safari.
    *   **Per-Bouquet Time Intervals:** Replaced flat 30-minute conflict buffer with intelligent per-bouquet scheduling. Each bouquet now reserves 30 minutes of prep time automatically — an order with 3 bouquets occupies 90 minutes. Conflict alerts now display exact bouquet counts and durations for both the conflicting and new orders.
    *   **Dynamic Start Prep Calculation:** The "Start Prep" time shown on the Home timeline and Order Details modal now reflects `deliveryTime - (bouquetCount × 30 min)` instead of a fixed 1-hour offset.
    *   **Contact Platform in Order Details:** Added a color-coded platform badge (💬 Messenger, 🎵 TikTok, 📸 Instagram, 🚶 Walk-in, 📱 Other) to the Classic details view of the Order Details modal so you can instantly see where the customer was contacted.
    *   **Receipt Mode Cleanup:** Removed the `VIA:` platform row from both visual receipt paper templates and the plain text receipt copy builder. Platform info is now exclusive to Classic details mode.
    *   **Mobile Admin Dashboard Overhaul:** Comprehensive responsive redesign of the Admin Dashboard for mobile viewports:
        *   Feedback card headers now stack vertically (avatar + info above, status pill below) to prevent overlap on narrow screens.
        *   Card footers stack vertically with full-width action buttons meeting 40-44px minimum touch targets.
        *   Reduced padding on feedback text blocks and capped image preview heights for compact mobile display.
        *   Removed redundant inner "Admin Dashboard" title that duplicated the settings subview header.
    *   **Timeline Edit & Reschedule Enhancements:**
        *   Added ✏️ Edit Order button to the Order Details modal when accessed from the Home timeline.
        *   Overhauled Reschedule Modal to support changing preferred delivery times with per-bouquet conflict checking.

---

### 🏷️ Solyminx App v1.0.1 (Pricing, Mobile & TBD Date Patch)
*   **Release Date:** May 19, 2026
*   **Key Changes:**
    *   **Date TBD Support:** Added a "Date TBD" (To Be Decided) checkbox toggle to the New Order form and Reschedule Modal.
    *   **Auto-Paste Parser Detection:** Updated the magic paste parser to recognize keywords such as "TBD", "deciding", "pending", and "wala pa" to automatically flag orders as TBD.
    *   **Sorting & Display Stability:** Patched dashboard sorting routines and header groupings to safely handle "TBD" string dates without causing invalid Date math calculations or rendering crashes.
    *   **Catalog Pricing Adjustment:** Updated the base prices for specific bouquet collections in the system catalog to reflect current market rates.
        *   `Soft Thumbelina Collection`: Adjusted pricing for variants 1-4 (₱700 - ₱1500).
        *   `Nami Bouquet Collection`: Adjusted pricing for variants 1-7 (₱400 - ₱1500).
        *   `Spring Thumbelina`: Adjusted base price to ₱1200.
    *   **New Catalog Additions:** Integrated new bouquet designs and logic into the system.
        *   `Polly Bouquet (1)`: Added at ₱1500 base price (Lisianthus, Chrysanthemums, Misty).
        *   `Matcha Bouquet`: Added money bouquet dynamic pricing variants based on bill counts (10pcs, 15pcs, 20pcs, 25pcs, 30pcs).
        *   `Mallows Bouquet (3)`: Added variant to the image directory (Gerbera, Tulips, Eucalyptus).
    *   **UI/UX Mobile Optimizations:** Major responsiveness improvements applied for smaller mobile devices (specifically iPhones).
        *   Fixed invisible text colors on the Login page features section to adapt properly to light/dark themes.
        *   Restructured the Login screen layout to stack cleanly into a single vertical column on mobile devices.
        *   Fixed Settings page element clipping; allowed profile cards and style-toggles to wrap gracefully on narrow screens and respected iPhone bottom safe areas.
        *   Optimized Admin Dashboard feedback cards to expand fully instead of horizontally squishing on mobile views.

---

### 🚀 Solyminx App v1.0.0 (Initial Production Launch)
*   **Release Date:** May 18, 2026
*   **Key Launch Features:**
    *   **Core Floral Suite:** Released the complete business management interface with real-time Firestore database sync across all active views.
    *   **Smart Order Parser:** Copy-paste raw customer chats from Facebook Messenger, SMS, or GCash to auto-extract details, items, areas, and card dedications with 100% precision.
    *   **Thermal Receipt Generator:** Renders highly detailed shop receipts dynamically (via `html2canvas`) displaying complete breakdown of totals, payments, and balance dues.
    *   **Financial Tracking:** Ledger system tracking gross sales, monthly net profit, operating expenses, and target progress milestones.
    *   **Smart Buffer Warnings:** Dynamic calendar overlap warnings flagging scheduled deliveries booked within a **30-minute safety buffer window**.
    *   **Admin Feedback Dashboard Accordion:** Added a collapsible accordion system splitting administrator responses into separate **Pending** and **Resolved** tabs.
    *   **Interactive App Info Modal (Easter Egg):** Keeps the Settings page clean by tucking away system breakdowns inside a premium pop-up modal, toggled by tapping the Settings version footer **`Solyminx App v1.0.0`**.
    *   **Pre-Auth Features Showcase:** Renders a gorgeous 5-card preview explaining core platforms features directly on the Google Sign-in screen.
    *   **iOS Safari Mobile Optimizations:**
        *   *Auto-Scroll Restoration:* Resets scroll offset to `0` instantly on tab switch (Orders, Settings, Calendar, etc.) to fix layout lockups.
        *   *Safari Click Drops Fix:* Handled primary submissions via `onTouchEnd` to prevent keyboard shifting drop clicks.
        *   *Instant Cache Bypass:* Injected strict no-cache HTTP headers and metadata to pull production builds instantly on refresh.

---

## 🛠️ Technology Stack

*   **Frontend Core:** React.js (Hooks, Refs, Context, and Memoization)
*   **Styling System:** HSL Vanilla CSS 3 with fluid layout variables and responsive media queries
*   **Database & Auth:** Firebase Firestore (Real-time `onSnapshot` streams) & Firebase Authentication (Google Sign-In)
*   **Assets Processing:** `browser-image-compression` (client-side compression) & `html2canvas` (DOM image capturing)

---

> [!NOTE]
> **Developer Guide for Future Updates:**
> Since this is the initial production launch, all current core, platform, and layout optimizations are consolidated together under the **v1.0.0** package.
> 
> Starting from the next development milestone, all future modifications should be logged incrementally in their own dedicated version sections (e.g., **`v1.0.1`**, **`v1.0.2`**, **`v1.0.3`**) at the top of this changelog to easily track exactly what changed step-by-step.
>
> **CRITICAL AI INSTRUCTION:** For EVERY new version update, you MUST update the `currentAppVersion` constant in `App.js` to match the new version number (e.g., `"1.0.7"`). This is required to trigger the one-time "What's New" splash screen modal for users when they open the app after an update.

---

> Developed with 💖 by the Solyminx Engineering Team. Keep blooming! 🌸
