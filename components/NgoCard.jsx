// components/NGOCard.jsx
'use client';

import { useState } from "react";
import { doc, updateDoc, collection, addDoc, getDocs, query, where, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  ChevronDown, 
  ChevronUp,
  FileText,
  CreditCard,
  Target,
  FileSearch
} from "lucide-react";

export default function NGOCard({ ngo, isApproved = false, refreshData }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionRemarks, setRejectionRemarks] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleApproval = async (e) => {
    e.stopPropagation();
    setIsProcessing(true);
    try {
      await updateDoc(doc(db, "ngo", ngo.ngoId), { isVerified: "verified" });

      const approvalQuery = query(collection(db, "approvals"), where("ngoId", "==", ngo.ngoId));
      const approvalSnapshot = await getDocs(approvalQuery);

      if (!approvalSnapshot.empty) {
        const approvalDocId = approvalSnapshot.docs[0].id;
        await updateDoc(doc(db, "approvals", approvalDocId), {
          approval: "verified",
          timestamp: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "approvals"), {
          ngoId: ngo.ngoId,
          approval: "verified",
          timestamp: serverTimestamp(),
        });
      }

      toast.success("NGO approved successfully");
      if (refreshData) refreshData();
    } catch (error) {
      console.error("Error updating NGO status:", error);
      toast.error("Failed to update NGO status");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectClick = (e) => {
    e.stopPropagation();
    setShowRejectModal(true);
  };

  const handleRejectCancel = () => {
    setShowRejectModal(false);
    setRejectionRemarks("");
  };

  const handleRejectConfirm = async () => {
    if (!rejectionRemarks.trim()) {
      toast.error("Please provide rejection remarks");
      return;
    }

    setIsProcessing(true);
    try {
      await updateDoc(doc(db, "ngo", ngo.ngoId), {
        isVerified: "rejected",
        rejectionRemarks: rejectionRemarks,
      });

      const approvalQuery = query(collection(db, "approvals"), where("ngoId", "==", ngo.ngoId));
      const approvalSnapshot = await getDocs(approvalQuery);

      if (!approvalSnapshot.empty) {
        const approvalDocId = approvalSnapshot.docs[0].id;
        await updateDoc(doc(db, "approvals", approvalDocId), {
          approval: "pending",
          remarks: rejectionRemarks,
          timestamp: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "approvals"), {
          ngoId: ngo.ngoId,
          approval: "pending",
          remarks: rejectionRemarks,
          timestamp: serverTimestamp(),
        });
      }

      toast.success("NGO rejected successfully");
      if (refreshData) refreshData();

      setShowRejectModal(false);
      setRejectionRemarks("");
    } catch (error) {
      console.error("Error updating NGO status:", error);
      toast.error("Failed to update NGO status");
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleExpand = () => setIsExpanded(!isExpanded);

  const statusColor = isApproved ? "text-primary-500 bg-primary-50 border-primary-200" : "text-amber-500 bg-amber-50 border-amber-200";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
    >
      {/* Header Section */}
      <div 
        className="p-6 cursor-pointer flex flex-col md:flex-row gap-4 md:items-center justify-between"
        onClick={toggleExpand}
      >
        <div className="flex items-start gap-4 flex-1">
          <div className="h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
            <Building2 className="h-6 w-6 text-slate-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight leading-none mb-2">
              {ngo.ngoName || "Unknown NGO"}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {ngo.district && ngo.state ? `${ngo.district}, ${ngo.state}` : (ngo.district || ngo.state || ngo.address || "Location unknown")}
              </span>
              <span className="text-slate-300">•</span>
              <span>Reg: {ngo.registrationNumber || "N/A"}</span>
              <span className="text-slate-300">•</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColor}`}>
                {isApproved ? "Approved" : "Pending"}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 self-end md:self-center mt-2 md:mt-0">
          {!isApproved && (
            <div className="flex space-x-2 mr-2">
              <button
                onClick={handleApproval}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white text-sm font-medium rounded-lg shadow-sm shadow-primary-500/20 disabled:opacity-50 transition-colors"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve
              </button>
              <button
                onClick={handleRejectClick}
                disabled={isProcessing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium rounded-lg disabled:opacity-50 transition-colors"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </button>
            </div>
          )}
          <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
            {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100"
          >
            <div className="p-6 bg-slate-50/50 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-6">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                    <Target className="h-4 w-4 text-primary-500" />
                    Mission & Vision
                  </h4>
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3">
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase mb-1">Mission</p>
                      <p className="text-sm text-slate-700 leading-relaxed">{ngo.mission || "Not provided"}</p>
                    </div>
                    <div className="h-px bg-slate-100"></div>
                    <div>
                      <p className="text-xs text-slate-400 font-medium uppercase mb-1">Vision</p>
                      <p className="text-sm text-slate-700 leading-relaxed">{ngo.vision || "Not provided"}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                    <Mail className="h-4 w-4 text-primary-500" />
                    Contact Information
                  </h4>
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Person</span>
                      <span className="text-slate-800">{ngo.name || "N/A"}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Email</span>
                      <a href={`mailto:${ngo.email}`} className="text-primary-600 hover:underline">{ngo.email || "N/A"}</a>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Phone</span>
                      <a href={`tel:${ngo.phone}`} className="text-primary-600 hover:underline">{ngo.phone || "N/A"}</a>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Address</span>
                      <span className="text-slate-800">{ngo.address || "N/A"}</span>
                    </div>
                    {ngo.website && (
                      <div className="flex items-start gap-3">
                        <span className="text-slate-400 font-medium w-24 shrink-0">Website</span>
                        <a href={ngo.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline break-all">
                          {ngo.website}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                    <FileSearch className="h-4 w-4 text-primary-500" />
                    Operational Details
                  </h4>
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Type</span>
                      <span className="text-slate-800">{ngo.type || ngo.displayType || "N/A"}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">PAN</span>
                      <span className="text-slate-800 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{ngo.pan || "N/A"}</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="text-slate-400 font-medium w-24 shrink-0">Categories</span>
                      <div className="flex flex-wrap gap-1.5">
                        {ngo.categories && ngo.categories.length > 0 ? (
                          ngo.categories.map((category, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                              {category}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">None specified</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {ngo.verificationDocuments && Object.keys(ngo.verificationDocuments).length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                      <FileText className="h-4 w-4 text-primary-500" />
                      Documents
                    </h4>
                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-100">
                      {Object.entries(ngo.verificationDocuments).map(([name, url]) => (
                        <div key={name} className="p-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <span className="text-sm font-medium text-slate-700 truncate mr-4">{name}</span>
                          <a 
                            href={url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors shrink-0"
                          >
                            View
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {ngo.donationsData?.bankTransferDetails && (
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wider">
                      <CreditCard className="h-4 w-4 text-primary-500" />
                      Bank Details
                    </h4>
                    <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Holder</span>
                        <span className="font-medium text-slate-900 text-right">{ngo.donationsData.bankTransferDetails.accountHolderName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Bank</span>
                        <span className="font-medium text-slate-900 text-right">{ngo.donationsData.bankTransferDetails.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">A/C No</span>
                        <span className="font-mono text-slate-900 text-right">{ngo.donationsData.bankTransferDetails.accountNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">IFSC</span>
                        <span className="font-mono text-slate-900 text-right">{ngo.donationsData.bankTransferDetails.ifscCode}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={handleRejectCancel}></div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
          >
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4 text-red-600">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <XCircle className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Reject Application</h3>
              </div>
              <p className="text-sm text-slate-500 mb-4">
                Please provide a reason for rejecting the application from <span className="font-semibold text-slate-700">{ngo.ngoName}</span>. This will be visible to them.
              </p>
              <textarea
                className="w-full px-4 py-3 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all resize-none h-32"
                value={rejectionRemarks}
                onChange={(e) => setRejectionRemarks(e.target.value)}
                autoFocus
                placeholder="E.g., Incomplete documentation..."
              />
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button 
                onClick={handleRejectCancel} 
                className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleRejectConfirm} 
                disabled={isProcessing || !rejectionRemarks.trim()} 
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:ring-4 focus:ring-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {isProcessing ? "Rejecting..." : "Confirm Rejection"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
