import { createServer, type Server, type ServerResponse } from "node:http";

import { chromium } from "playwright";
import { expect, it, vi } from "vitest";

import * as collector from "../../src/collector/index.js";

async function startServer(handler: (response: ServerResponse) => void) {
  const requests: string[] = [];
  const server = createServer((request, response) => {
    requests.push(`${request.method ?? "UNKNOWN"} ${request.url ?? "/"}`);
    handler(response);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      server.off("error", reject);
      resolve();
    });
  });
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("Expected a TCP test server address");
  return { server, origin: `http://127.0.0.1:${address.port}`, requests };
}

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error === undefined ? resolve() : reject(error));
  });
}

it("imports the USCIS probe without launching a browser or collecting a website", async () => {
  const launch = vi.spyOn(chromium, "launch").mockRejectedValue(new Error("Import must not launch Chromium"));
  const collect = vi.spyOn(collector, "collectWebsite").mockRejectedValue(new Error("Import must not collect"));
  try {
    await import("../../scripts/probes/uscis-fee-waiver.js");
    expect(launch).not.toHaveBeenCalled();
    expect(collect).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it("diagnoses hidden policy text and blocks non-GET requests on loopback only", async () => {
  const { probePage } = await import("../../scripts/probes/uscis-fee-waiver.js");
  const target = await startServer((response) => response.end("The POST must not reach this server"));
  try {
    const source = await startServer((response) => {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(`<!doctype html><html><body><main>
        <p>Visible rule text.</p>
        <div hidden><p>Income at or below 150 percent of guidelines.</p></div>
      </main><script>fetch(${JSON.stringify(target.origin)}, { method: "POST" }).catch(() => {});</script></body></html>`);
    });
    try {
      const browser = await chromium.launch({ headless: true });
      try {
        const context = await browser.newContext({ serviceWorkers: "block" });
        const page = await context.newPage();
        const requestedHosts: string[] = [];
        page.on("request", (request) => requestedHosts.push(new URL(request.url()).hostname));
        const result = await probePage(page, source.origin);
        expect(result.nonGetHosts).toContain(`${new URL(target.origin).host}/`);
        expect(target.requests).toEqual([]);
        expect(result.visibleFlags.pct150).toBe(false);
        expect(result.totalFlags.pct150).toBe(true);
        expect(result.visibleChars).toBeLessThan(result.totalChars);
        expect(result.visibleChars).toBe("Visible rule text.".length);
        expect(result.totalChars).toBe("Visible rule text.".length + "Income at or below 150 percent of guidelines.".length);
        expect(requestedHosts.length).toBeGreaterThan(0);
        expect(requestedHosts.every((host) => host === "127.0.0.1")).toBe(true);
      } finally {
        await browser.close();
      }
    } finally {
      await closeServer(source.server);
    }
  } finally {
    await closeServer(target.server);
  }
}, 30_000);
