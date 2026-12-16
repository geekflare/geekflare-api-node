# @geekflare/api-node

Official Node.js / TypeScript SDK for the [Geekflare API](https://geekflare.com/api/).

## Installation

```bash
npm install @geekflare/api-node
```

## Quick Start

```typescript
import { GeekflareClient } from "@geekflare/api-node";

const client = new GeekflareClient({
  apiKey: "your-api-key",
});

const result = await client.webScrape({
  url: "https://toscrape.com/",
});

console.log(result);
```

## Available Methods

### Web Scraping & Content

| Method                    | Description                                                    |
| ------------------------- | -------------------------------------------------------------- |
| `client.webScrape(body)`  | Scrape webpage content as Markdown, HTML, JSON, or text        |
| `client.metaScrape(body)` | Extract meta tags, Open Graph and Twitter Card data            |
| `client.brand(body)`      | Retrieve structured brand and company information for a domain |

### Search

| Method                | Description                                             |
| --------------------- | ------------------------------------------------------- |
| `client.search(body)` | Search the web, news, or images with structured results |

### Website Analysis

| Method                       | Description                                   |
| ---------------------------- | --------------------------------------------- |
| `client.screenshot(body)`    | Capture full-page website screenshots         |
| `client.siteStatus(body)`    | Check whether a website is reachable          |
| `client.redirectCheck(body)` | Check the redirect chain of a URL             |
| `client.brokenLink(body)`    | Find broken links on a webpage                |
| `client.url2Pdf(body)`       | Convert a webpage into a PDF                  |
| `client.loadTime(body)`      | Measure webpage loading performance           |
| `client.mixedContent(body)`  | Detect insecure HTTP resources on HTTPS pages |
| `client.lighthouse(body)`    | Run a Lighthouse audit                        |

### DNS & Network Tools

| Method                   | Description                       |
| ------------------------ | --------------------------------- |
| `client.dnsRecord(body)` | Look up DNS records               |
| `client.dnsSec(body)`    | Check DNSSEC configuration        |
| `client.openPorts(body)` | Scan for open TCP ports           |
| `client.tlsScan(body)`   | Inspect TLS/SSL configuration     |
| `client.mtr(body)`       | Perform an MTR network diagnostic |
| `client.ping(body)`      | Perform an ICMP ping test         |

### Async Web Scraping

Scrape up to 10,000 URLs in one background job.

| Method                                   | Description                                        |
| ---------------------------------------- | -------------------------------------------------- |
| `client.webScrapeAsync(body, options)`   | Start a job. `options` can set an `idempotencyKey` |
| `client.webScrapeAsyncStatus(options)`   | Get progress and results, with a link to each page |
| `client.webScrapeAsyncCancel(options)`   | Cancel a running job                               |
| `client.webScrapeAsyncDownload(options)` | Get a ZIP of all results                           |

```typescript
let job = await client.webScrapeAsync({
  urls: [
    "https://testingurl.dev/scraping/tables/simple",
    "https://testingurl.dev/scraping/js-rendered",
  ],
  format: ["markdown"],
});

while (job.status === "queued" || job.status === "running") {
  await new Promise((resolve) => setTimeout(resolve, 3000));
  job = await client.webScrapeAsyncStatus({ path: { id: job.id } });
}

for (const result of job.results ?? []) {
  console.log(result.url, result.status, result.contentUrl);
}
```

A job that runs out of credits changes to `on_hold` and continues when credits are added.

### Website Mapping

| Method                           | Description                                                  |
| -------------------------------- | ------------------------------------------------------------ |
| `client.map(body)`               | Map the URLs of a website                                    |
| `client.mapAsync(body)`          | Start website mapping as a background job                    |
| `client.mapAsyncStatus(options)` | Retrieve the status or result of an asynchronous mapping job |

### Website Crawling

| Method                          | Description                                                        |
| ------------------------------- | ------------------------------------------------------------------ |
| `client.crawlSync(body)`        | Crawl a small website and return page content in the same response |
| `client.crawlStart(body)`       | Start an asynchronous website crawl                                |
| `client.crawlList(options)`     | List crawls, with optional paging and status filter                |
| `client.crawlStatus(options)`   | Retrieve crawl status, progress, timing and pages                  |
| `client.crawlErrors(options)`   | Retrieve failed pages and error details                            |
| `client.crawlTrace(options)`    | Trace how a URL was discovered from the seed                       |
| `client.crawlCancel(options)`   | Cancel a running crawl                                             |
| `client.crawlWebhooks(options)` | List webhook deliveries for a crawl                                |
| `client.crawlDownload(options)` | Download crawled pages as a ZIP archive                            |

For methods accepting `options`, provide the required operation parameters defined by the generated TypeScript types.

```typescript
const crawls = await client.crawlList({
  query: { status: "completed", offset: 50, limit: 50 },
});
```

## Configuration

```typescript
const client = new GeekflareClient({
  apiKey: "your-api-key", // required
  baseUrl: "https://api.geekflare.com", // optional
});
```

## Error Handling

All SDK methods throw a `GeekflareError` when the API request fails. It has the HTTP `status`, the `message`, and the other fields of the API's error response.

```typescript
import { GeekflareError } from "@geekflare/api-node";

try {
  const result = await client.webScrape({
    url: "https://toscrape.com/",
  });

  console.log(result);
} catch (error) {
  if (error instanceof GeekflareError) {
    console.error(error.status, error.message); // 401 "Unauthorized"
  } else {
    throw error;
  }
}
```

## TypeScript Support

The SDK includes TypeScript declarations and generated request/response types.

Import DTO types directly:

```typescript
import {
  GeekflareClient,
  type WebScrapeDto,
  type SearchRequestDto,
} from "@geekflare/api-node";
```

Generated operation body types are also inferred for the newer API methods.

## Links

- [API Documentation](https://docs.geekflare.com/api/intro)
- [Geekflare API Dashboard](https://dash.geekflare.com)
- [GitHub Repository](https://github.com/geekflare/geekflare-api-node)
- [Report Issues](https://github.com/geekflare/geekflare-api-node/issues)

## License

MIT
