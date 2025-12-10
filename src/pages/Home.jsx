// src/pages/Home.jsx
import { useAuth } from "../context/AuthContext";


export default function Home() {
  const { user } = useAuth();
 const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  return (
    <div>
      <h1>Welcome to Social Media</h1>

      <p>Simple demo app. Use the links at top-right to navigate.</p>

      
    </div>
  );
}
