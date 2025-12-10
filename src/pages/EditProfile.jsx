import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";

export default function EditProfile() {
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const { data: user } = await supabase.auth.getUser();
    const userId = user?.user?.id;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error) console.log(error);
    else {
      setProfile(data);
      setUsername(data.username);
      setName(data.name);
      setPreview(data.avatar_url);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const uploadAvatar = async (userId, file) => {
    if (!file) return null;

    const fileExt = file.name.split(".").pop();
    const fileName = `${userId}.${fileExt}`;
    const filePath = `avatars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, {
        upsert: true,
      });

    if (uploadError) {
      console.log(uploadError);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("avatars")
      .getPublicUrl(filePath);

    return urlData.publicUrl;
  };

  const save = async () => {
    setLoading(true);

    const { data: user } = await supabase.auth.getUser();
    const userId = user?.user?.id;

    let avatarUrl = profile?.avatar_url;

    if (avatar) {
      avatarUrl = await uploadAvatar(userId, avatar);
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        username,
        name,
        avatar_url: avatarUrl,
      })
      .eq("id", userId);

    if (error) {
      alert("Update failed");
      console.error(error);
    } else {
      alert("Profile updated!");
    }

    setLoading(false);
  };

  return (
    <div>
      <h1>Edit Profile</h1>

      <img
        src={preview || "/default-avatar.png"}
        alt="avatar"
        width="120"
        height="120"
        style={{ borderRadius: "50%" }}
      />

      <input type="file" onChange={handleFileChange} />

      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
      />

      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Name"
      />

      <button onClick={save} disabled={loading}>
        {loading ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
