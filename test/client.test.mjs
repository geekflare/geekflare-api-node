// No network access is needed. Run with `npm test`.
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { GeekflareClient, GeekflareError } from "../dist/index.js";

const realFetch = globalThis.fetch;
const client = new GeekflareClient({ apiKey: "test-key" });
let requested;

function reply(status, body) {
  globalThis.fetch = async (request) => {
    requested = request;
    return new Response(
      typeof body === "string" ? body : JSON.stringify(body),
      { status, headers: { "content-type": "application/json" } },
    );
  };
}

afterEach(() => {
  globalThis.fetch = realFetch;
});

test("a wrong key throws a 401, although the API sends only a message", async () => {
  reply(401, { message: "Unauthorized" });
  await assert.rejects(client.crawlList(), (error) => {
    assert.ok(error instanceof GeekflareError && error instanceof Error);
    assert.equal(error.status, 401);
    assert.equal(error.apiCode, 401);
    assert.equal(error.message, "Unauthorized");
    return true;
  });
});

test("402, 403, 404, 422 and 429 keep the fields of the API's response", async () => {
  for (const status of [402, 403, 404, 422, 429]) {
    reply(status, { apiCode: status, message: "Failed", details: "Why" });
    await assert.rejects(client.webScrape({ url: "https://example.com" }), {
      name: "GeekflareError",
      status,
      apiCode: status,
      message: "Failed",
      details: "Why",
    });
  }
});

test("an error that is not JSON, or is empty, still throws", async () => {
  reply(502, "Bad gateway");
  await assert.rejects(client.crawlList(), {
    status: 502,
    message: "Bad gateway",
  });
  reply(500, "");
  await assert.rejects(client.crawlList(), {
    status: 500,
    message: "Request failed with status 500",
  });
});

test("a network error is passed on unchanged", async () => {
  const failure = new TypeError("fetch failed");
  globalThis.fetch = async () => {
    throw failure;
  };
  await assert.rejects(client.crawlList(), (error) => error === failure);
});

test("crawlList pages and filters", async () => {
  reply(200, { crawls: [] });
  await client.crawlList({
    query: { status: "completed", offset: 50, limit: 10 },
  });
  const url = new URL(requested.url);
  assert.equal(url.pathname, "/crawl");
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    status: "completed",
    offset: "50",
    limit: "10",
  });
  await client.crawlList();
  assert.equal(new URL(requested.url).search, "");
});
