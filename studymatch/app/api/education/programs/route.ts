import { getUniversityPrograms } from "@/lib/education-catalog";
import { isUniversityLevel } from "@/lib/education-options";

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const level = params.get("level") ?? "";
  const university = params.get("university") ?? "";
  if (!isUniversityLevel(level) || !/^[a-z0-9-]{1,20}$/i.test(university)) return Response.json({ error: "Invalid education level or university ID." }, { status: 400 });
  const programs = getUniversityPrograms(level, university);
  if (!programs) return Response.json({ error: "No universities found." }, { status: 404 });
  return Response.json(programs, { headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } });
}
