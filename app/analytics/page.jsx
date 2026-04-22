'use client';

import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip 
} from "recharts";
import { 
  ArrowUpRight, Clock, Users
} from "lucide-react";
import Link from "next/link";

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  });
  const [recentPending, setRecentPending] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const ngoSnapshot = await getDocs(collection(db, "ngo"));
      
      let total = 0;
      let approved = 0;
      let pending = 0;
      let rejected = 0;
      
      const categoryCount = {};
      const pendingList = [];

      ngoSnapshot.forEach((doc) => {
        const data = doc.data();
        total++;
        
        // Status logic matches app/page.jsx
        if (data.isVerified === "verified" || data.isVerified === true) {
          approved++;
        } else if (data.isVerified === "rejected") {
          rejected++;
        } else {
          pending++;
          pendingList.push({ id: doc.id, ...data });
        }

        // Category count
        if (data.categories && Array.isArray(data.categories)) {
          data.categories.forEach(cat => {
            categoryCount[cat] = (categoryCount[cat] || 0) + 1;
          });
        }
      });

      // Format category data
      const formattedCategoryData = Object.keys(categoryCount).map(key => ({
        name: key,
        value: categoryCount[key]
      })).sort((a, b) => b.value - a.value).slice(0, 5);

      // Sort pending list by whatever logic, here just taking first 5
      const recent = pendingList.slice(0, 5);

      setStats({ total, approved, pending, rejected });
      setCategoryData(formattedCategoryData);
      setRecentPending(recent);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      setLoading(false);
    }
  };

  const TopCard = ({ title, value, subtitle, isDark }) => (
    <div className={`p-6 rounded-3xl relative overflow-hidden ${isDark ? 'bg-[#14532d] text-white' : 'bg-white text-slate-800 shadow-sm border border-slate-100'}`}>
      <div className="flex justify-between items-start mb-6">
        <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</p>
        <button className={`h-8 w-8 rounded-full flex items-center justify-center border ${isDark ? 'border-white/30 text-white hover:bg-white/10' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
      <h3 className="text-5xl font-medium mb-4">{value}</h3>
      <p className={`text-xs flex items-center gap-2 ${isDark ? 'text-[#86efac]' : 'text-slate-400'}`}>
        {subtitle}
      </p>
    </div>
  );

  const COLORS = ['#1fc276', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return <div className="p-8 text-slate-500">Loading Dashboard Data...</div>;
  }

  return (
    <div className="pt-2 pb-8">
      {/* Header Texts */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-500 text-sm">Review, verify, and approve NGO registrations seamlessly.</p>
      </div>

      {/* Top Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-5">
        <TopCard title="Total NGOs" value={stats.total} subtitle="Registered on platform" isDark={true} />
        <TopCard title="Approved NGOs" value={stats.approved} subtitle="Currently active" isDark={false} />
        <TopCard title="Pending NGOs" value={stats.pending} subtitle="Waiting for review" isDark={false} />
        <TopCard title="Rejected Apps" value={stats.rejected} subtitle="Did not pass review" isDark={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Recent Pending NGOs List */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Pending Reviews</h3>
            <Link href="/" className="text-xs font-medium text-[#1fc276] hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-4 flex-1">
            {recentPending.length > 0 ? recentPending.map((ngo, i) => (
              <div key={ngo.id || i} className="flex items-center justify-between p-3 rounded-2xl border border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{ngo.ngoName || "Unnamed NGO"}</p>
                    <p className="text-xs text-slate-400">{ngo.email}</p>
                  </div>
                </div>
                <Link href="/">
                  <button className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-medium rounded-xl transition-colors">
                    Review
                  </button>
                </Link>
              </div>
            )) : (
              <div className="text-slate-400 text-sm py-4">No pending NGOs to review.</div>
            )}
          </div>
        </div>

        {/* Approval Progress (Half Donut) */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center relative overflow-hidden">
          <h3 className="font-bold text-slate-800 absolute top-6 left-6">Approval Progress</h3>
          
          <div className="relative w-48 h-48 mt-8 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              {/* Background track */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="15" strokeDasharray="125 125" />
              {/* Foreground progress */}
              <circle cx="50" cy="50" r="40" fill="none" stroke="#14532d" strokeWidth="15" strokeDasharray={`${(stats.approved / Math.max(1, stats.total)) * 125} 125`} strokeLinecap="round" />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-4xl font-bold text-slate-900">{Math.round((stats.approved / Math.max(1, stats.total)) * 100)}%</span>
              <span className="text-xs text-slate-400">Verified</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-[#14532d]" /><span className="text-xs text-slate-500">Verified</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-slate-200" /><span className="text-xs text-slate-500">Pending</span></div>
          </div>
        </div>

        {/* Top Categories */}
        {categoryData.length > 0 && (
          <div className="lg:col-span-3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col mt-2">
            <div className="flex items-center gap-2 mb-6">
              <Users className="h-5 w-5 text-slate-400" />
              <h3 className="text-lg font-bold text-slate-800">NGO Categories Breakdown</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col justify-center space-y-4">
                {categoryData.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                      <span className="text-slate-600 font-medium">{entry.name}</span>
                    </div>
                    <span className="font-bold text-slate-900 bg-slate-50 px-3 py-1 rounded-lg">{entry.value} NGOs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
