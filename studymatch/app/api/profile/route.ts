import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to load your profile." }, { status: 401 });

    const { data, error } = await supabase
      .from("profiles")
      .select("profile, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Unable to load profile from Supabase:", error.message);
      return NextResponse.json({ error: "Profile storage is not ready. Apply the Supabase migration first." }, { status: 503 });
    }

    return NextResponse.json({ profile: data?.profile ?? null, updatedAt: data?.updated_at ?? null });
  } catch {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 3_000_000) return NextResponse.json({ error: "Profile data is too large." }, { status: 413 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid JSON profile." }, { status: 400 });
  }

  const profile = body && typeof body === "object" && "profile" in body
    ? (body as { profile: unknown }).profile
    : null;
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    return NextResponse.json({ error: "Profile data is required." }, { status: 400 });
  }
  const serialized = JSON.stringify(profile);
  if (new TextEncoder().encode(serialized).byteLength > 3_000_000) {
    return NextResponse.json({ error: "Profile data is too large." }, { status: 413 });
  }
  const name = (profile as { name?: unknown }).name;
  if (typeof name !== "string" || !name.trim() || name.trim().length > 60) {
    return NextResponse.json({ error: "Enter a valid profile name." }, { status: 400 });
  }

  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in to save your profile." }, { status: 401 });

    const { error } = await supabase.from("profiles").upsert({
      user_id: user.id,
      profile,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });

    if (error) {
      console.error("Unable to save profile to Supabase:", error.message);
      return NextResponse.json({ error: "Profile storage is not ready. Apply the Supabase migration first." }, { status: 503 });
    }

    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }
}
