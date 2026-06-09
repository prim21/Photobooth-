"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/firebase";
import { User, LogOut, Camera } from "lucide-react";

export default function Navbar() {
  const { user, loading } = useAuth();

  return (
    <nav className="fixed top-0 left-0 w-full z-50 flex justify-between items-center px-12 md:px-24 py-8 transition-colors">
      <Link href="/" className="text-[18px] font-bold tracking-[0.5em] uppercase transition-opacity hover:opacity-80 cursor-pointer font-heading text-[#F2D9A0]">
        Photobooth
      </Link>
    </nav>



  );
}
