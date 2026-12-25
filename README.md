# Solyminx Orders — Floral Business Management Suite

**Solyminx Orders** is a production web application built for managing day-to-day floral shop operations—from order tracking and bouquet inventory to multi-date flower market shopping lists, sales analytics, and automated notifications.

---

## Key Features

- **Active Orders & Calendar Workflow:** Track orders by delivery/pickup date, inspect full order details and reference photos in a lightbox viewer, and manage order lifecycle states (`orders.js`).
- **Multi-Date Flower Shopping List & Market Bundle Rules:** Select single or multiple dates directly from the Calendar view to aggregate required flowers and bouquet stems, configure bundle/bunch rules (Roses, Fillers & Mums, Carnations/Gerberas/Tulips, Sunflowers), flag items needing manual verification, and export ready-to-copy market lists (`OrderSummarizeModal.js`, `shoppingList.js`).
- **Inventory & Catalog Sync:** Manage floral inventory (`InventorySection.js`) and sync product catalogs and Best Sellers with the public **Solyminx Flower Brochure** (`catalog.js`).
- **Business Analytics & Financials:** Track revenue, order metrics, pricing calculations, and sales breakdowns (`analytics.js`, `money.js`).
- **Cloud Persistence, Image Compression & Backup:** Powered by **Firebase Firestore** with client-side image compression (`browser-image-compression`), ZIP export (`jszip`), Firestore security rule tests, and **Cloudflare Workers** notification/DB workers.
- **Versioned Releases & Tests:** Includes Jest unit tests (`*.test.js`), Cloudflare Worker tests (`npm run test:workers`), Firestore security rule tests (`npm run test:rules`), and a detailed release history in [`CHANGELOG.md`](CHANGELOG.md).

---

## Tech Stack

- **Frontend:** React 19, JavaScript / TypeScript, CSS
- **Backend & Cloud:** Firebase (Firestore, Auth, Hosting), Cloudflare Workers
- **Utilities:** `browser-image-compression`, `jszip`
- **Testing:** React Testing Library / Jest, Node Test Runner (`node --test`), Firebase Emulator Suite

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run unit tests
npm test

# Run Cloudflare Worker tests
npm run test:workers

# Run Firestore security rules tests (requires Firebase Emulator)
npm run test:rules
```

> **Note:** Local Firebase configuration values belong in an ignored `.env` file and are not committed to the repository.
