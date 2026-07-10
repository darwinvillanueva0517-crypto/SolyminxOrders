$file = "c:\Users\Administrator\Desktop\solyminxorders\solyminxorders\src\App.css"
$lines = [System.IO.File]::ReadAllLines($file)

# Keep lines before dark mode (0-indexed: 0..4857 = lines 1..4858)
$before = $lines[0..4857]

# Keep lines after dark mode (0-indexed: 5311+ = line 5312+)
$after = $lines[5311..($lines.Length - 1)]

# New Facebook-style dark mode
$darkMode = @'
/* --- PREMIUM DARK THEME (FACEBOOK STYLE) --- */
body.dark-theme {
  --background: #18191A;
  --surface: #242526;
  --surface-alt: #18191A;
  --text: #E4E6EB;
  --text-muted: #B0B3B8;
  --white: #242526;
  --glass: rgba(24, 25, 26, 0.95);
  --glass-border: rgba(255, 255, 255, 0.08);
  --shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  --primary-glow: rgba(255, 107, 139, 0.15);
}

body.dark-theme {
  background: var(--background);
  color: var(--text);
}

body.dark-theme .sidebar {
  background: var(--surface);
  border-right-color: #3A3B3C;
  box-shadow: 2px 0 8px rgba(0,0,0,0.2);
}

body.dark-theme .nav-button {
  color: var(--text-muted);
}

body.dark-theme .nav-button.active {
  background: var(--primary);
  color: white;
  box-shadow: 0 4px 15px var(--primary-glow);
}

body.dark-theme .nav-button:hover:not(.active) {
  background: #3A3B3C;
  color: var(--text);
}

body.dark-theme .card,
body.dark-theme .order-card,
body.dark-theme .settings-card,
body.dark-theme .finance-card,
body.dark-theme .expense-card,
body.dark-theme .settings-card-new {
  background: var(--surface);
  border: 1px solid #3A3B3C;
  box-shadow: var(--shadow);
}

body.dark-theme .search-input-container {
  background: #3A3B3C;
  border-color: #3A3B3C;
}

body.dark-theme .search-input-field {
  color: var(--text);
}

body.dark-theme .search-input-field::placeholder {
  color: var(--text-muted);
}

body.dark-theme .detail-chip {
  background: #3A3B3C;
  color: var(--text);
}

body.dark-theme .delivery-date-badge {
  background: rgba(56, 139, 253, 0.12);
  color: #58a6ff;
}

body.dark-theme .profile-card {
  background: linear-gradient(135deg, #242526 0%, #2d2e30 100%);
}

body.dark-theme .category-label {
  color: var(--text-muted);
}

body.dark-theme .item-label span {
  color: var(--text);
}

body.dark-theme .item-label p {
  color: var(--text-muted);
}

body.dark-theme .mini-input-group label {
  color: var(--text-muted);
}

body.dark-theme .mini-input-group input {
  background: var(--background) !important;
  border-color: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .mini-input-group input:focus {
  border-color: var(--primary) !important;
  box-shadow: 0 0 0 2px var(--primary-glow);
}

body.dark-theme .stat-pill {
  background: #3A3B3C;
}

body.dark-theme .stat-pill strong {
  color: var(--text);
}

body.dark-theme .view-toggle-pills {
  background: #3A3B3C;
}

body.dark-theme .view-toggle-pills button {
  color: var(--text-muted);
}

body.dark-theme .view-toggle-pills button.active {
  background: var(--surface);
  color: var(--primary);
}

body.dark-theme .mini-progress-bar {
  background: #3A3B3C;
}

body.dark-theme .feedback-textarea-new {
  background: var(--background);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .logout-full-btn {
  background: rgba(248, 81, 73, 0.08);
  border-color: rgba(248, 81, 73, 0.3);
  color: #f85149;
}

body.dark-theme .logout-full-btn:hover {
  background: rgba(248, 81, 73, 0.15);
}

body.dark-theme .settings-item {
  border-color: #3A3B3C;
}

body.dark-theme .settings-item-group {
  border-color: #3A3B3C;
}

/* Modals & Popups */
body.dark-theme .modal-overlay,
body.dark-theme .reschedule-modal-overlay,
body.dark-theme .confirm-modal-overlay {
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
}

body.dark-theme .modal-content,
body.dark-theme .reschedule-modal-content,
body.dark-theme .confirm-modal-content {
  background: var(--surface);
  border-color: #3A3B3C;
  box-shadow: 0 12px 40px rgba(0,0,0,0.6);
}

body.dark-theme .classic-order-view {
  background: var(--surface) !important;
  color: var(--text) !important;
}

body.dark-theme .classic-row span {
  color: var(--text) !important;
}

body.dark-theme .classic-row strong {
  color: var(--text-muted) !important;
}

/* Receipt Stays Light */
body.dark-theme .receipt-paper {
  background: #ffffff !important;
  color: #000 !important;
  box-shadow: 0 4px 20px rgba(255,255,255,0.05);
}

/* Skeleton Loaders */
body.dark-theme .skeleton-title,
body.dark-theme .skeleton-avatar,
body.dark-theme .skeleton-line,
body.dark-theme .skeleton-button,
body.dark-theme .skeleton-search,
body.dark-theme .skeleton-card {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .skeleton-avatar,
body.dark-theme .skeleton-line {
  background: #3A3B3C;
}

body.dark-theme .skeleton-line::after,
body.dark-theme .skeleton-search::after {
  background-image: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0,
    rgba(255, 255, 255, 0.03) 20%,
    rgba(255, 255, 255, 0.06) 60%,
    rgba(255, 255, 255, 0)
  );
}

/* Custom Scrollbar */
body.dark-theme ::-webkit-scrollbar {
  width: 10px;
}

body.dark-theme ::-webkit-scrollbar-track {
  background: var(--background);
}

body.dark-theme ::-webkit-scrollbar-thumb {
  background: #3A3B3C;
  border-radius: 10px;
}

body.dark-theme ::-webkit-scrollbar-thumb:hover {
  background: #4E4F50;
}

/* Payment Badges */
body.dark-theme .payment-badge-mini.balance-mini {
  background: rgba(248, 81, 73, 0.12);
  color: #ff7b72;
}

body.dark-theme .status-pill.pending { background: rgba(210, 153, 34, 0.12); color: #d29922; }
body.dark-theme .status-pill.booked { background: rgba(56, 139, 253, 0.12); color: #58a6ff; }
body.dark-theme .status-pill.shipped { background: rgba(168, 85, 247, 0.12); color: #bc8cff; }

/* Global Text and Additional Components */
body.dark-theme h1,
body.dark-theme h2,
body.dark-theme h3,
body.dark-theme h4,
body.dark-theme h5,
body.dark-theme h6 {
  color: var(--text);
}

body.dark-theme p,
body.dark-theme label,
body.dark-theme span {
  color: inherit;
}

body.dark-theme input,
body.dark-theme select,
body.dark-theme textarea {
  background: var(--background);
  border: 1px solid #3A3B3C;
  color: var(--text);
}

body.dark-theme input:focus,
body.dark-theme select:focus,
body.dark-theme textarea:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px var(--primary-glow);
}

body.dark-theme .input-group label,
body.dark-theme .form-grid label {
  color: var(--text-muted);
}

body.dark-theme .submit-btn.secondary,
body.dark-theme .submit-btn.outline {
  background: #3A3B3C;
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .submit-btn.secondary:hover,
body.dark-theme .submit-btn.outline:hover {
  background: #4E4F50;
  color: var(--text);
}

body.dark-theme .complete-btn-action {
  background: #3A3B3C;
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .reschedule-input {
  background: var(--background);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .flower-option {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .flower-option.selected {
  background: #3A3B3C;
  border-color: var(--primary);
}

body.dark-theme .flower-name {
  color: var(--text-muted);
}

body.dark-theme .flower-option.selected .flower-name {
  color: var(--primary);
}

body.dark-theme .remove-item-btn {
  background: rgba(248, 81, 73, 0.08);
  color: #f85149;
}

body.dark-theme .mobile-header {
  background: var(--surface);
  border-bottom-color: #3A3B3C;
}

body.dark-theme .mobile-header h1 {
  color: var(--text);
}

body.dark-theme .card-letter-section {
  background: linear-gradient(to right, #2d2e30, var(--surface));
  border-left-color: rgba(255, 107, 139, 0.4);
}

body.dark-theme .letter-text {
  color: var(--text);
}

body.dark-theme .card-username {
  background: rgba(255, 107, 139, 0.12);
  color: var(--primary-light);
}

body.dark-theme .clear-search-btn {
  background: #4E4F50;
  color: var(--text-muted);
}

body.dark-theme .clear-search-btn:hover {
  background: #606162;
  color: var(--text);
}

body.dark-theme .toast-premium {
  background: var(--surface);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .global-upload-bar {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .calendar-grid {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .calendar-cell {
  background: var(--background);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .calendar-cell:not(.empty):hover {
  background: #3A3B3C;
}

body.dark-theme .calendar-cell:hover {
  background: #3A3B3C;
}

body.dark-theme .calendar-cell.today {
  border-color: var(--primary);
  background: rgba(255, 107, 139, 0.08);
}

body.dark-theme .calendar-cell.selected {
  background: var(--primary);
  color: white;
}

body.dark-theme .history-sort-select,
body.dark-theme .status-select {
  background: var(--background);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .empty-state {
  color: var(--text-muted);
}

body.dark-theme .login-container {
  background: var(--background);
}

body.dark-theme .login-card {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .login-card h2 {
  color: var(--text);
}

body.dark-theme .login-card p {
  color: var(--text-muted);
}

body.dark-theme .detail-chip.price {
  background: rgba(255, 107, 139, 0.12);
  color: var(--primary-light);
}

body.dark-theme .detail-chip.paid {
  background: rgba(34, 197, 94, 0.12);
  color: #4ade80;
}

body.dark-theme .detail-chip.unpaid {
  background: rgba(234, 179, 8, 0.12);
  color: #facc15;
}

body.dark-theme .order-header h3 {
  color: var(--text);
}

body.dark-theme .order-area {
  color: var(--text-muted);
}

body.dark-theme .order-message {
  color: var(--text-muted);
}

body.dark-theme .add-item-btn {
  background: var(--background);
  border-color: rgba(255, 107, 139, 0.3);
  color: var(--primary);
}

/* Calendar Nav Arrows */
body.dark-theme .nav-arrow {
  background: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .nav-arrow:hover {
  background: #4E4F50 !important;
}

body.dark-theme .today-shortcut-btn {
  background: rgba(255, 107, 139, 0.08);
  color: var(--primary);
}

body.dark-theme .month-nav {
  background: #3A3B3C;
}

/* Home Hero Card */
body.dark-theme .home-hero {
  background: var(--surface) !important;
  color: var(--text);
  box-shadow: var(--shadow) !important;
}

body.dark-theme .hero-progress-bg {
  background: #3A3B3C !important;
}

body.dark-theme .hero-stat-card {
  background: var(--background) !important;
  border-color: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .hero-next-order {
  background: #3A3B3C !important;
  color: var(--text) !important;
}

/* Date Group Header in Orders */
body.dark-theme .date-group-content {
  background: var(--surface);
  border-color: #3A3B3C;
  color: var(--text);
}

body.dark-theme .date-group-line {
  background: #3A3B3C;
}

/* Filter Chips (Calendar & Active Orders) */
body.dark-theme .filter-chip {
  background: var(--surface) !important;
  color: var(--text-muted) !important;
  border-color: #3A3B3C !important;
}

body.dark-theme .filter-chip.active {
  background: #3A3B3C !important;
  color: var(--primary) !important;
  border-color: var(--primary) !important;
}

/* Status Selectors */
body.dark-theme .status-selector-btn {
  background: var(--background) !important;
  border-color: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .status-selector-btn.incoming { border-color: #7dd3fc; color: #7dd3fc !important; background: rgba(125, 211, 252, 0.08) !important; }
body.dark-theme .status-selector-btn.preparing { border-color: #fed7aa; color: #fb923c !important; background: rgba(251, 146, 60, 0.08) !important; }
body.dark-theme .status-selector-btn.booked { border-color: #93c5fd; color: #60a5fa !important; background: rgba(96, 165, 250, 0.08) !important; }
body.dark-theme .status-selector-btn.shipped { border-color: #fcd34d; color: #fbbf24 !important; background: rgba(251, 191, 36, 0.08) !important; }
body.dark-theme .status-selector-btn.bouquet-done { border-color: #f9a8d4; color: #f472b6 !important; background: rgba(244, 114, 182, 0.08) !important; }
body.dark-theme .status-selector-btn.completed { border-color: #86efac; color: #4ade80 !important; background: rgba(74, 222, 128, 0.08) !important; }

body.dark-theme .status-menu-popup {
  background: var(--surface);
  border: 1px solid #3A3B3C;
  box-shadow: 0 8px 30px rgba(0,0,0,0.5);
}

body.dark-theme .status-menu-item {
  color: var(--text);
}

body.dark-theme .status-menu-item:hover {
  background: #3A3B3C;
}

body.dark-theme .status-menu-item-text-only:hover {
  background: #3A3B3C !important;
  color: var(--primary) !important;
}

/* Action Buttons (Reschedule, Edit, Delete) */
body.dark-theme .reschedule-btn-footer,
body.dark-theme .edit-btn-footer,
body.dark-theme .delete-btn-footer {
  background: var(--background) !important;
  border-color: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .reschedule-btn-footer:hover,
body.dark-theme .edit-btn-footer:hover {
  background: #3A3B3C !important;
  color: var(--text) !important;
}

body.dark-theme .delete-btn-footer:hover {
  background: rgba(248, 81, 73, 0.08) !important;
  color: #f85149 !important;
}

/* Stat Box */
body.dark-theme .stat-box {
  background: var(--surface);
  border-color: #3A3B3C;
}

/* Suggestion Dropdown */
body.dark-theme .suggestion-dropdown {
  background: var(--surface);
  border-color: #3A3B3C;
}

body.dark-theme .suggestion-item {
  color: var(--text);
  border-bottom-color: #3A3B3C;
}

body.dark-theme .suggestion-item:hover {
  background: #3A3B3C;
}

/* Account Tag */
body.dark-theme .account-tag {
  background: rgba(56, 139, 253, 0.12);
  color: #58a6ff;
}

/* Profile Avatar border */
body.dark-theme .profile-avatar {
  border-color: #3A3B3C;
}

/* New Order Form */
body.dark-theme .new-order-btn {
  background: var(--primary);
  color: white;
}

/* Calendar Note Banner in Home */
body.dark-theme .home-today-note {
  background: linear-gradient(135deg, #2d2e30 0%, var(--surface) 100%) !important;
  border-left-color: var(--primary) !important;
}

body.dark-theme .home-today-note h4 {
  color: var(--primary) !important;
}

body.dark-theme .home-today-note p {
  color: var(--text) !important;
}
'@

# Combine
$newContent = @()
$newContent += $before
$newContent += $darkMode -split "`n"
$newContent += ""
$newContent += $after

[System.IO.File]::WriteAllLines($file, $newContent)
Write-Host "Dark mode replaced successfully! Lines before: $($lines.Length), Lines after: $($newContent.Length)"
