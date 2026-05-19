# 🌸 Solyminx Orders - Official Version History & Changelog

Welcome to the official version history and release log for the **Solyminx Floral Business Management Suite**. This document is built for developers and administrators to easily track all milestones, bug fixes, feature additions, and system updates.

---

## 📜 Version History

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
> Starting from the next development milestone, all future modifications should be logged incrementally in their own dedicated version sections (e.g., **`v1.0.1`**, **`v1.0.2`**) at the top of this changelog to easily track exactly what changed step-by-step.

---

> Developed with 💖 by the Solyminx Engineering Team. Keep blooming! 🌸
