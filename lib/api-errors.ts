import type { AnalyzeErrorCode, AnalyzeResponse } from "@/lib/types";

const SAFE_ERROR_MESSAGES: Record<AnalyzeErrorCode, string> = {
  INVALID_REQUEST: "Send a valid JSON request containing a URL.",
  INVALID_URL: "Enter a valid absolute HTTP or HTTPS URL.",
  UNSAFE_URL: "This destination is not allowed.",
  FETCH_TIMEOUT: "The page took too long to respond.",
  FETCH_FAILED: "The page could not be fetched.",
  PAGE_TOO_LARGE: "The page response exceeded the size limit.",
  UNSUPPORTED_CONTENT_TYPE: "The destination did not return HTML.",
  UPSTREAM_HTTP_ERROR: "The page returned an unsuccessful HTTP status.",
  INTERNAL_ERROR: "An unexpected error occurred.",
};

export function createApiError(
  code: AnalyzeErrorCode,
): Extract<AnalyzeResponse, { ok: false }> {
  return {
    ok: false,
    error: {
      code,
      message: SAFE_ERROR_MESSAGES[code],
    },
  };
}
