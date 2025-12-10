import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Profile() {
  const { user, profile, updateProfile } = useAuth();
  const { id } = useParams();
  const [myPosts, setMyPosts] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", id || user.id)
        .order("created_at", { ascending: false });
      setMyPosts(data || []);
    }
    load();
  }, [id]);

  async function handleAvatar(e) {
    const f = e.target.files?.[0];
    if (!f) return;

    const { publicURL, path } = await (async () => {
      const { data, error } = await supabase.storage.from("posts").upload(`${user.id}/${Date.now()}_${f.name}`, f);
      if (error) {
        console.error(error);
        return { error };
      }
      const { data: urlData } = supabase.storage.from("posts").getPublicUrl(data.path);
      return { publicURL: urlData.publicUrl, path: data.path };
    })();

    if (publicURL) {
      await updateProfile({ avatar_url: publicURL });
    }
  }

  return (
    <div style={{ padding: 12 }}>
      <h2>Profile</h2>
      <div>
        {profile?.avatar_url ? <img src={profile.avatar_url} alt="avatar" style={{ maxWidth: 120 }} /> : <div>No avatar</div>}
        <div><strong>{profile?.name || profile?.username}</strong></div>
        <div><button onClick={() => nav("/post/new")}>Add Post</button> <button onClick={() => nav("/profile/edit")}>Edit Profile</button></div>
      </div>

      <div style={{ marginTop: 16 }}>
        <h3>My posts</h3>
        {myPosts.length === 0 && <div>No posts yet</div>}
        {myPosts.map(p => (
          <div key={p.id} style={{ border: "1px solid #ddd", padding: 8, marginTop: 8 }}>
            <div>{p.content}</div>
            {p.media_url && (p.media_type?.startsWith("image") ? <img src={p.media_url} alt="" style={{ maxWidth: 200 }} /> : <video src={p.media_url} controls style={{ maxWidth: 300 }} />)}
          </div>
        ))}
      </div>
    </div>
  );
}
