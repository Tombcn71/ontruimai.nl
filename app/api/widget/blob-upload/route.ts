import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { NextResponse } from "next/server";
import { CORS } from "@/lib/widget-request";

export const runtime = "nodejs";

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

const FOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Geeft de browser een kortlevende presigned upload-link, zodat de (verkleinde)
 * foto's rechtstreeks naar Vercel Blob gaan, buiten de 4,5 MB serverless-limiet om.
 * Nieuwe Blob-aanpak: ondertekend via Vercel OIDC (BLOB_STORE_ID), geen read-write-token.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json()) as HandleUploadPresignedBody;

  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (!pathname.startsWith("widget/")) throw new Error("Ongeldig pad");
        const validUntil = Date.now() + 10 * 60 * 1000;
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          validUntil,
          allowedContentTypes: FOTO_TYPES,
          maximumSizeInBytes: MAX_BYTES,
        });
        return {
          token,
          urlOptions: { validUntil, allowedContentTypes: FOTO_TYPES, maximumSizeInBytes: MAX_BYTES },
        };
      },
    });
    return NextResponse.json(result, { headers: CORS });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload mislukt" },
      { status: 400, headers: CORS },
    );
  }
}
