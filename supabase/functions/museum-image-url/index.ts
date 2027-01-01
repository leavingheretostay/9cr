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

  let imageId: string;
  try {
    const body = await request.json();
    if (typeof body.imageId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.imageId)) {
      return json({ error: "A valid imageId is required." }, 400);
    }
    imageId = body.imageId;
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: image, error } = await admin
    .from("museum_images")
    .select("storage_path, museum_collections!inner(status)")
    .eq("id", imageId)
    .eq("moderation_status", "approved")
    .eq("museum_collections.status", "published")
    .single();

  if (error || !image) return json({ error: "Image not found." }, 404);

  const { data: signed, error: signError } = await admin.storage
    .from("museum-images")
    .createSignedUrl(image.storage_path, 300);

  if (signError || !signed?.signedUrl) return json({ error: "Could not prepare image." }, 500);
  return json({ url: signed.signedUrl, expiresIn: 300 });
});
