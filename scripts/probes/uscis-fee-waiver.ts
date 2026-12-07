import { pathToFileURL } from "node:url";

import { chromium, type Page, type Route } from "playwright";
import { z } from "zod";

import { collectWebsite, CollectorError } from "../../src/collector/index.js";

const FlagsSchema = z.object({
  pct150: z.boolean(),
  meansTested: z.boolean(),
  hardship: z.boolean(),
}).strict();

export type Flags = z.infer<typeof FlagsSchema>;

const PageMetricsSchema = z.object({
  visibleChars: z.number().int().nonnegative(),
  totalChars: z.number().int().nonnegative(),
  visibleFlags: FlagsSchema,
  totalFlags: FlagsSchema,
}).strict();

// Match the collector's visibility predicate; keep this JavaScript as a string so
// tsx cannot inject Node-side helpers into the browser evaluation.
const PAGE_METRICS_SCRIPT = String.raw`(() => {
  const visible = (element) => {
    if (!(element instanceof HTMLElement) || element.hidden || element.closest('[aria-hidden="true"]') !== null) {
      return false;
    }
    const style = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
  };
  const elements = Array.from(document.querySelectorAll("main p, main li"));
  const total = elements.map((element) => element.textContent || "");
  const shown = elements.filter(visible).map((element) => element.textContent || "");
  const flags = (text) => ({
    pct150: /150\s*(%|percent)/i.test(text),
    meansTested: /means-tested/i.test(text),
    hardship: /extreme financial hardship/i.test(text),
  });
  return {
    visibleChars: shown.reduce((sum, text) => sum + text.length, 0),
    totalChars: total.reduce((sum, text) => sum + text.length, 0),
    visibleFlags: flags(shown.join("\n")),
    totalFlags: flags(total.join("\n")),
  };
})()`;

export async function probePage(page: Page, url: string): Promise<{
  nonGetHosts: string[];
  visibleChars: number;
  totalChars: number;
  visibleFlags: Flags;
  totalFlags: Flags;
}> {
  const nonGetHosts = new Set<string>();
  const intercept = async (route: Route): Promise<void> => {
    const request = route.request();
    if (request.method() !== "GET" && request.method() !== "HEAD") {
      const target = new URL(request.url());
      nonGetHosts.add(target.host + target.pathname);
      await route.abort();
    } else {
      await route.continue();
    }
  };
  await page.route("**/*", intercept);
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(3_000);
    const observed: unknown = await page.evaluate(PAGE_METRICS_SCRIPT);
    return { nonGetHosts: [...nonGetHosts].sort(), ...PageMetricsSchema.parse(observed) };
  } finally {
    await page.unroute("**/*", intercept);
  }
}

const DEFAULT_URL = "https://www.uscis.gov/forms/filing-fees/additional-information-on-filing-a-fee-waiver";
const ProbeUrlSchema = z.string().url().refine((value) => {
  const url = new URL(value);
  return url.origin === "https://www.uscis.gov" && url.username === "" && url.password === "";
});

async function collectSummary(url: string) {
  try {
    const snapshot = await collectWebsite({
      startUrl: url,
      allowedOrigins: ["https://www.uscis.gov"],
      maxPages: 3,
      maxDepth: 1,
      navigationTimeoutMs: 30_000,
      navigationRetries: 1,
      maxTextCharsPerPage: 30_000,
      maxBlocksPerPage: 200,
      maxActionsPerPage: 100,
      headless: true,
    });
    return { ok: true, pages: snapshot.pages.length, errorCode: null };
  } catch (error: unknown) {
    return { ok: false, pages: 0, errorCode: error instanceof CollectorError ? error.code : "COLLECTOR_FAILED" };
  }
}

async function probeSummary(url: string) {
  try {
    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({ serviceWorkers: "block" });
      const page = await context.newPage();
      page.setDefaultNavigationTimeout(30_000);
      return await probePage(page, url);
    } finally {
      await browser.close();
    }
  } catch (error: unknown) {
    // Keep only a Chromium network code, never the page content or request data.
    const networkCode = error instanceof Error ? /net::ERR_[A-Z_]+/u.exec(error.message)?.[0] : undefined;
    return { probeErrorCode: networkCode ?? "PROBE_FAILED" };
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const candidate = args.length === 0 ? DEFAULT_URL : args.length === 2 && args[0] === "--url" ? args[1] : undefined;
  const parsed = ProbeUrlSchema.safeParse(candidate);
  if (!parsed.success) {
    process.stdout.write(`${JSON.stringify({ errorCode: "INVALID_URL", message: "Use --url https://www.uscis.gov/..." })}\n`);
    process.exitCode = 1;
    return;
  }
  const url = parsed.data;
  const collector = await collectSummary(url);
  const metrics = await probeSummary(url);
  process.stdout.write(`${JSON.stringify({ url, collector, ...metrics })}\n`);
  if ("probeErrorCode" in metrics) process.exitCode = 1;
}

const entryPath = process.argv[1];
if (entryPath !== undefined && import.meta.url === pathToFileURL(entryPath).href) {
  main().catch(() => {
    process.stdout.write(`${JSON.stringify({ errorCode: "PROBE_FAILED" })}\n`);
    process.exitCode = 1;
  });
}
