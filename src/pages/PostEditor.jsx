import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { uploadMedia, createPost, fetchPostById, updatePost } from "../services/postService";
import { useAuth } from "../context/AuthContext";

export default function PostEditor({ editMode }) {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);

  useEffect(() => {
    if (editMode && id) {
      (async () => {
        const { data } = await fetchPostById(id);
        if (data) {
          setText(data.content);
          setMediaPreview(data.media_url || null);
          setMediaType(data.media_type || null);
        }
      })();
    }
  }, [editMode, id]);

  function onFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setMediaType(f.type);
    const url = URL.createObjectURL(f);
    setMediaPreview(url);
  }

  async function save() {
    let media_url = mediaPreview;
    if (file) {
      const { publicURL, error, path } = await uploadMedia(file);
      if (error) {
        alert("Upload failed");
        return;
      }
      media_url = publicURL;
    }

    if (editMode && id) {
      await updatePost(id, { content: text, media_url, media_type: mediaType });
    } else {
      await createPost({ user_id: user.id, content: text, media_url, media_type: mediaType });
    }
    nav("/dashboard");
  }

  return (
    <div style={{ padding: 12 }}>
      <h2>{editMode ? "Edit Post" : "New Post"}</h2>
      <div>
        <textarea rows={6} value={text} onChange={e => setText(e.target.value)} style={{ width: "100%" }} />
      </div>
      <div style={{ marginTop: 8 }}>
        <input type="file" accept="image/*,video/*" onChange={onFile} />
        {mediaPreview && (mediaType && mediaType.startsWith("image") ? <img src={mediaPreview} alt="preview" style={{ maxWidth: 300 }} /> : <video src={mediaPreview} controls style={{ maxWidth: 300 }} />)}
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={save}>Save</button>
        <button onClick={() => nav("/dashboard")} style={{ marginLeft: 8 }}>Cancel</button>
      </div>
    </div>
  );
}
