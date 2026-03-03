import { NextRequest, NextResponse } from "next/server";
import { db } from "./db";
import { workspaces } from "@replaykit/db";
import { eq } from "drizzle-orm";

type Workspace = typeof workspaces.$inferSelect;

/**
 * Authenticates an ingest API request via X-API-Key or Authorization: Bearer header.
 * Returns the workspace or a 401/403 NextResponse.
 */
export async function getWorkspaceFromApiKey(
  request: NextRequest,
): Promise<{ workspace: Workspace } | NextResponse> {
  let apiKey: string | null = null;

  const xApiKey = request.headers.get("x-api-key");
  if (xApiKey) {
    apiKey = xApiKey;
  } else {
    const auth = request.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) {
      apiKey = auth.slice(7);
    }
  }

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing API key. Use X-API-Key header or Authorization: Bearer <key>" },
      { status: 401 },
    );
  }

  const rows = await db
    .select()
    .from(workspaces)
    .where(eq(workspaces.apiKey, apiKey))
    .limit(1);

  if (rows.length === 0) {
    return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
  }

  return { workspace: rows[0] };
}

export function isNextResponse(v: unknown): v is NextResponse {
  return v instanceof NextResponse;
}
