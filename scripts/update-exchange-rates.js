import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_PATH = path.resolve(__dirname, "../public/data/rates.json");

const BASES = ["usd", "eur", "ils"];
const TRACKED_CODES = [
  "usd",
  "eur",
  "gbp",
  "ils",
  "jpy",
  "aud",
  "cad",
  "chf",
  "cny",
  "inr",
  "rub",
  "sar",
  "aed",
  "brl",
  "mxn",
  "try",
  "sgd",
  "btc",
  "eth",
  "sol",
  "xau",
  "xag",
];

const CDN_ENDPOINTS = [
  {
    name: "jsdelivr",
    buildUrl: (base) =>
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${base}.json`,
  },
  {
    name: "pages-dev",
    buildUrl: (base) =>
      `https://latest.currency-api.pages.dev/v1/currencies/${base}.json`,
  },
];

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBaseRates(base) {
  let lastError = null;
  for (const endpoint of CDN_ENDPOINTS) {
    try {
      const payload = await fetchJsonWithTimeout(endpoint.buildUrl(base));
      const rawRates = payload?.[base];
      if (!rawRates || typeof rawRates !== "object") {
        throw new Error(`Missing "${base}" map in response`);
      }
      const filtered = {};
      for (const code of TRACKED_CODES) {
        const val = Number(rawRates[code]);
        if (Number.isFinite(val) && val > 0) {
          filtered[code] = Number(val.toPrecision(8));
        }
      }
      if (Object.keys(filtered).length < 10) {
        throw new Error(`Insufficient tracked rates for "${base}"`);
      }
      return {
        date: typeof payload.date === "string" ? payload.date : new Date().toISOString().split("T")[0],
        source: endpoint.name,
        rates: filtered,
      };
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`Failed to fetch rates for ${base}: ${lastError?.message || "unknown error"}`);
}

async function main() {
  try {
    const bases = {};
    let snapshotDate = "";
    let primarySource = "jsdelivr";

    for (const base of BASES) {
      const result = await fetchBaseRates(base);
      bases[base] = result.rates;
      if (!snapshotDate) snapshotDate = result.date;
      if (result.source !== "jsdelivr") primarySource = result.source;
    }

    const output = {
      date: snapshotDate,
      source: primarySource,
      updatedAt: new Date().toISOString(),
      bases,
    };

    fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
    fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, "utf8");
    console.log(`Updated ${OUTPUT_PATH} (date=${snapshotDate}, source=${primarySource}, bases=${BASES.join(",")}).`);
  } catch (err) {
    if (fs.existsSync(OUTPUT_PATH)) {
      console.warn(`Keeping existing snapshot at ${OUTPUT_PATH}: ${err.message}`);
      return;
    }
    console.error(`Could not create exchange rate snapshot: ${err.message}`);
    process.exitCode = 1;
  }
}

main();
