import { authorizeManualRequest, firestoreClient, privateResponse } from './workers/firestore.mjs';

export default {
  async fetch(request, env, ctx) {
    const denied = authorizeManualRequest(request, env, 'GET');
    if (denied) return denied;

    const lines = [];
    const now = new Date();
    const phTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);

    lines.push("==============================================");
    lines.push("   SOLYMINX — ALL ORDERS DUMP (READ-ONLY)    ");
    lines.push("==============================================");
    lines.push(`Run Time (PH): ${phTime.toLocaleString("en-PH")}`);
    lines.push("");

    if (!env.FIREBASE_SERVICE_ACCOUNT) {
      return privateResponse('Worker credentials are not configured.', 503);
    }

    // Fetch ALL documents from the "orders" collection — no filters
    let data = null;
    let httpStatus = null;
    let fetchError = null;

    try {
      const client = await firestoreClient(env);
      const documents = [];
      let pageToken = '';
      do {
        const page = await client.request(`/orders?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`);
        documents.push(...(page.documents || []));
        pageToken = page.nextPageToken || '';
      } while (pageToken);
      data = { documents };
      httpStatus = 200;
    } catch (err) {
      fetchError = 'Could not read orders. Check worker IAM permissions and credentials.';
    }

    lines.push(`HTTP Status: ${httpStatus ?? "N/A"}`);
    lines.push("");

    if (fetchError) {
      lines.push(`❌ NETWORK ERROR: ${fetchError}`);
      return privateResponse(lines.join("\n"), 502);
    }

    if (data.error) {
      lines.push(`❌ FIREBASE ERROR [${data.error.code}]: ${data.error.message}`);
      return textResponse(lines.join("\n"));
    }

    const docs = data.documents || [];

    if (docs.length === 0) {
      lines.push("ℹ️  The 'orders' collection is empty or has no documents.");
      return textResponse(lines.join("\n"));
    }

    lines.push(`✅ Found ${docs.length} order(s) in the database.`);
    lines.push("==============================================");
    lines.push("");

    docs.forEach((doc, i) => {
      const orderId = doc.name.split("/").pop();
      const f = doc.fields || {};

      lines.push(`────────────────────────────────────────`);
      lines.push(`  ORDER #${i + 1}  |  ID: ${orderId}`);
      lines.push(`────────────────────────────────────────`);

      // Print every field in the document dynamically
      for (const [key, val] of Object.entries(f)) {
        const value = extractValue(val);
        lines.push(`  ${key.padEnd(20)}: ${value}`);
      }

      lines.push("");
    });

    lines.push("==============================================");
    lines.push(`  TOTAL: ${docs.length} order(s) printed above.`);
    lines.push("  NO MESSAGES WERE SENT. READ-ONLY DUMP.");
    lines.push("==============================================");

    return textResponse(lines.join("\n"));
  },
};

// Extracts the actual value from a Firestore typed value object
function extractValue(val) {
  if (!val) return "(null)";
  if (val.stringValue  !== undefined) return val.stringValue;
  if (val.integerValue  !== undefined) return val.integerValue;
  if (val.doubleValue   !== undefined) return val.doubleValue;
  if (val.booleanValue  !== undefined) return String(val.booleanValue);
  if (val.timestampValue !== undefined) return val.timestampValue;
  if (val.nullValue     !== undefined) return "(null)";
  if (val.arrayValue) {
    const items = (val.arrayValue.values || []).map(extractValue);
    return `[${items.join(", ")}]`;
  }
  if (val.mapValue) {
    const entries = Object.entries(val.mapValue.fields || {})
      .map(([k, v]) => `${k}: ${extractValue(v)}`);
    return `{ ${entries.join(", ")} }`;
  }
  return JSON.stringify(val);
}

function textResponse(body) {
  return privateResponse(body);
}
