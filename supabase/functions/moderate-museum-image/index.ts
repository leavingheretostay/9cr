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

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const openAiKey = Deno.env.get("OPENAI_API_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey || !openAiKey) {
    return json({ error: "Museum moderation is not configured. Uploads remain unpublished." }, 503);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization) return json({ error: "Sign in required." }, 401);

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "Sign in required." }, 401);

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
  const { data: image, error: imageError } = await admin
    .from("museum_images")
    .select("id, owner_id, collection_id, storage_path, mime_type, byte_size")
    .eq("id", imageId)
    .eq("owner_id", authData.user.id)
    .single();

  if (imageError || !image) return json({ error: "Image not found." }, 404);
  if (image.byte_size > 8 * 1024 * 1024) return json({ error: "Image exceeds the 8 MB limit." }, 413);

  const { data: file, error: downloadError } = await admin.storage
    .from("museum-images")
    .download(image.storage_path);
  if (downloadError || !file) {
    await admin.from("museum_images").update({
      moderation_status: "review",
      moderation_reason: "Image could not be screened; manual review required.",
    }).eq("id", image.id);
    return json({ error: "Image could not be screened and has been held for review." }, 202);
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const dataUrl = `data:${image.mime_type};base64,${bytesToBase64(bytes)}`;
    const moderationResponse = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "omni-moderation-latest",
        input: [{ type: "image_url", image_url: { url: dataUrl } }],
      }),
    });

    if (!moderationResponse.ok) throw new Error(`Moderation provider returned ${moderationResponse.status}`);
    const result = await moderationResponse.json();
    const moderation = result?.results?.[0];
    if (!moderation || !moderation.categories || !moderation.category_scores) {
      throw new Error("Moderation response was incomplete");
    }

    const explicitSexualContent = moderation.categories.sexual === true;
    const flaggedOtherContent = moderation.flagged === true && !explicitSexualContent;
    const status = explicitSexualContent ? "rejected" : flaggedOtherContent ? "review" : "approved";
    const reason = explicitSexualContent
      ? "Explicit sexual content was detected."
      : flaggedOtherContent
        ? "Automated screening flagged this image for human review."
        : null;

    const { error: updateError } = await admin.from("museum_images").update({
      moderation_status: status,
      moderation_reason: reason,
      moderated_at: new Date().toISOString(),
    }).eq("id", image.id);
    if (updateError) throw updateError;

    if (status === "rejected") {
      const { data: collection } = await admin
        .from("museum_collections")
        .select("status")
        .eq("id", image.collection_id)
        .single();
      // A rejected addition should not take an already-published collection offline.
      if (collection && collection.status !== "published") {
        await admin.from("museum_collections").update({ status: "rejected" }).eq("id", image.collection_id);
      }
      return json({ status, message: "This image cannot be published in the Museum." });
    }

    if (status === "review") {
      return json({ status, message: "This image is held for review and is not publicly visible." }, 202);
    }

    const { data: remaining, error: remainingError } = await admin
      .from("museum_images")
      .select("id")
      .eq("collection_id", image.collection_id)
      .neq("moderation_status", "approved")
      .limit(1);
    if (remainingError) throw remainingError;

    if (!remaining?.length) {
      await admin.from("museum_collections")
        .update({ status: "published" })
        .eq("id", image.collection_id)
        .in("status", ["pending", "draft"]);
    }

    return json({ status, message: "Image passed the automated first-pass screen." });
  } catch {
    await admin.from("museum_images").update({
      moderation_status: "review",
      moderation_reason: "Screening did not complete; manual review required.",
      moderated_at: new Date().toISOString(),
    }).eq("id", image.id);
    return json({ status: "review", message: "Screening failed safely. The image remains unpublished." }, 202);
  }
});
