// app/page.jsx
'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";
import NGOCard from "../components/NgoCard";
import toast from "react-hot-toast";

export default function Home() {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push("/login");
      return;
    }

    if (currentUser) {
      fetchPendingNGOs();
    }
  }, [currentUser, authLoading, router]);

  const fetchPendingNGOs = async () => {
    setLoading(true);
    try {
      // Fetch all NGOs first
      const q = query(collection(db, "ngo"));
      
      const querySnapshot = await getDocs(q);
      const ngosList = querySnapshot.docs.map(doc => ({
        ...doc.data(),
        ngoId: doc.id
      }));
      
      // Filter locally to avoid Firestore missing-field issues with inequality operators
      // We consider an NGO pending if isVerified is "pending", false, or undefined/null
      const pendingNgos = ngosList.filter(ngo => 
        ngo.isVerified === "pending" || 
        ngo.isVerified === false || 
        ngo.isVerified === undefined || 
        ngo.isVerified === null
      );
      
      setNgos(pendingNgos);
    } catch (error) {
      console.error("Error fetching NGOs:", error);
      toast.error("Failed to fetch pending NGOs");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-500 opacity-10 rounded-2xl blur-xl"></div>
        <div className="relative bg-white/60 backdrop-blur-sm border border-slate-200 shadow-sm rounded-2xl p-8">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Pending NGO Approvals</h1>
          <p className="mt-2 text-base text-slate-500">
            Review and approve or reject NGO registration requests efficiently.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-t-2 border-primary-500 animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-r-2 border-primary-400 animate-spin animation-delay-150"></div>
          </div>
        </div>
      ) : ngos.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {ngos.map((ngo) => (
            <NGOCard 
              key={ngo.ngoId} 
              ngo={ngo} 
              refreshData={fetchPendingNGOs} 
            />
          ))}
        </div>
      ) : (
        <div className="bg-white/50 backdrop-blur-sm border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <div className="mx-auto h-16 w-16 text-slate-400 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900">All caught up!</h3>
          <p className="mt-1 text-slate-500">No pending NGO approvals found.</p>
        </div>
      )}
    </div>
  );
}