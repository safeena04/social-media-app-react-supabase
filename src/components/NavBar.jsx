import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, profile, signOut } = useAuth();

  return (
    <header style={{ padding: 10, display: "flex", justifyContent: "space-between" }}>
      <div>
   
      </div>

      <div>
        <Link to="/" style={{ marginRight: 8 }}>Home</Link>
        {!user && <Link to="/login" style={{ marginRight: 8 }}>Login</Link>}
        {!user && <Link to="/register" style={{ marginRight: 8 }}>Register</Link>}

        {user && (
          <>
            <Link to="/dashboard" style={{ marginRight: 8 }}>Dashboard</Link>
            <Link to={`/profile/${user.id}`} style={{ marginRight: 8 }}>
              {profile?.avatar_url ? <img src={profile.avatar_url} alt="avatar" width={28} style={{ borderRadius: 14 }} /> : "My Account"}
            </Link>
            <button onClick={signOut}>Logout</button>
          </>
        )}
      </div>
    </header>
  );
}
