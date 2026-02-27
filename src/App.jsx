import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import RequireAuth from "./components/RequireAuth";
import { getSessionUser, signOut } from "./lib/api";
import { supabase } from "./lib/supabase";
import AdminPage from "./pages/AdminPage";
import FeedPage from "./pages/FeedPage";
import HomePage from "./pages/HomePage";
import NewPostPage from "./pages/NewPostPage";
import PostDetailsPage from "./pages/PostDetailsPage";
import SignInPage from "./pages/SignInPage";

export default function App() {
  const [user, setUser] = useState(null);

  async function refreshUser() {
    try { setUser((await getSessionUser()) || null); } catch { setUser(null); }
  }

  useEffect(() => {
    refreshUser();
    const { data } = supabase.auth.onAuthStateChange(() => {
      refreshUser();
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut() {
    await signOut();
    setUser(null);
  }

  return (
    <Layout user={user} onSignOut={handleSignOut}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signin" element={<SignInPage onAuthSuccess={refreshUser} />} />
        <Route path="/free-food" element={<FeedPage type="FREE_FOOD" />} />
        <Route path="/cheap-food" element={<FeedPage type="CHEAP_FOOD" />} />
        <Route path="/posts/:id" element={<PostDetailsPage user={user} />} />
        <Route path="/new-post" element={<RequireAuth user={user}><NewPostPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth user={user}><AdminPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
