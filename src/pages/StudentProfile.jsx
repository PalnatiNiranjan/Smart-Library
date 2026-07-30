import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import axiosClient from "../api/axiosClient";
import {
  Mail,
  Phone,
  Building2,
  MapPin,
  GraduationCap,
  Hash,
  BookOpen,
  Heart,
  History,
  Star,
  Pencil,
  KeyRound,
  Camera,
} from "lucide-react";

const CARD = "bg-white rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.06)] p-6";

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 bg-cream/60 rounded-xl px-4 py-3.5 transition-colors duration-200 hover:bg-cream">
      <div className="w-9 h-9 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
        <Icon size={16} className="text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-medium mt-0.5 truncate">{value ?? "—"}</p>
      </div>
    </div>
  );
}

// Stat tile — value is optional; when not provided it shows a dash rather
// than a fabricated number. See note below the component for why these
// are currently empty.
function StatTile({ icon: Icon, label, value }) {
  return (
    <div className="text-center">
      <div className="w-11 h-11 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-2">
        <Icon size={18} className="text-primary" />
      </div>
      <p className="text-lg font-bold leading-none">{value ?? "—"}</p>
      <p className="text-[11px] text-gray-400 mt-1">{label}</p>
    </div>
  );
}

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosClient
      .get("/students/me")
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err?.message || "Failed to load profile"));
  }, []);

  if (error) return <p className="text-accent-red">{error}</p>;
  if (!profile) return <p className="text-gray-400">Loading...</p>;

  const infoFields = [
    { icon: Mail, label: "Email", value: profile.email },
    { icon: Phone, label: "Phone", value: profile.phone },
    { icon: Building2, label: "Department", value: profile.department },
    { icon: MapPin, label: "Address", value: profile.address },
    { icon: GraduationCap, label: "Year", value: profile.year },
    { icon: Hash, label: "Student ID", value: profile.studentId },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs text-gray-400 flex items-center gap-1.5">
          <span>🏠 Dashboard</span>
          <span className="text-gray-300">/</span>
          <span className="text-gray-500">Profile</span>
        </p>
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight mt-2">My Profile</h1>
      </div>

      {/* Large profile card */}
      <div className={CARD}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative shrink-0 mx-auto sm:mx-0">
            <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-2xl font-semibold">
              {profile.firstName?.[0]}
            </div>
            {/* Upload avatar — visual only for now: no avatar-upload endpoint
                exists yet, so this doesn't do anything on click. Wire it up
                once there's a real PUT/POST endpoint for it. */}
            <button
              type="button"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white shadow-md border border-gray-100 flex items-center justify-center text-gray-400 hover:text-primary transition-colors duration-200"
              aria-label="Upload avatar"
              title="Not wired up yet — no upload endpoint"
            >
              <Camera size={13} />
            </button>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-xl font-bold">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-sm text-gray-400 mt-1">
              {profile.department || "—"}
              {profile.year ? ` · Year ${profile.year}` : ""}
            </p>
          </div>

          <div className="flex gap-2 justify-center sm:justify-end shrink-0">
            {/* Both buttons are visual-only placeholders — no edit-profile or
                change-password endpoints exist in this codebase yet. Tell me
                the endpoint shape when you have them and I'll wire these up
                for real instead of leaving them inert. */}
            <button
              type="button"
              className="flex items-center gap-1.5 border border-gray-200 hover:border-primary hover:text-primary text-gray-500 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors duration-200"
              title="Not wired up yet — no update-profile endpoint"
            >
              <Pencil size={13} /> Edit Profile
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 border border-gray-200 hover:border-primary hover:text-primary text-gray-500 text-xs font-medium px-3.5 py-2 rounded-lg transition-colors duration-200"
              title="Not wired up yet — no change-password endpoint"
            >
              <KeyRound size={13} /> Change Password
            </button>
          </div>
        </div>

        {/* Stats — intentionally show "—" rather than invented numbers.
            /students/me doesn't return borrowed/wishlist/history counts or
            reward points. Real values would need extra GET calls (e.g.
            /issues/my-history, which already exists and is used on the
            dashboard) — say the word and I'll wire these up for real. */}
        <div className="grid grid-cols-4 gap-3 mt-6 pt-6 border-t border-gray-100">
          <StatTile icon={BookOpen} label="Borrowed Books" />
          <StatTile icon={Heart} label="Wishlist" />
          <StatTile icon={History} label="History" />
          <StatTile icon={Star} label="Reward Points" />
        </div>
      </div>

      {/* Student information */}
      <div className={CARD}>
        <h3 className="text-lg font-semibold mb-1">Student Information</h3>
        <p className="text-sm text-gray-400 mb-4">Your details on file with the library.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {infoFields.map((f) => (
            <InfoCard key={f.label} {...f} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}