import { NextResponse } from "next/server";
import { apiError, parseJsonBody, requireSession } from "@/lib/api-response";
import { updateSession } from "@/lib/session-store";

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BASE64 = 8 * 1024 * 1024;

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const check = requireSession(id);
  if ("response" in check) return check.response;

  const body = await parseJsonBody<{
    imageBase64?: string | null;
    mimeType?: string | null;
    extractedText?: string;
    remove?: boolean;
  }>(request);

  if (!body) return apiError("Invalid image payload.");

  if (body.remove) {
    updateSession(id, (curr) => ({
      ...curr,
      screenshotBase64: null,
      screenshotMimeType: null,
      extractedScreenshotText: "",
    }));
    return NextResponse.json({ removed: true });
  }

  if (body.imageBase64) {
    if (!body.mimeType || !ALLOWED_MIME.has(body.mimeType)) {
      return apiError(
        "Unsupported image format. Please use PNG, JPG, or WEBP."
      );
    }
    if (body.imageBase64.length > MAX_IMAGE_BASE64) {
      return apiError("Screenshot is too large (max ~6MB).", 413);
    }
  }

  updateSession(id, (curr) => ({
    ...curr,
    screenshotBase64:
      body.imageBase64 !== undefined ? body.imageBase64 : curr.screenshotBase64,
    screenshotMimeType:
      body.mimeType !== undefined ? body.mimeType : curr.screenshotMimeType,
    extractedScreenshotText:
      body.extractedText !== undefined
        ? body.extractedText
        : curr.extractedScreenshotText,
  }));

  return NextResponse.json({ ok: true });
}
