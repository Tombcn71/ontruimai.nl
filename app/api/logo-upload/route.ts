import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { NextResponse } from "next/server";
import { requireAdminCompany } from "@/lib/current-company";

export const runtime = "nodejs";

const LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 15 * 1024 * 1024;

/**
 * Presigned upload-link voor het logo: de browser stuurt het bestand rechtstreeks
 * naar Vercel Blob. Ondertekend via Vercel OIDC (BLOB_STORE_ID).
 */
export async function POST(request: Request): Promise<NextResponse> {
  const company = await requireAdminCompany();
  const body = (await request.json()) as HandleUploadPresignedBody;

  try {
    const result = await handleUploadPresigned({
      body,
      request,
      getSignedToken: async (pathname) => {
        if (!pathname.startsWith(`logos/${company.id}/`)) throw new Error("Ongeldig pad");
        const validUntil = Date.now() + 10 * 60 * 1000;
        const token = await issueSignedToken({
          pathname,
          operations: ["put"],
          validUntil,
          allowedContentTypes: LOGO_TYPES,
          maximumSizeInBytes: MAX_BYTES,
        });
        return {
          token,
          urlOptions: { validUntil, allowedContentTypes: LOGO_TYPES, maximumSizeInBytes: MAX_BYTES },
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Upload mislukt" }, { status: 400 });
  }
}
