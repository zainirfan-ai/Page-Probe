export type AnalyzeRequest = { url: string };

export type BrokenLink = {
  url: string;
  status: number | null;
  reason?: "timeout" | "network_error" | "response_too_large";
};

export type AnalyzeResult = {
  requestedUrl: string;
  finalUrl: string;
  title: { text: string | null; length: number };
  description: { text: string | null; length: number };
  h1: { count: number; texts: string[] };
  imagesWithoutAlt: { count: number; sources: string[] };
  links: {
    checked: number;
    skipped: number;
    broken: BrokenLink[];
  };
};

export type AnalyzeErrorCode =
  | "INVALID_REQUEST"
  | "INVALID_URL"
  | "UNSAFE_URL"
  | "FETCH_TIMEOUT"
  | "FETCH_FAILED"
  | "PAGE_TOO_LARGE"
  | "UNSUPPORTED_CONTENT_TYPE"
  | "UPSTREAM_HTTP_ERROR"
  | "INTERNAL_ERROR";

export type AnalyzeResponse =
  | { ok: true; data: AnalyzeResult }
  | {
      ok: false;
      error: { code: AnalyzeErrorCode; message: string };
    };
