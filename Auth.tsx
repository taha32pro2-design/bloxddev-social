import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, User, AlertCircle } from "lucide-react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";
import { auth, db } from "../firebase";
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user document exists, if not create it
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          displayName: user.displayName || "New Player",
          email: user.email,
          photoURL: user.photoURL || `https://picsum.photos/seed/${user.uid}/400/400`,
          level: 1,
          role: (user.email === 'mt0639180@gmail.com' || user.email === 'taha32pro1@gmail.com' || user.email === 'taha32pro2@gmail.com') ? "admin" : "user",
          bio: "New player in the ecosystem.",
          followerCount: 0,
          followingCount: 0,
          createdAt: serverTimestamp()
        });
      }
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      setError("Failed to sign in with Google. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuggestion("");
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        if (!email.includes("@gmail.com")) {
          setError("Please use a valid Gmail address.");
          setLoading(false);
          return;
        }
        
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        await updateProfile(user, { displayName: name });
        
        // Create user document in Firestore
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          displayName: name,
          email: email,
          photoURL: `https://picsum.photos/seed/${user.uid}/400/400`,
          level: 1,
          role: (email === 'mt0639180@gmail.com' || email === 'taha32pro1@gmail.com' || email === 'taha32pro2@gmail.com') ? "admin" : "user",
          bio: "New player in the ecosystem.",
          followerCount: 0,
          followingCount: 0,
          createdAt: serverTimestamp()
        });
      }
    } catch (err: any) {
      console.error("Auth Error:", err);
      if (err.code === "auth/operation-not-allowed") {
        setError("Email/Password login is not enabled.");
        setSuggestion("Please enable 'Email/Password' in the Firebase Console under Authentication > Sign-in method, or use Google Sign-In below.");
      } else if (err.code === "auth/wrong-password") {
        setError("Invalid password.");
        setSuggestion("Try another account or make a new password if you forgot it.");
      } else if (err.code === "auth/user-not-found") {
        setError("Account not found.");
        setSuggestion("Please create an account if you don't have one.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("Email already in use.");
        setSuggestion("Try logging in instead.");
      } else {
        setError(err.message || "An error occurred during authentication.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-4 grid-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-paper border border-line p-8 rounded-3xl shadow-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tighter text-brand">BD</h1>
          <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
            {isLogin ? "Welcome Back" : "Join the Ecosystem"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Display Name (e.g. BloxdDev)"
                className="w-full bg-zinc-900 border border-line rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand transition-colors font-sans"
                required
                disabled={loading}
              />
            </div>
          )}

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Gmail Address"
              className="w-full bg-zinc-900 border border-line rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand transition-colors font-sans"
              required
              disabled={loading}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-zinc-900 border border-line rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand transition-colors font-sans"
              required
              disabled={loading}
            />
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/50 p-4 rounded-xl flex gap-3 text-red-500 text-sm"
            >
              <AlertCircle className="shrink-0" size={18} />
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
                {suggestion && <p className="mt-1 text-xs opacity-80 italic">{suggestion}</p>}
              </div>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand text-ink py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? "Processing..." : (isLogin ? "Login to Dashboard" : "Create Online Account")}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-line"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-paper px-2 text-zinc-500 font-mono">Or continue with</span>
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full bg-zinc-900 border border-line text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all disabled:opacity-50"
        >
          <img src="https://www.gstatic.com/firebase/anonymous-scan.png" alt="" className="w-5 h-5 invert" />
          Sign in with Google
        </button>

        <div className="text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            disabled={loading}
            className="text-zinc-500 hover:text-brand text-xs font-mono uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
