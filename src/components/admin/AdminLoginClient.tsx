"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@ajazeemjabbar.in");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid credentials.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setErrorMsg("Unable to connect to authentication service.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] px-5 text-[#F8F6F1]">
      <div className="w-full max-w-md border border-[#F8F6F1]/10 bg-[#151515] p-8 sm:p-10">
        <div className="flex items-center gap-2.5 text-[#C99B55]">
          <Lock className="h-4 w-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">
            Stall Operations Portal
          </span>
        </div>
        <h1 className="font-display mt-3 text-2xl font-bold">
          AJ Azeem Jabbar Admin
        </h1>
        <p className="mt-1 text-xs text-[#888888]">
          Sign in with your administrator role credentials.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs text-[#888888]">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-[#F8F6F1]/10 bg-[#080808] px-4 py-2.5 text-sm text-[#F8F6F1] outline-none focus:border-[#C99B55]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#888888]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="mt-1.5 w-full border border-[#F8F6F1]/10 bg-[#080808] px-4 py-2.5 text-sm text-[#F8F6F1] outline-none focus:border-[#C99B55]"
            />
          </div>

          {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#C99B55] py-3 text-sm font-semibold text-[#080808] transition hover:bg-[#D9AC66] disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#F8F6F1]/10 pt-4 text-xs text-[#888888]">
          <Link href="/" className="hover:text-[#F8F6F1]">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
