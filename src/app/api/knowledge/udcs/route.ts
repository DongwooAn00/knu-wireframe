import { loadUdcCatalog } from "@/lib/knowledge/knowledge-loader";

export const runtime = "nodejs";

export async function GET() {
  try {
    return Response.json({ udcs: await loadUdcCatalog() });
  } catch (error) {
    console.error("Failed to load UDC catalog", error);
    return Response.json(
      { error: "UDC 목록을 불러오지 못했습니다." },
      { status: 500 },
    );
  }
}
