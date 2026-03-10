import { supabase } from "./supabase";

export async function getSessionUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signUp(email, password, fullName) {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName
      }
    }
  });
  if (error) throw error;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function fetchPosts({ type, state, district, city, includePending = false }) {
  let query = supabase
    .from("posts")
    .select("*")
    .eq("type", type)
    .order("created_at", { ascending: false });

  if (!includePending) query = query.eq("status", "approved");
  if (state) query = query.eq("state", state);
  if (district) query = query.eq("district", district);
  if (city) query = query.eq("city", city);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchPostById(postId) {
  const { data, error } = await supabase.from("posts").select("*").eq("id", postId).single();
  if (error) throw error;
  return data;
}

export async function createPost(payload) {
  const user = await getSessionUser();
  if (!user) throw new Error("Please sign in first");
  const { data, error } = await supabase
    .from("posts")
    .insert({ ...payload, user_id: user.id })
    .select("id")
    .single();
  if (error) throw error;
  return data?.id;
}

export async function uploadImageToCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary env vars missing. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);

  const resp = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data?.error?.message || "Image upload failed");
  }

  return data.secure_url;
}

export async function createPostContact(postId, mobileNumber) {
  const user = await getSessionUser();
  if (!user) throw new Error("Please sign in first");
  const { error } = await supabase.from("post_contacts").insert({
    post_id: postId,
    user_id: user.id,
    mobile_number: mobileNumber
  });
  if (error) {
    if (error.code === "42P01") {
      throw new Error("Database update required. Run the new SQL for post_contacts table.");
    }
    throw error;
  }
}

export async function fetchComments(postId) {
  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function addComment(postId, content) {
  const user = await getSessionUser();
  if (!user) throw new Error("Please sign in first");
  const { error } = await supabase.from("comments").insert({ post_id: postId, user_id: user.id, content });
  if (error) throw error;
}

export async function votePost(postId, voteType) {
  const user = await getSessionUser();
  if (!user) throw new Error("Please sign in first");
  const { error } = await supabase.from("votes").upsert(
    { post_id: postId, user_id: user.id, vote_type: voteType },
    { onConflict: "post_id,user_id" }
  );
  if (error) throw error;
}

export async function getVoteSummary(postId) {
  const { data, error } = await supabase.from("votes").select("vote_type").eq("post_id", postId);
  if (error) throw error;
  const up = data.filter((v) => v.vote_type === "up").length;
  const down = data.filter((v) => v.vote_type === "down").length;
  return { up, down, score: up - down };
}

export async function updatePostStatus(postId, status) {
  const { error } = await supabase.from("posts").update({ status }).eq("id", postId);
  if (error) throw error;
}

export async function isAdmin() {
  const user = await getSessionUser();
  if (!user) return false;
  const { data, error } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (error) return false;
  return data?.role === "admin";
}

export async function fetchPostContactsMap(postIds) {
  if (!postIds?.length) return {};
  const { data, error } = await supabase
    .from("post_contacts")
    .select("post_id,mobile_number")
    .in("post_id", postIds);
  if (error) {
    if (error.code === "42P01") return {};
    throw error;
  }
  return (data || []).reduce((acc, row) => {
    acc[row.post_id] = row.mobile_number;
    return acc;
  }, {});
}
