import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { isAutoSyncDue, syncYouTubeChannel } from "@/lib/youtubeSync";
import { getVideoSyncState } from "@/lib/videosStore";

export const dynamic = "force-dynamic";

function isAuthorizedCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const authHeader = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  if (authHeader.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(authHeader), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const hasCronSecret = Boolean(process.env.CRON_SECRET);
  const authorized = isAuthorizedCron(request);

  if (hasCronSecret && !authorized) {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
  }

  if (!hasCronSecret && process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { success: false, message: "CRON_SECRET is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const force = authorized && searchParams.get("force") === "true";

  const syncState = getVideoSyncState();
  if (!force && !syncState.autoSync.enabled) {
    return NextResponse.json({
      success: true,
      skipped: true,
      message: "Automatic YouTube sync is currently paused.",
      autoSync: syncState.autoSync,
    });
  }

  if (!force && !isAutoSyncDue()) {
    return NextResponse.json({
      success: true,
      skipped: true,
      message: "YouTube auto-sync is not due yet.",
      autoSync: syncState.autoSync,
    });
  }

  const result = await syncYouTubeChannel({
    trigger: "cron",
    syncShorts: syncState.autoSync.syncShorts ?? true,
  });

  return NextResponse.json(
    {
      success: result.success,
      message: result.message,
      checkedCount: result.checkedCount,
      newVideosCount: result.newVideosCount,
      updatedVideosCount: result.updatedVideosCount,
      totalFound: result.totalFound,
      stats: result.stats,
      autoSync: result.autoSync,
    },
    { status: result.statusCode }
  );
}
