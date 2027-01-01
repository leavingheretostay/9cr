import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) return json({ error: "Storage access is not configured." }, 503);

  let imageIds: string[];
  try {
    const body = await request.json();
    const supplied = Array.isArray(body.imageIds) ? body.imageIds : [body.imageId];
    if (!supplied.length || supplied.length > 20 || supplied.some((id: unknown) =>
      typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)
    )) {
      return json({ error: "Provide between 1 and 20 valid image IDs." }, 400);
    }
    imageIds = [...new Set(supplied as string[])];
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: images, error } = await admin
    .from("museum_images")
    .select("id, storage_path, museum_collections!inner(status)")
    .in("id", imageIds)
    .eq("moderation_status", "approved")
    .eq("museum_collections.status", "published");

  if (error || !images) return json({ error: "Images could not be found." }, 404);

  const urls: Record<string, string> = {};
  for (const image of images) {
    const { data: signed, error: signError } = await admin.storage
      .from("museum-images")
      .createSignedUrl(image.storage_path, 1800);
    if (!signError && signed?.signedUrl) urls[image.id] = signed.signedUrl;
  }

  return json({ urls, expiresIn: 1800 });
});
