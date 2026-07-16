import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { BookOpen, CheckCircle2, Sparkles } from "lucide-react";

const emptyForm = {
  studentId: "",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  department: "",
  year: "",
  address: "",
  password: "",
};

const PERKS = [
  "Borrow up to 3 books at a time, 14 days each",
  "Free renewals — up to 2 per book",
  "Track due dates and history from one dashboard",
];

export default function Register() {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await axiosClient.post("/students/register", form);
      navigate("/login", { state: { justRegistered: true } });
    } catch (err) {
      setError(err?.message || "Couldn't create your account — check your details and try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cream">
      {/* Left: creative panel */}
      <div className="hidden lg:flex lg:w-5/12 relative bg-gradient-to-br from-primary to-primary-dark text-white p-10 flex-col justify-between overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute -left-10 bottom-10 w-40 h-40 rounded-full bg-white/5" />

        <Link to="/" className="relative z-10 flex items-center gap-2">
          <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
            <BookOpen size={18} />
          </div>
          <span className="font-semibold text-lg">Smart Library</span>
        </Link>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-3 text-accent-yellow">
            <Sparkles size={18} />
            <span className="text-sm font-medium">Membership is free</span>
          </div>
          <h2 className="text-3xl font-bold leading-tight mb-4">
            Your next great read is one library card away.
          </h2>
          <p className="text-white/70 mb-8 max-w-sm">
            Join thousands of students already borrowing, tracking, and discovering books
            through Smart Library.
          </p>

          <ul className="space-y-3">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-sm text-white/85">
                <CheckCircle2 size={18} className="text-accent-yellow shrink-0 mt-0.5" />
                {perk}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/50">© 2026 Smart Library. All rights reserved.</p>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-semibold text-lg">Smart Library</span>
          </div>

          <h1 className="text-2xl font-bold mb-1">Create your account</h1>
          <p className="text-gray-500 mb-6">Takes less than a minute — no fees, ever.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Student ID</label>
                <input
                  value={form.studentId}
                  onChange={update("studentId")}
                  placeholder="STU001"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@example.com"
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">First name</label>
                <input
                  value={form.firstName}
                  onChange={update("firstName")}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Last name</label>
                <input
                  value={form.lastName}
                  onChange={update("lastName")}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  value={form.phone}
                  onChange={update("phone")}
                  placeholder="9876543210"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Department</label>
                <input
                  value={form.department}
                  onChange={update("department")}
                  placeholder="Computer Science"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Year</label>
                <input
                  value={form.year}
                  onChange={update("year")}
                  placeholder="2nd Year"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={update("password")}
                  required
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={update("address")}
                  placeholder="123 Main St"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            {error && <p className="text-sm text-accent-red">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark text-white rounded-lg py-2.5 font-medium transition disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}