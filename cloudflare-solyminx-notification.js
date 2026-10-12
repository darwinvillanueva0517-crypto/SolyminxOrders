import { authorizeManualRequest, firestoreClient, privateResponse } from './workers/firestore.mjs';
import { philippinesDate, REMINDER_STATUSES, shouldRemind, reminderMinutes, claimReminder } from './workers/reminders.mjs';

export default {
  // ── CRON: runs every 15 minutes ───────────────────────────────────────────
  async scheduled(event, env, ctx) {
    ctx.waitUntil(this.checkOrdersAndSend(env, false));
  },

  // Manual run: authenticated POST only; opening the URL cannot send messages.
  async fetch(request, env, ctx) {
    const denied = authorizeManualRequest(request, env);
    if (denied) return denied;
    if (!env.FIREBASE_SERVICE_ACCOUNT || !env.FB_ACCESS_TOKEN || !env.USER_PSID) {
      return privateResponse('Worker credentials are not configured.', 503);
    }
    try {
    const result = await this.checkOrdersAndSend(env, true);
    return privateResponse(result);
    } catch {
      return privateResponse('Notification run failed. Check worker configuration.', 502);
    }
  },

  // ── MAIN LOGIC ────────────────────────────────────────────────────────────
  async checkOrdersAndSend(env, isDebug) {
    const logs = [];
    const now = new Date();
    const phTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const todayStr = philippinesDate(now);
    const tomorrowStr = philippinesDate(new Date(now.getTime() + 86400000));

    logs.push("==============================================");
    logs.push("   SOLYMINX NOTIFICATION WORKER — RUN LOG   ");
    logs.push("==============================================");
    logs.push(`Run Time (PH): ${phTime.toLocaleString("en-PH")} | Date: ${todayStr}`);
    logs.push("");

    if (!env.FIREBASE_SERVICE_ACCOUNT || !env.FB_ACCESS_TOKEN || !env.USER_PSID) {
      throw new Error('Worker credentials are not configured.');
    }
    if (!/^v\d+\.0$/.test(env.FB_GRAPH_VERSION || '')) throw new Error('Configure a supported FB_GRAPH_VERSION.');
    const client = await firestoreClient(env);

    // Query today AND tomorrow to handle reminders across Philippine midnight.
    // Filter statuses locally so this query needs no custom composite index.
    const queryBody = {
      structuredQuery: {
        from: [{ collectionId: "orders" }],
        where: {
          compositeFilter: {
            op: "AND",
            filters: [
              {
                fieldFilter: {
                  field: { fieldPath: "deliveryDate" },
                  op: "IN",
                  value: { arrayValue: { values: [todayStr, tomorrowStr].map(date => ({ stringValue: date })) } },
                },
              },
            ],
          },
        },
      },
    };

    let results = null;
    try {
      results = await client.request(':runQuery', {
        method: "POST",
        body: JSON.stringify(queryBody),
      });
    } catch (err) {
      logs.push(`❌ NETWORK ERROR: ${err.message}`);
      return logs.join("\n");
    }

    if (results.error) {
      logs.push(`❌ FIREBASE ERROR [${results.error.code}]: ${results.error.message}`);
      return logs.join("\n");
    }

    if (!Array.isArray(results)) {
      logs.push("⚠️  Unexpected Firestore response format.");
      return logs.join("\n");
    }

    const validDocs = results.filter(r => r.document && REMINDER_STATUSES.includes(r.document.fields?.status?.stringValue));
    logs.push(`📦 Orders awaiting preparation today/tomorrow: ${validDocs.length}`);
    logs.push("");

    if (validDocs.length === 0) {
      logs.push("ℹ️  No pending orders found for today. No alerts sent.");
      return logs.join("\n");
    }

    let sentCount = 0;

    for (const res of validDocs) {
      const doc = res.document;
      const orderId = doc.name.split("/").pop();
      const f = doc.fields || {};

      // Extract all needed fields
      const customer      = f.customer?.stringValue      || "Unknown";
      const username      = f.username?.stringValue      || "";
      const platform      = f.platform?.stringValue      || "Unknown";
      const preferredTime = f.preferredTime?.stringValue || "";
      const area          = f.area?.stringValue          || "No location";
      const notes         = f.notes?.stringValue         || "";
      const addOns        = f.addOns?.stringValue        || "";

      logs.push(`── Order: ${customer} (ID: ${orderId})`);

      // Skip if no preferred time set
      if (reminderMinutes(f, now) === null) {
        logs.push(`   ⚠️  Skipped — no preferredTime set.`);
        logs.push("");
        continue;
      }

      // ── Time Window Check ─────────────────────────────────────────────────
      // Use the actual delivery date and +08:00 timezone, including across midnight.
      // Atomic notification_alerts claims deduplicate overlapping cron/manual runs.
      const diffMins = reminderMinutes(f, now);

      logs.push(`   Preferred Time : ${preferredTime} PH | Due in: ${Math.round(diffMins)} min`);

      if (!shouldRemind(f, now)) {
        logs.push(`   ⏭️  Skipped — outside 45–75 min alert window.`);
        logs.push("");
        continue;
      }

      // ── Build the formatted message ───────────────────────────────────────
      const formattedTime  = to12Hour(preferredTime);
      const notesLine      = [notes, addOns].filter(Boolean).join(" | ") || "None";

      // Bold username if present, otherwise bold customer name
      let customerLine;
      if (username) {
        customerLine = `${customer} (${bold(username)}) via ${platform}`;
      } else {
        customerLine = `${bold(customer)} via ${platform}`;
      }

      const message =
        `🌸 ORDER ALERT 🌸\n` +
        `💐 Customer: ${customerLine}\n` +
        `⏰ Target Time: Must be prepared before ${bold(formattedTime)}\n` +
        `📍 Location: ${area}\n` +
        `⚠️ Notes: ${notesLine}`;

      const claimId = await claimReminder(client, doc, now);
      if (!claimId) {
        logs.push('   ⏭️ Reminder already claimed/sent.');
        continue;
      }
      logs.push(`   📨 Sending alert...`);
      logs.push(`   Message Preview:\n${message.split("\n").map(l => "      " + l).join("\n")}`);

      const success = await this.sendMessengerAlert(env, message);

      if (success === true) {
        await client.request(`/notification_alerts/${claimId}?updateMask.fieldPaths=state`, {
          method: 'PATCH', body: JSON.stringify({ fields: { state: { stringValue: 'sent' } } })
        });
        logs.push(`   ✅ Message sent successfully!`);
        sentCount++;
      } else if (success === false) {
        // Explicit rejection: safe to release the claim for another cron attempt.
        await client.request(`/notification_alerts/${claimId}`, { method: 'DELETE' });
        logs.push(`   ❌ Message FAILED to send. Check FB_ACCESS_TOKEN and USER_PSID.`);
      } else {
        // Timeout/unknown response might have sent the message: retain the claim to avoid duplicates.
        logs.push('   ⚠️ Delivery uncertain. Claim retained; check Messenger before manually retrying.');
      }

      logs.push("");
    }

    logs.push("==============================================");
    logs.push(`SUMMARY: ${sentCount} alert(s) sent this run.`);
    logs.push("==============================================");
    return logs.join("\n");
  },

  // ── MESSENGER SENDER ──────────────────────────────────────────────────────
  async sendMessengerAlert(env, message) {
    const PAGE_ACCESS_TOKEN = env.FB_ACCESS_TOKEN;
    const RECIPIENT_PSID    = env.USER_PSID;
    const graphVersion = env.FB_GRAPH_VERSION;
    if (!/^v\d+\.0$/.test(graphVersion || '')) throw new Error('Configure a supported FB_GRAPH_VERSION.');

    try {
      const res = await fetch(
        `https://graph.facebook.com/${graphVersion}/me/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${PAGE_ACCESS_TOKEN}` },
          body: JSON.stringify({
            recipient: { id: RECIPIENT_PSID },
            message: { text: message },
          }),
        }
      );
      const data = await res.json();
      if (!res.ok || data.error) return false;
      return data.message_id ? true : null;
    } catch {
      return null;
    }
  },
};

// ── HELPER: Convert "HH:MM" 24h → "H:MM AM/PM" ───────────────────────────
function to12Hour(time24) {
  if (!time24) return "N/A";
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour   = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

// ── HELPER: Unicode Bold (works in Messenger plain text) ──────────────────
function bold(str) {
  if (!str) return str;
  const map = {
    A:"𝗔",B:"𝗕",C:"𝗖",D:"𝗗",E:"𝗘",F:"𝗙",G:"𝗚",H:"𝗛",I:"𝗜",J:"𝗝",
    K:"𝗞",L:"𝗟",M:"𝗠",N:"𝗡",O:"𝗢",P:"𝗣",Q:"𝗤",R:"𝗥",S:"𝗦",T:"𝗧",
    U:"𝗨",V:"𝗩",W:"𝗪",X:"𝗫",Y:"𝗬",Z:"𝗭",
    a:"𝗮",b:"𝗯",c:"𝗰",d:"𝗱",e:"𝗲",f:"𝗳",g:"𝗴",h:"𝗵",i:"𝗶",j:"𝗷",
    k:"𝗸",l:"𝗹",m:"𝗺",n:"𝗻",o:"𝗼",p:"𝗽",q:"𝗾",r:"𝗿",s:"𝘀",t:"𝘁",
    u:"𝘂",v:"𝘃",w:"𝘄",x:"𝘅",y:"𝘆",z:"𝘇",
    "0":"𝟬","1":"𝟭","2":"𝟮","3":"𝟯","4":"𝟰","5":"𝟱",
    "6":"𝟲","7":"𝟳","8":"𝟴","9":"𝟵",
  };
  return str.split("").map(c => map[c] ?? c).join("");
}
