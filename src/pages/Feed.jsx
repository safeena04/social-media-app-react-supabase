import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchPosts, deletePost as apiDelete } from "../services/postService";
import { useNavigate } from "react-router-dom";

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const nav = useNavigate();

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data, error } = await fetchPosts(100);
    if (error) {
      console.error(error);
      setPosts([]);
      return;
    }
    setPosts(data || []);
  }

  async function removePost(id) {
    await apiDelete(id);
    load();
  }

  return (
    <div style={{ padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Dashboard</h2>
        <div>
          <button onClick={() => nav("/post/new")}>Add post</button>
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        {posts.length === 0 && <div>No posts found</div>}
        {posts.map(p => (
          <div key={p.id} style={{ border: "1px solid #ddd", padding: 8, marginTop: 8 }}>
            <div><strong>{p.profiles?.name || p.profiles?.username || "Unknown"}</strong></div>
            <div style={{ marginTop: 6 }}>{p.content}</div>
            {p.media_url && (
              <div style={{ marginTop: 6 }}>
                {p.media_type?.startsWith("image") ? (
                  <img src={p.media_url} alt="media" style={{ maxWidth: 300 }} />
                ) : (
                  <video src={p.media_url} controls style={{ maxWidth: 300 }} />
                )}
              </div>
            )}
            <div style={{ marginTop: 8 }}>
              {p.user_id === user?.id && (
                <>
                  <button onClick={() => nav(`/post/${p.id}/edit`)} style={{ marginRight: 8 }}>Edit</button>
                  <button onClick={() => removePost(p.id)}>Delete</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
