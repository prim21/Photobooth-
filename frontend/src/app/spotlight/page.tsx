"use client";

import React, { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, limit, updateDoc, doc, increment } from "firebase/firestore";
import Link from "next/link";
import { SpotlightItem } from "@/types";
import { Heart, ArrowLeft, Camera, Share2, Download } from "lucide-react";

export default function SpotlightPage() {
  const [items, setItems] = useState<SpotlightItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const q = query(collection(db, "spotlight"), orderBy("createdAt", "desc"), limit(20));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SpotlightItem[];
      setItems(docs);
    } catch (err) {
      console.error("Error fetching spotlight:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleLike = async (itemId: string) => {
    try {
      // Optimistic update
      setItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, likes: (item.likes || 0) + 1 } : item
      ));

      await updateDoc(doc(db, "spotlight", itemId), {
        likes: increment(1)
      });
    } catch (err) {
      console.error("Error liking item:", err);
    }
  };

  return (
    <div className="min-h-screen bg-deep-wine text-champagne font-body p-8 md:p-16">
      <div className="max-w-6xl mx-auto">
        <header className="mb-16 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2 hover:text-sand transition-colors">
              <ArrowLeft className="w-5 h-5" />
              <span className="text-sm tracking-[0.2em] uppercase">Home</span>
            </Link>
            <h1 className="text-4xl md:text-6xl font-heading italic">Spotlight</h1>
            <p className="text-champagne/60 max-w-sm">Explore moments shared by our community.</p>
          </div>
          
          <Link href="/layouts">
            <button className="bg-sand text-deep-wine px-10 py-5 rounded-full font-bold uppercase tracking-widest hover:bg-white transition-all transform hover:scale-105 shadow-2xl flex items-center gap-3">
              <Camera className="w-5 h-5" />
              Take Yours
            </button>
          </Link>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[1/2.5] bg-dark-maroon animate-pulse rounded-lg" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 bg-dark-maroon/20 rounded-3xl border border-dashed border-champagne/10">
            <Share2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-xl opacity-40 italic">Nothing shared yet. Be the first!</p>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-8 space-y-8">
            {items.map((item) => (
              <div key={item.id} className="relative group break-inside-avoid">
                <div className="bg-beige p-3 shadow-2xl transform transition-transform duration-500 group-hover:-rotate-1">
                  <img 
                    src={item.imageUrl} 
                    alt={`By ${item.username}`} 
                    className="w-full h-auto cursor-pointer"
                    onClick={() => window.open(item.imageUrl, '_blank')}
                  />
                  
                  <div className="mt-4 flex justify-between items-center text-deep-wine">
                    <div className="flex flex-col">
                      <span className="text-xs uppercase tracking-tighter opacity-60">Posted by</span>
                      <span className="font-heading italic text-sm">{item.username}</span>
                    </div>
                    <button 
                      onClick={() => item.id && handleLike(item.id)}
                      className="flex items-center gap-1.5 hover:scale-110 transition-transform active:scale-95"
                    >
                      <Heart className={`w-5 h-5 fill-burgundy text-burgundy transition-colors`} />
                      <span className="font-bold text-sm tracking-tighter">{item.likes || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
