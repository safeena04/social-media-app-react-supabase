// src/services/postService.js
import { supabase } from "../supabaseClient";

const BUCKET = "posts";

export async function uploadMedia(file) {
  if (!file) return { error: "No file" };

  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { data, error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { error: uploadError };
  }

  // get public URL
  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
  return { publicURL: urlData.publicUrl, path: filePath };
}

export async function createPost({ user_id, content, media_url = null, media_type = null }) {
  const { data, error } = await supabase
    .from("posts")
    .insert([{ user_id, content, media_url, media_type }])
    .select()
    .single();
  return { data, error };
}

export async function fetchPosts(limit = 100) {
  const { data, error } = await supabase
    .from("posts")
    .select("*, profiles:profiles(id, username, name, avatar_url)")
    .order("created_at", { ascending: false })
    .limit(limit);
  return { data, error };
}

export async function fetchPostById(id) {
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).single();
  return { data, error };
}

export async function updatePost(id, updates = {}) {
  const { data, error } = await supabase.from("posts").update(updates).eq("id", id).select().single();
  return { data, error };
}

export async function deletePost(id) {
  const { data, error } = await supabase.from("posts").delete().eq("id", id);
  return { data, error };
}
