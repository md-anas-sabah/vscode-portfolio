import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthUser } from "@/lib/supabase/server";
import { isAdminUser } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  id: z.string().uuid(),
  isRead: z.boolean(),
});

async function requireAdmin() {
  const user = await getAuthUser();
  if (!user) return { error: NextResponse.json({ error: "Sign in first." }, { status: 401 }) };
  if (!(await isAdminUser(user))) {
    return { error: NextResponse.json({ error: "Forbidden." }, { status: 403 }) };
  }
  const admin = createAdminClient();
  if (!admin) {
    return { error: NextResponse.json({ error: "Supabase isn't configured." }, { status: 503 }) };
  }
  return { admin };
}


/** Lists contact messages, newest first (admin only). */
export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { admin } = auth;

  const { data, error } = await admin!
    .from("contact_messages")
    .select("id, name, email, message, is_read, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error || !data) {
    return NextResponse.json({ error: "Could not load messages." }, { status: 500 });
  }

  const messages = (
    data as {
      id: string;
      name: string;
      email: string;
      message: string;
      is_read: boolean;
      created_at: string;
    }[]
  ).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    isRead: row.is_read,
    createdAt: row.created_at,
  }));

  return NextResponse.json({ messages });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { admin } = auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input." }, { status: 422 });

  const { error } = await admin!
    .from("contact_messages")
    .update({ is_read: parsed.data.isRead })
    .eq("id", parsed.data.id);
  if (error) return NextResponse.json({ error: "Could not update message." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const { admin } = auth;

  const id = new URL(request.url).searchParams.get("id");
  if (!id || !z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  }

  const { error } = await admin!.from("contact_messages").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Could not delete message." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
