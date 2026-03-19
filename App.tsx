import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
import Layout from "./components/Layout";
import Feed from "./pages/Feed";
import Profile from "./pages/Profile";
import ResourceHub from "./pages/ResourceHub";
import InfoPage from "./pages/Info";
import UploadPage from "./pages/Upload";
import Notifications from "./pages/Notifications";
import LoadingScreen from "./components/LoadingScreen";
import Auth from "./components/Auth";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) return;

    const unsubscribeProfile = onSnapshot(doc(db, "users", user.uid), (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data());
      }
      setLoading(false);
    }, (error) => {
      console.error("Profile fetch error:", error);
      setLoading(false);
    });

    return () => unsubscribeProfile();
  }, [user]);

  if (loading) return <LoadingScreen />;

  if (!user) return <Auth />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout profile={profile} />}>
          <Route index element={<Feed profile={profile} />} />
          <Route path="profiles" element={<Profile profile={profile} />} />
          <Route path="profiles/:userId" element={<Profile profile={profile} />} />
          <Route path="upload" element={<UploadPage profile={profile} />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="info" element={<InfoPage />} />
          <Route path="me" element={<Profile profile={profile} isOwnProfile={true} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
