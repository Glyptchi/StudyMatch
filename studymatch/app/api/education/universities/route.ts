import { searchUniversities } from "@/lib/education-catalog";
import { isUniversityLevel } from "@/lib/education-options";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const level = params.get("level") ?? "";
  const query = (params.get("q") ?? "").trim();
  if (!isUniversityLevel(level) || query.length > 100) return Response.json({ error: "Invalid education level or university search." }, { status: 400 });
  return Response.json(searchUniversities(level, query), { headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
