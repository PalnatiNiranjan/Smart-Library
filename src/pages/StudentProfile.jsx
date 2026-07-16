import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";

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

  const fields = [
    ["Student ID", profile.studentId],
    ["First Name", profile.firstName],
    ["Last Name", profile.lastName],
    ["Email", profile.email],
    ["Phone", profile.phone || "—"],
    ["Department", profile.department || "—"],
    ["Year", profile.year || "—"],
    ["Address", profile.address || "—"],
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400">Home / Profile</p>
        <h1 className="text-lg font-semibold">My Profile</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-6 max-w-lg">
        <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-semibold mb-5">
          {profile.firstName?.[0]}
        </div>
        <div className="space-y-3">
          {fields.map(([label, value]) => (
            <div key={label} className="flex justify-between text-sm border-b border-gray-50 pb-2">
              <span className="text-gray-400">{label}</span>
              <span className="font-medium">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}