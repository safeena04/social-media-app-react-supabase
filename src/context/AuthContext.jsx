// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); // supabase auth session
  const [user, setUser] = useState(null); // auth.user
  const [profile, setProfile] = useState(null); // row from profiles table
  const [loading, setLoading] = useState(true);

  // on mount, restore session
  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setSession(session);
        setUser(session.user);
        await fetchProfile(session.user.id);
      }
      setLoading(false);
    }
    init();

    // subscribe to auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, sess) => {
      if (sess?.user) {
        setSession(sess);
        setUser(sess.user);
        fetchProfile(sess.user.id);
      } else {
        setSession(null);
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  async function fetchProfile(uid) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", uid)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 or 0 may be returned when no rows — ignore here
      console.error("fetchProfile error", error);
      setProfile(null);
      return null;
    }
    setProfile(data || null);
    return data || null;
  }

  // Sign up (register) — creates user in Auth and a profiles row
  async function signUp({ email, password, name, username }) {
    // create auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, username }
      }
    });

    if (error) {
      return { error };
    }

    // NOTE: user may need to confirm email depending on settings.
    // create profile row for this user id (if possible)
    // supabase returns data.user in data?.user for some versions; check
    const authUser = data.user ?? data;
    if (authUser) {
      try {
        await supabase.from("profiles").insert({
          id: authUser.id,
          username: username ?? null,
          name: name ?? null
        });
      } catch (e) {
        // ignore insert error (may be inserted by trigger)
      }
    }

    return { data };
  }

  // Sign in (email/password)
  async function signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) return { error };
    // data contains session.user
    const uid = data.user?.id;
    if (uid) await fetchProfile(uid);
    setSession(data.session ?? null);
    setUser(data.user ?? null);
    return { data };
  }

  async function signOut() {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
  }

  // update profile row
  async function updateProfile(updates = {}) {
    if (!user) return { error: "Not authenticated" };
    const payload = { ...updates };
    // update profiles row
    const { data, error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, ...payload }, { returning: "representation" })
      .select()
      .single();
    if (error) return { error };
    setProfile(data);
    return { data };
  }

  const value = {
    session,
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    updateProfile,
    fetchProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
