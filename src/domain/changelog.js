// Ordered newest-first so cumulative "What's New Since..." views display the latest changes at the top.
export const RELEASE_NOTES = [
  {
    version: '1.4.21',
    date: 'Jan 1, 2027',
    title: 'Happy Anniversary Heart Reveal, True Raider Fi & Real Exhaust Audio',
    items: [
      {
        label: '💖 Happy Anniversary! Heart Firework Reveal',
        text: 'Pagkasabog ng double-layered Sakura & Gold Heart firework, lilitaw ang glowing "Happy Anniversary!" sa gitna!'
      },
      {
        label: '🏍️ Authentic 2D Raider 150 Fi + Real Recorded Exhaust Sounds',
        text: 'Mas mukhang totoong Raider R150 Fi (mahabang exposed forks, pointed Predator headlamp, U-dip underbone, skinny 17" mags, Daeng open pipe) at totoong recorded rev MP3 audio para sa RFi at screaming Kawasaki inline-4 ZX-4RR!'
      }
    ]
  },
  {
    version: '1.4.20',
    date: 'Jan 1, 2027',
    title: 'Happy New Year 2027 Show, Mobile Polish & Compact Settings',
    items: [
      {
        label: '🎆 Happy New Year Jan 1 Mobile Show (RFi vs ZX-4RR)',
        text: 'Exclusive ngayong January 1 lang: choreographed fireworks na may realistic sound + 2D Suzuki Raider R150 Fi (open pipe) at Green Kawasaki Ninja ZX-4RR comedy chase sa baba habang visible ang Home screen! Tap Home para i-replay.'
      },
      {
        label: '📱 iPhone & Mobile Layout Overhaul',
        text: 'Naayos ang Order Details × button sa ilalim ng Dynamic Island, malinis na 3×2 Calendar filters at 1-line month nav, balanced Today’s Timeline buttons, at super-compact Quick Copy Images thumbnails.'
      },
      {
        label: '⚙️ Compact Settings, Sales Target & Unified Order Form',
        text: 'Naka-dropdown na lahat ng mahahabang Settings sections, nilipat ang Monthly Target sa Sales (may progress bar!), open na ang Feb 15 sa Calendar, at 100% iisang template na lahat ng 3 Order Form.'
      }
    ]
  },
  {
    version: '1.4.19',
    date: 'Dec 30, 2026',
    title: 'QR Ph, Auto Form Quick Amount & Streamlined Fees',
    items: [
      {
        label: '💳 QR Ph (Credit Card / Bank Scan)',
        text: 'Dinagdag ang QR Ph image sa Quick Copy Images (💳 QR Codes tab) at sa lahat ng 3 Order Form, plus updated na sa "Shaina Cadlaon" ang GoTyme account name.'
      },
      {
        label: '📝 Mas Madaling Auto Order Form Builder',
        text: 'Automatic nang ginagamit as base price kapag nag-type ng amount (hal. 1000), tinanggal ang Booking time/Ready toggles at Rush +15% (Rush +10% na lang).'
      }
    ]
  },
  {
    version: '1.4.18',
    date: 'Dec 30, 2026',
    title: 'Welcome Message Cleanup',
    items: [
      {
        label: '💬 Updated Welcome & Catalog',
        text: 'Tinanggal ang "walk-ins welcome" sa Welcome & Catalog quick copy message (pick-up available—message early na lang).'
      }
    ]
  },
  {
    version: '1.4.17',
    date: 'Dec 30, 2026',
    title: 'Admin View Catalog Preview & Short Welcome Message',
    items: [
      {
        label: '👁 View Catalog Button (Kahit Naka-DOWN)',
        text: 'May bagong View Catalog button sa Catalog tab para ma-preview mo pa rin yung buong brochure kahit naka-maintenance mode sa customers!'
      },
      {
        label: '💬 Shortened Welcome & Catalog (381 chars)',
        text: 'Kasama na ang Store Hours (Mon–Sat 8AM–8PM, Sun 8AM–11AM) at Lalamove/courier info sa 381-character Welcome message.'
      }
    ]
  },
  {
    version: '1.4.16',
    date: 'Dec 30, 2026',
    title: 'Auto Order Form, Payment QRs & Valentine’s Prep',
    items: [
      {
        label: '📝 Auto Order Form Builder',
        text: 'May searchable bouquet picker, + Custom Total, +10% / +15% Rush fee, +20% Customize, +₱20 Shop books Lalamove fee, scrollable preview, at 1-tap Copy Order Form!'
      },
      {
        label: '💳 Updated Payment Details & QR Codes',
        text: 'Updated lahat ng 3 Order Form (GCash, Maya, MariBank, GoTyme Bank — walang address line), plus bagong 💳 QR Codes tab sa Quick Copy Images!'
      },
      {
        label: '📅 Feb 15 Closed, Policies & Bouquet Sizes',
        text: 'Naka-mark na CLOSED ang Feb 15, 2027 sa Calendar, may "changing time won’t be accepted" na sa Confirmation Receipt, Small/Medium/Large na ang Bouquet Size chips, at Take Down / Bring Online na ang confirm button.'
      }
    ]
  },
  {
    version: '1.4.15',
    date: 'Dec 29, 2026',
    title: 'Short Ready Message & Cloud-Synced Quick Messages',
    items: [
      {
        label: '☁️ Quick Copy Messages Cloud Sync + New Templates',
        text: 'Naka-sync na sa Firestore (PC + iPhone) ang lahat ng edits sa Quick Copy Messages, at updated na ang 4 default templates (Order Form, Pick-up Address, Welcome & Catalog, Confirmation Receipt)!'
      },
      {
        label: '💬 Mas Maikling 3-Line Ready/Balance Message',
        text: 'Malinis, walang emoji, at mas maikli na ang 1-tap Ready/Balance message (username o first name + balance + GCash + delivery note).'
      }
    ]
  },
  {
    version: '1.4.14',
    date: 'Dec 29, 2026',
    title: 'Available Add-ons, Receipt Balance Box & Mobile Polish',
    items: [
      {
        label: '🎁 Available Add-ons (Catalog + Add Order)',
        text: 'Pwede ka nang mag-add ng Chocolates, Teddy Bear, Cake, Paper Bag, at iba pang add-ons sa Catalog (synced din sa public brochure) at may 1-tap chips sa Add Order!'
      },
      {
        label: '🧾 Highlighted Receipt Balance Due',
        text: 'Mas malaki at naka-highlight na ang BALANCE DUE sa receipt view at downloaded PNG para hindi ma-miss ng customer.'
      },
      {
        label: '📱 iPhone Scroll Lock & Home + New Order',
        text: 'Hindi na nag-i-scroll ang likod habang bukas ang Order Details sa phone, ibinalik ang + New Order button sa Home, tinanggal ang emojis at username na ang gamit sa Ready message, at Pending reports lang ang ida-download sa Admin Feedback.'
      }
    ]
  },
  {
    version: '1.4.13',
    date: 'Dec 22, 2026',
    title: 'Order Details Popup Stacking Fix',
    items: [
      {
        label: '🪟 Fixed Order Details Behind Shopping Summary',
        text: 'Kapag pinindot ang pangalan ng customer o Open › sa Flower Shopping Summary, sa ibabaw na lalabas ang Order Details (hindi na sa likod)!'
      }
    ]
  },
  {
    version: '1.4.12',
    date: 'Dec 22, 2026',
    title: 'Calendar Shopping List & Mobile Bundle Controls',
    items: [
      {
        label: '📅 Shopping List sa Calendar + Home Shortcut',
        text: 'Pindutin ang 🛒 Shopping List sa Home para dumiretso agad sa Calendar date-select mode — i-tap lang ang mga petsa (hal. Dec 23, 24, 25) at pindutin ang 🛒 See Needed Flowers!'
      },
      {
        label: '📱 Mobile-Friendly Bundle Settings (− / +)',
        text: 'May 1-tap − / + buttons na at maayos na ang Backspace/typing sa Settings → Market List Bundle Rules, plus mas malinis na mobile navigation bar.'
      }
    ]
  },
  {
    version: '1.4.11',
    date: 'Dec 22, 2026',
    title: 'Multi-Date Summarize, Bundle Rules & Clickable Orders',
    items: [
      {
        label: '🗓️ Multi-Date "Make a List" sa Orders',
        text: 'May mini calendar na sa Active Orders para makapili ng maraming petsa (hal. Dec 23, 24, 25) at makagawa agad ng Flower Summary + Needs Manual Check!'
      },
      {
        label: '⚙️ Settings Bundle Rules + (− / +) Stepper',
        text: 'Pwede mo nang i-set sa Settings → Preferences kung ilang bouquets/stems ang 1 bundle, at i-adjust mismo ang bundle count bago i-copy o i-send sa Market List.'
      },
      {
        label: '👤 Clickable Customer Orders',
        text: 'I-tap lang ang pangalan ng customer sa Summarize o Market List para buksan agad ang buong Order Details at ma-double check ang bouquet.'
      }
    ]
  },
  {
    version: '1.4.10',
    date: 'Dec 22, 2026',
    title: 'Market List Tab Fix & Mobile Polish',
    items: [
      {
        label: '🛒 Fixed Blank Market List Screen',
        text: 'Naka-mount na ang Market List tab (kita na sa sidebar at gumagana na ang 🛒 Market List button sa Home) na may maayos na mobile layout at live stem/filler tally!'
      }
    ]
  },
  {
    version: '1.4.9',
    date: 'Dec 22, 2026',
    title: 'Smart Flower Market Shopping List',
    items: [
      {
        label: '🌻 Live Stem & Filler Tally',
        text: 'Sa Shopping List tab (at may 🛒 Market List shortcut sa Home), automatic na bibilangin mula sa Catalog recipes ang exact stems ng Main Flowers (hiwalay per color pero magkakatabi by flower type) at bundle estimate ng Fillers & Mums!'
      },
      {
        label: '📋 1-Tap Copy & Checklist Sync',
        text: 'Pwedeng piliin ang Today, Tomorrow, Next 3 Days, This Week, o Specific Date (hal. Feb 14), i-adjust ang 1 bundle per N bouquets, i-copy ang listahan, o i-add diretso sa market checklist.'
      }
    ]
  },
  {
    version: '1.4.8',
    date: 'Dec 21, 2026',
    title: 'Unlimited Time Slots & Auto Priority Queue',
    items: [
      {
        label: '🚦 No Limit / No Slot Blocker',
        text: 'Tinanggal na ang time-slot blocking sa Add Order at Reschedule — kahit ilan pwede na idagdag!'
      },
      {
        label: '🔸 Auto 2nd, 3rd, 4th Priority...',
        text: 'Kapag may kaparehong oras, automatic na mapupunta ang bagong order sa 2nd Priority, tapos 3rd Priority, 4th Priority, at sunod-sunod na — naka-sort at kita sa Home, Orders, Calendar, at Order Details.'
      }
    ]
  },
  {
    version: '1.4.7',
    date: 'Dec 21, 2026',
    title: "Cumulative What's New Popup",
    items: [
      {
        label: "✨ What's New Since Last Open",
        text: 'Kapag ilang updates ang na-miss mo, ipapakita na ng popup lahat ng nabago mula sa huling version na nabuksan mo (hindi lang yung pinakabagong version)!'
      }
    ]
  },
  {
    version: '1.4.6',
    date: 'Dec 21, 2026',
    title: 'Chronological Returning Order Rank',
    items: [
      {
        label: '🔢 Exact Order Rank (1st, 2nd, 3rd...)',
        text: 'Inayos na ang Returning badge sa Orders & History para ipakita ang tamang sunod-sunod na order number ng customer imbes na pare-parehong total count.'
      }
    ]
  },
  {
    version: '1.4.5',
    date: 'Dec 21, 2026',
    title: 'Card Message Font Picker & Live Preview',
    items: [
      {
        label: '🔤 Card Message Font Picker',
        text: 'Sa Settings → Preferences, pwede ka nang pumili sa 6 na printable fonts at i-preview agad sa actual floral card template na may editable sample text!'
      }
    ]
  },
  {
    version: '1.4.4',
    date: 'Dec 21, 2026',
    title: 'Feedback Reports Fixes & Mobile Polish',
    items: [
      {
        label: '📅 Card Messages Date Sync',
        text: 'Automatic na nag-uupdate ang date picker kapag pinindot ang Today / Tomorrow tabs.'
      },
      {
        label: '📱 Mobile Overflow Fixes',
        text: 'Hindi na lumalampas ang mahahabang Google Maps link sa Orders at naka-wrap nang maayos ang Copy Receiver / Copy Customer buttons.'
      },
      {
        label: '💌 Balanced Card Wrapping',
        text: 'Iniiwasan na ng printable cards ang isang naiwang word (widow word) sa pinakahuling linya.'
      }
    ]
  },
  {
    version: '1.4.3',
    date: 'Dec 20, 2026',
    title: 'Quick Copy Images (Card & Sticker)',
    items: [
      {
        label: '🖼️ Quick Copy Images Widget',
        text: 'Sa baba ng Quick Copy Messages sa Home, may hiwalay nang Cards at Stickers tabs na may 1-tap Copy, Save PNG, Preview, at custom upload!'
      }
    ]
  },
  {
    version: '1.4.1',
    date: 'Dec 20, 2026',
    title: 'UI & Usability Audit Fixes',
    items: [
      {
        label: '🌙 Dark Mode & Layout Polish',
        text: 'Naayos ang Dark Mode contrast, FAB overlap sa Orders/Sales/Settings, Calendar unpaid badge, Copy button sizing, at mobile spacing.'
      }
    ]
  },
  {
    version: '1.4.0',
    date: 'Dec 18, 2026',
    title: 'Lalamove 4-Box Quick Copy',
    items: [
      {
        label: '🛵 Lalamove Quick Copy Panel',
        text: 'Hiwalay na tap-to-copy pills sa Order Details para sa Maps Link, Address, Receiver, at Phone (may green ✅ checkmark pag na-copy na).'
      }
    ]
  },
  {
    version: '1.3.9',
    date: 'Dec 18, 2026',
    title: '1-Tap Ready / Balance Dispatch Message',
    items: [
      {
        label: '💬 Ready / Balance Message',
        text: 'Isang pindot sa Order Details para i-copy ang ready-to-send message na may pangalan, bouquet, at remaining balance.'
      }
    ]
  },
  {
    version: '1.3.8',
    date: 'Dec 17, 2026',
    title: 'Card Messages Checkbox & Done Section',
    items: [
      {
        label: '✅ Separate Done / Printed Section',
        text: 'Sa checkbox na lang na-checheck off ang cards at kusa itong lilipat sa collapsible Done / Printed section.'
      }
    ]
  },
  {
    version: '1.3.7',
    date: 'Dec 17, 2026',
    title: 'Upcoming Card Messages & Print All',
    items: [
      {
        label: '🖨️ Upcoming Scope & Print All',
        text: 'Pwede nang i-print o i-export ang cards para sa Today, Tomorrow, All Upcoming, o kahit anong date.'
      }
    ]
  },
  {
    version: '1.3.6',
    date: 'Dec 17, 2026',
    title: 'Official Canva Floral Card Template',
    items: [
      {
        label: '🌸 Official Floral Card Template',
        text: 'Ginamit na ang official Canva pastel watercolor template sa lahat ng printable card PNGs.'
      }
    ]
  },
  {
    version: '1.3.5',
    date: 'Dec 17, 2026',
    title: 'Bulk Card Messages & Landmark Copy',
    items: [
      {
        label: '💌 Bulk Card Messages Modal',
        text: 'Listahan ng lahat ng card messages na may 1-click printable card PNG generator at Copy button sa Landmark.'
      }
    ]
  },
  {
    version: '1.3.4',
    date: 'Dec 16, 2026',
    title: 'Feedback ZIP Export, Lightbox & Separate Copy',
    items: [
      {
        label: '📦 Reports ZIP & Mobile Fixes',
        text: 'May Download Reports ZIP + Resolve All sa Admin Feedback, naayos ang missing × sa iPhone lightbox, at hiwalay na Copy Receiver / Copy Customer buttons.'
      }
    ]
  },
  {
    version: '1.3.3',
    date: 'Dec 14, 2026',
    title: 'iOS Safari & PWA Login Fix',
    items: [
      {
        label: '🔐 iPhone Login Fix',
        text: 'Naayos ang Google sign-in redirect sa iOS Safari at Home Screen Web App.'
      }
    ]
  }
];

const parseVersionParts = (version) => {
  const cleaned = String(version || '').trim().replace(/^v/i, '');
  if (!/^\d+(\.\d+)*$/.test(cleaned)) return null;
  return cleaned.split('.').map((n) => parseInt(n, 10));
};

export const compareVersions = (a, b) => {
  const pa = parseVersionParts(a);
  const pb = parseVersionParts(b);
  if (!pa || !pb) return 0;
  const maxLen = Math.max(pa.length, pb.length);
  for (let i = 0; i < maxLen; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na !== nb) return na - nb;
  }
  return 0;
};

export const getReleaseNotesSince = (lastSeenVersion, currentVersion, notes = RELEASE_NOTES) => {
  const hasValidLast = Boolean(parseVersionParts(lastSeenVersion));
  const hasValidCurrent = Boolean(parseVersionParts(currentVersion));

  if (hasValidLast && hasValidCurrent && compareVersions(lastSeenVersion, currentVersion) >= 0) {
    return [];
  }

  return notes.filter((entry) => {
    if (hasValidCurrent && compareVersions(entry.version, currentVersion) > 0) return false;
    if (hasValidLast && compareVersions(entry.version, lastSeenVersion) <= 0) return false;
    return true;
  });
};

export const getUpdateHeading = (lastSeenVersion, currentVersion, notesCount) => {
  const hasValidLast = Boolean(parseVersionParts(lastSeenVersion));
  if (notesCount > 1 && hasValidLast) {
    const cleanLast = String(lastSeenVersion).trim().replace(/^v/i, '');
    return `✨ What's New Since v${cleanLast}:`;
  }
  if (notesCount > 1) {
    return `✨ Recent Updates (up to v${currentVersion}):`;
  }
  return "✨ What's New in This Update:";
};
