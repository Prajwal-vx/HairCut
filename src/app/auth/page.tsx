"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, User, Phone, Mail, Lock, ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { salonBrand } from "@/lib/branding";

function AuthForm() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { login, register } = useAuth();
  const router = useRouter();

  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });
  const [regForm, setRegForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    password: "",
    preferredChannel: "whatsapp",
    referralCodeInput: "",
  });

  // Read the post-sign-in destination at submit time so we never render
  // different values on the server and the client.
  const getNextPath = () => {
    if (typeof window === "undefined") return null;
    const requested = new URLSearchParams(window.location.search).get("next");
    if (!requested || !requested.startsWith("/") || requested.startsWith("//") || requested.includes("\\")) return null;
    return requested;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage("");
    setLoading(true);

    const result = await login(loginForm.identifier, loginForm.password);
    if (!result.success) {
      setErrorMessage(result.error || "Login failed");
      setLoading(false);
      return;
    }

    const nextPath = getNextPath();
    const isStaff = result.user?.role === "ADMIN" || result.user?.role === "OWNER" || result.user?.isAdmin;
    router.push(nextPath || (isStaff ? "/admin" : "/dashboard"));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMessage("");
    setLoading(true);

    const result = await register(regForm);
    if (!result.success) {
      setErrorMessage(result.error || "Registration failed");
      setLoading(false);
      return;
    }

    router.push(getNextPath() || "/dashboard");
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0d0c0b] px-4 py-8 sm:py-12">
      <h1 className="sr-only">Sign in or create your Uptown Hair account</h1>
      <div className="scrollbar-none max-h-full w-full max-w-md overflow-y-auto overscroll-contain">
        {/* Logo */}
        <div className="mb-5 text-center sm:mb-7">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#d7192d]/60 bg-[#d7192d]">
              <Image src={salonBrand.logoSrc} alt={`${salonBrand.name} logo`} width={48} height={48} className="w-full h-full object-cover" />
            </div>
            <div className="text-left">
              <p className="text-white font-semibold text-xl font-display">
                {salonBrand.name}
              </p>
              <p className="text-[#ff5263] text-xs tracking-widest uppercase">{salonBrand.location}</p>
            </div>
          </Link>
        </div>

        <div className="glass-card rounded-lg p-6 sm:p-8">
          {/* Tabs */}
          <div role="tablist" aria-label="Account access" className="flex gap-1 rounded-lg bg-[#141312] p-1 mb-8">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                id={`auth-tab-${t}`}
                aria-controls={`auth-panel-${t}`}
                aria-selected={tab === t}
                tabIndex={tab === t ? 0 : -1}
                onClick={() => {
                  setTab(t);
                  setErrorMessage("");
                }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
                  e.preventDefault();
                  const next = e.key === "Home" ? "login" : e.key === "End" ? "register" : t === "login" ? "register" : "login";
                  setTab(next);
                  setErrorMessage("");
                  document.getElementById(`auth-tab-${next}`)?.focus();
                }}
                className={`flex-1 min-h-11 rounded-lg text-sm font-semibold transition-all ${
                  tab === t ? "bg-[#d7192d] text-[#141312]" : "text-[#b7aa9c] hover:text-[#e0d8cd]"
                }`}
              >
                {t === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          {/* Error */}
          {errorMessage && (
            <motion.div role="alert" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-[#ff5263]/10 border border-[#ff5263]/30 rounded-xl p-3 mb-5">
              <p className="text-[#f29a7e] text-sm">{errorMessage}</p>
            </motion.div>
          )}

          <div>
              <motion.form
                key="login"
                role="tabpanel"
                id="auth-panel-login"
                aria-labelledby="auth-tab-login"
                tabIndex={0}
                hidden={tab !== "login"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onSubmit={handleLogin}
                className="space-y-5"
              >
                <div>
                  <label htmlFor="login-identifier" className="block text-[#b0a090] text-sm font-medium mb-2">Phone or Email</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={loginForm.identifier}
                      onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                      autoComplete="username"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 pl-10 pr-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-[#b0a090] text-sm font-medium mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      autoComplete="current-password"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 pl-10 pr-10 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[#78716c] transition-colors hover:bg-white/5 hover:text-[#ff5263]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  className="w-full flex min-h-12 items-center justify-center gap-2 bg-[#d7192d] hover:bg-[#a30e21] text-white py-3.5 rounded-xl font-bold text-sm transition-all disabled:cursor-wait disabled:opacity-70"
                >
                  {loading ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Signing in…</> : <><ArrowRight className="w-4 h-4" /> Sign In</>}
                </button>

              </motion.form>
              <motion.form
                key="register"
                role="tabpanel"
                id="auth-panel-register"
                aria-labelledby="auth-tab-register"
                tabIndex={0}
                hidden={tab !== "register"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onSubmit={handleRegister}
                className="space-y-4"
              >
                <div>
                  <label htmlFor="reg-name" className="block text-[#b0a090] text-sm font-medium mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="reg-name"
                      type="text"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      autoComplete="name"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 pl-10 pr-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block text-[#b0a090] text-sm font-medium mb-2">Phone / WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="reg-phone"
                      type="tel"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      autoComplete="tel"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 pl-10 pr-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-[#b0a090] text-sm font-medium mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="reg-email"
                      type="email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      autoComplete="email"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 pl-10 pr-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-[#b0a090] text-sm font-medium mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78716c]" aria-hidden="true" />
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      autoComplete="new-password"
                      minLength={12}
                      aria-describedby="reg-password-help"
                      className="w-full bg-[#141312] border border-[#2e2b26] rounded-lg py-3 pl-10 pr-10 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-[#78716c] transition-colors hover:bg-white/5 hover:text-[#ff5263]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p id="reg-password-help" className="mt-2 text-xs text-[#b0a090]">Use at least 12 characters, including a letter and a number. Passwords must fit within 72 UTF-8 bytes and known breached passwords are rejected.</p>
                </div>
                <div>
                  <label htmlFor="reg-channel" className="block text-[#b0a090] text-sm font-medium mb-2">Preferred Notification Channel</label>
                  <select
                    id="reg-channel"
                    value={regForm.preferredChannel}
                    onChange={(e) => setRegForm({ ...regForm, preferredChannel: e.target.value })}
                    className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] focus:outline-none focus:border-[#d7192d] text-sm"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                    <option value="app">In-App Only</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="reg-referral" className="block text-[#b0a090] text-sm font-medium mb-2">Referral Code (optional)</label>
                  <input
                    id="reg-referral"
                    type="text"
                    value={regForm.referralCodeInput}
                    onChange={(e) => setRegForm({ ...regForm, referralCodeInput: e.target.value })}
                    placeholder="Friend's code (e.g. BIKA2K7M9PQR)"
                    className="w-full bg-[#141312] border border-[#2e2b26] rounded-xl py-3 px-4 text-[#e0d8cd] placeholder-[#4a4540] focus:outline-none focus:border-[#d7192d] text-sm transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  className="w-full flex min-h-12 items-center justify-center gap-2 bg-[#d7192d] hover:bg-[#a30e21] text-white py-3.5 rounded-xl font-bold text-sm transition-all disabled:cursor-wait disabled:opacity-70"
                >
                  {loading ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Creating account…</> : <><ArrowRight className="w-4 h-4" /> Create Account — Get 50 Points Free</>}
                </button>
              </motion.form>
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-[#8f8579]">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="inline-flex min-h-11 items-center underline hover:text-[#ff5263]">Terms</Link>{" "}
            and{" "}
            <Link href="/privacy" className="inline-flex min-h-11 items-center underline hover:text-[#ff5263]">Privacy Policy</Link>.
          </p>

        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return <main id="main-content"><AuthForm /></main>;
}
