import { client as defaultClient } from "./generated/client.gen.js";
import { createClient, createConfig } from "./generated/client/index.js";
import * as sdk from "./generated/sdk.gen.js";

import type {
  MetaScrapeDto,
  WebScrapeDto,
  WebScrapeAsyncRequestDto,
  DnsRecordDto,
  ScreenshotDto,
  SiteStatusDto,
  RedirectCheckDto,
  BrokenLinkDto,
  Url2PdfDto,
  OpenPortDto,
  TlsScanDto,
  LoadTimeDto,
  MixedContentDto,
  DnsSecDto,
  MtrDto,
  PingDto,
  LighthouseDto,
  SearchRequestDto,
} from "./generated/types.gen.js";

/**
 * Extract the request body type from a generated SDK operation.
 */
type BodyOf<T extends (...args: any[]) => any> =
  NonNullable<Parameters<T>[0]> extends { body: infer B }
    ? B
    : NonNullable<Parameters<T>[0]> extends { body?: infer B }
      ? B
      : never;

/**
 * Extract operation options while allowing the client to be injected internally.
 */
type OperationOptions<T extends (...args: any[]) => any> = Omit<
  NonNullable<Parameters<T>[0]>,
  "client"
>;

/**
 * Thrown when the API answers with an error. The fields of the error response,
 * such as `details`, are on the error too.
 */
export class GeekflareError extends Error {
  /** HTTP status code, such as 401 or 429. */
  status: number;
  /** Same as `status`, also when the API leaves it out of the response. */
  apiCode: number;
  [key: string]: unknown;

  constructor(status: number, body: unknown) {
    const fields =
      typeof body === "object" && body !== null
        ? (body as Record<string, unknown>)
        : {};
    const text = typeof body === "string" && body ? body : undefined;
    super(
      typeof fields.message === "string"
        ? fields.message
        : (text ?? `Request failed with status ${status}`),
    );
    const { message: _message, ...rest } = fields;
    Object.assign(this, rest);
    this.name = "GeekflareError";
    this.status = status;
    this.apiCode = typeof fields.apiCode === "number" ? fields.apiCode : status;
  }
}

export type GeekflareConfig = {
  apiKey: string;
  baseUrl?: string;
};

export class GeekflareClient {
  private client: typeof defaultClient;

  constructor(config: GeekflareConfig) {
    this.client = createClient(
      createConfig({
        baseUrl: config.baseUrl ?? "https://api.geekflare.com",
        headers: {
          "x-api-key": config.apiKey,
        },
      }),
    );
  }

  /**
   * Unwrap generated SDK responses and throw API errors.
   */
  private unwrap<T>(result: {
    data?: T;
    error?: unknown;
    response?: Response;
  }): T {
    if (result.response && !result.response.ok) {
      throw new GeekflareError(result.response.status, result.error);
    }

    // No response, such as a network error
    if (result.error) {
      throw result.error;
    }

    if (result.data === undefined) {
      throw new Error("Geekflare API returned no data");
    }

    return result.data;
  }

  // Scraping APIs

  async metaScrape(body: MetaScrapeDto) {
    return this.unwrap(
      await sdk.metaScrape({
        client: this.client,
        body,
      }),
    );
  }

  async webScrape(body: WebScrapeDto) {
    return this.unwrap(
      await sdk.webScrape({
        client: this.client,
        body,
      }),
    );
  }

  // Async Web Scraping APIs

  /**
   * Start a job that scrapes up to 10,000 URLs. Returns the job with its id.
   * Retrying with the same idempotencyKey returns the first job instead of
   * starting and charging a second one.
   */
  async webScrapeAsync(
    body: WebScrapeAsyncRequestDto,
    options: { idempotencyKey?: string } = {},
  ) {
    return this.unwrap(
      await sdk.webScrapeAsyncStartApi({
        client: this.client,
        body,
        ...(options.idempotencyKey && {
          headers: { "Idempotency-Key": options.idempotencyKey },
        }),
      }),
    );
  }

  /**
   * Get the progress and results of a job. Each result links to its content in
   * contentUrl.
   */
  async webScrapeAsyncStatus(
    options: OperationOptions<typeof sdk.webScrapeAsyncStatusApi>,
  ) {
    return this.unwrap(
      await sdk.webScrapeAsyncStatusApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async webScrapeAsyncCancel(
    options: OperationOptions<typeof sdk.webScrapeAsyncCancelApi>,
  ) {
    return this.unwrap(
      await sdk.webScrapeAsyncCancelApi({
        ...options,
        client: this.client,
      }),
    );
  }

  /**
   * Get a ZIP of all results. Call again while the status is building.
   */
  async webScrapeAsyncDownload(
    options: OperationOptions<typeof sdk.webScrapeAsyncDownloadApi>,
  ) {
    return this.unwrap(
      await sdk.webScrapeAsyncDownloadApi({
        ...options,
        client: this.client,
      }),
    );
  }

  // Network APIs

  async dnsRecord(body: DnsRecordDto) {
    return this.unwrap(
      await sdk.dnsRecord({
        client: this.client,
        body,
      }),
    );
  }

  async siteStatus(body: SiteStatusDto) {
    return this.unwrap(
      await sdk.siteStatus({
        client: this.client,
        body,
      }),
    );
  }

  async redirectCheck(body: RedirectCheckDto) {
    return this.unwrap(
      await sdk.redirectCheck({
        client: this.client,
        body,
      }),
    );
  }

  async brokenLink(body: BrokenLinkDto) {
    return this.unwrap(
      await sdk.brokenLink({
        client: this.client,
        body,
      }),
    );
  }

  async openPorts(body: OpenPortDto) {
    return this.unwrap(
      await sdk.openPorts({
        client: this.client,
        body,
      }),
    );
  }

  async tlsScan(body: TlsScanDto) {
    return this.unwrap(
      await sdk.tlsScan({
        client: this.client,
        body,
      }),
    );
  }

  async mixedContent(body: MixedContentDto) {
    return this.unwrap(
      await sdk.mixedContent({
        client: this.client,
        body,
      }),
    );
  }

  async dnsSec(body: DnsSecDto) {
    return this.unwrap(
      await sdk.dnsSec({
        client: this.client,
        body,
      }),
    );
  }

  async mtr(body: MtrDto) {
    return this.unwrap(
      await sdk.mtr({
        client: this.client,
        body,
      }),
    );
  }

  async ping(body: PingDto) {
    return this.unwrap(
      await sdk.ping({
        client: this.client,
        body,
      }),
    );
  }

  // Screenshot and PDF APIs

  async screenshot(body: ScreenshotDto) {
    return this.unwrap(
      await sdk.screenshot({
        client: this.client,
        body,
      }),
    );
  }

  async url2Pdf(body: Url2PdfDto) {
    return this.unwrap(
      await sdk.url2Pdf({
        client: this.client,
        body,
      }),
    );
  }

  // Performance APIs

  async loadTime(body: LoadTimeDto) {
    return this.unwrap(
      await sdk.loadTime({
        client: this.client,
        body,
      }),
    );
  }

  async lighthouse(body: LighthouseDto) {
    return this.unwrap(
      await sdk.lighthouse({
        client: this.client,
        body,
      }),
    );
  }

  // Search API

  async search(body: SearchRequestDto) {
    return this.unwrap(
      await sdk.search({
        client: this.client,
        body,
      }),
    );
  }

  // Brand API

  async brand(body: BodyOf<typeof sdk.brand>) {
    return this.unwrap(
      await sdk.brand({
        client: this.client,
        body,
      }),
    );
  }

  // Website Mapping APIs

  async map(body: BodyOf<typeof sdk.mapApi>) {
    return this.unwrap(
      await sdk.mapApi({
        client: this.client,
        body,
      }),
    );
  }

  async mapAsync(body: BodyOf<typeof sdk.mapAsyncApi>) {
    return this.unwrap(
      await sdk.mapAsyncApi({
        client: this.client,
        body,
      }),
    );
  }

  async mapAsyncStatus(
    options: OperationOptions<typeof sdk.mapAsyncStatusApi>,
  ) {
    return this.unwrap(
      await sdk.mapAsyncStatusApi({
        ...options,
        client: this.client,
      }),
    );
  }

  // Crawl APIs

  async crawlSync(body: BodyOf<typeof sdk.crawlSyncApi>) {
    return this.unwrap(
      await sdk.crawlSyncApi({
        client: this.client,
        body,
      }),
    );
  }

  async crawlStart(body: BodyOf<typeof sdk.crawlStartApi>) {
    return this.unwrap(
      await sdk.crawlStartApi({
        client: this.client,
        body,
      }),
    );
  }

  /**
   * List crawls. Page with query.offset and query.limit (50 by default, 100 at
   * most), and filter with query.status.
   */
  async crawlList(options: OperationOptions<typeof sdk.crawlListApi> = {}) {
    return this.unwrap(
      await sdk.crawlListApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlStatus(options: OperationOptions<typeof sdk.crawlStatusApi>) {
    return this.unwrap(
      await sdk.crawlStatusApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlErrors(options: OperationOptions<typeof sdk.crawlErrorsApi>) {
    return this.unwrap(
      await sdk.crawlErrorsApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlTrace(options: OperationOptions<typeof sdk.crawlTraceApi>) {
    return this.unwrap(
      await sdk.crawlTraceApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlCancel(options: OperationOptions<typeof sdk.crawlCancelApi>) {
    return this.unwrap(
      await sdk.crawlCancelApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlWebhooks(options: OperationOptions<typeof sdk.crawlWebhooksApi>) {
    return this.unwrap(
      await sdk.crawlWebhooksApi({
        ...options,
        client: this.client,
      }),
    );
  }

  async crawlDownload(options: OperationOptions<typeof sdk.crawlDownloadApi>) {
    return this.unwrap(
      await sdk.crawlDownloadApi({
        ...options,
        client: this.client,
      }),
    );
  }
}

export type {
  MetaScrapeDto,
  WebScrapeDto,
  WebScrapeAsyncRequestDto,
  DnsRecordDto,
  ScreenshotDto,
  SiteStatusDto,
  RedirectCheckDto,
  BrokenLinkDto,
  Url2PdfDto,
  OpenPortDto,
  TlsScanDto,
  LoadTimeDto,
  MixedContentDto,
  DnsSecDto,
  MtrDto,
  PingDto,
  LighthouseDto,
  SearchRequestDto,
};
