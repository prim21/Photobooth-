"use client";

import React from "react";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Camera, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AuthPage() {
  const router = useRouter();

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push("/layouts");
    } catch (err) {
      console.error("Login failed:", err);
      alert("Login failed, please check your Firebase config.");
    }
  };

  return (
    <div className="min-h-screen bg-deep-wine text-champagne font-body flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-dark-maroon p-12 rounded-3xl shadow-2xl border border-champagne/10 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-burgundy/40 blur-[100px] -z-10" />

        <div className="flex flex-col items-center text-center">
          <Link href="/" className="mb-12 flex items-center gap-2 hover:text-sand transition-colors opacity-60">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-[10px] tracking-[0.2em] uppercase">Back Home</span>
          </Link>
          
          <div className="bg-sand p-4 rounded-2xl mb-8 transform -rotate-6">
            <Camera className="w-10 h-10 text-deep-wine" />
          </div>
          
          <h1 className="text-4xl font-heading italic mb-4">Join the Studio</h1>
          <p className="text-champagne/60 text-sm mb-12">Log in to save your sessions and share with the community.</p>
          
          <button 
            onClick={handleGoogleLogin}
            className="w-full bg-champagne text-deep-wine py-4 rounded-full font-bold uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 hover:bg-white transition-all transform hover:-translate-y-1 shadow-xl"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            Continue with Google
          </button>
          
          <div className="mt-8 flex items-center gap-4 w-full opacity-20">
            <div className="h-[1px] bg-champagne flex-1" />
            <span className="text-[10px] uppercase font-bold tracking-widest">or</span>
            <div className="h-[1px] bg-champagne flex-1" />
          </div>
          
          <p className="mt-8 text-[10px] tracking-widest uppercase opacity-40">More options coming soon</p>
        </div>
      </div>
    </div>
  );
}
