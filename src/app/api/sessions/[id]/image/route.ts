import { NextResponse } from "next/server";
import { getSession, updateSession } from "@/lib/session-store";

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);
const MAX_IMAGE_BASE64 = 8 * 1024 * 1024; // ~6MB binary

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = getSession(id);
  if (!session) {
    return NextResponse.json({ error: "Session not found or expired." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    imageBase64?: string | null;
    mimeType?: string | null;
    extractedText?: string;
    remove?: boolean;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Invalid image payload." }, { status: 400 });
  }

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
      return NextResponse.json(
        { error: "Unsupported image format. Please use PNG, JPG, or WEBP." },
        { status: 400 }
      );
    }
    if (body.imageBase64.length > MAX_IMAGE_BASE64) {
      return NextResponse.json(
        { error: "Screenshot is too large (max ~6MB)." },
        { status: 413 }
      );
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
