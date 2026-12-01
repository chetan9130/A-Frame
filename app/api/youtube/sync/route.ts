import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { syncYouTubeChannel } from "@/lib/youtubeSync";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  let body: any = {};
  try {
    body = await request.json();
  } catch {}

  const result = await syncYouTubeChannel({
    pageToken: body?.pageToken || undefined,
    maxResults: body?.maxResults ? Number(body.maxResults) : 50,
    syncShorts: body?.syncShorts,
    trigger: "manual",
  });

  return NextResponse.json(
    {
      success: result.success,
      message: result.message,
      checkedCount: result.checkedCount,
      newVideosCount: result.newVideosCount,
      updatedVideosCount: result.updatedVideosCount,
      totalFound: result.totalFound,
      channelTotalVideos: result.channelTotalVideos,
      stats: result.stats,
      autoSync: result.autoSync,
      hasMore: result.hasMore,
      nextPageToken: result.nextPageToken,
    },
    { status: result.statusCode }
  );
}
