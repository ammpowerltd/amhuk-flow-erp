import { useState } from "react";
import { Eye, EyeOff, Lock, User, Fingerprint } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useToast } from "../components/Toast";
import { Button } from "../components/Button";
import { Field, Input } from "../components/FormFields";

export function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const emailToUse = email === "admin" ? "admin@amhuk.com" : email;
    const { error } = await supabase.auth.signInWithPassword({ email: emailToUse, password });
    if (error) {
      toast.error(error.message, "Login Failed");
    } else {
      toast.success("Welcome back!");
      onLogin();
    }
    setLoading(false);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-6 bg-[#F5F8FC] overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 z-0">
        <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 1920 1080" preserveAspectRatio="none">
            <path d="M0 0h1920v1080H0z" fill="#F5F8FC"/>
            <path d="M0 1080C400 1080 300 300 800 300c500 0 400 780 1120 780V0H0v1080z" fill="#0A1F44"/>
            <path d="M0 1080c400 0 300-400 800-400 500 0 400 400 1120 400V0H0v1080z" fill="#FF6B00" opacity="0.1"/>
        </svg>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md space-y-6 rounded-[30px] bg-white/90 backdrop-blur-md p-10 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white">
        <div className="text-center space-y-4">
          <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#0A1F44]">Admin Login</h2>
              <p className="text-slate-500 text-sm">Welcome to AMHUK / ASHTOM Return & Exchange Admin Portal</p>
          </div>
        </div>
        
        <form className="space-y-5" onSubmit={handleLogin}>
          <Field label="User / Email">
            <div className="relative">
              <User size={18} className="absolute left-3 top-3 text-slate-400" />
              <Input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 bg-slate-50 border-slate-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]/20" required placeholder="Enter your email address" />
            </div>
          </Field>
          <Field label="Password">
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-slate-400" />
              <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 bg-slate-50 border-slate-200 focus:border-[#FF6B00] focus:ring-[#FF6B00]/20" required placeholder="Enter your password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input type="checkbox" className="rounded border-slate-300 text-[#FF6B00] focus:ring-[#FF6B00]" />
              Remember me
            </label>
            <a href="#" className="text-[#FF6B00] font-semibold hover:underline">Forgot password?</a>
          </div>
          
          <Button type="submit" className="w-full bg-[#FF6B00] hover:bg-[#e66000] text-white py-3 rounded-xl shadow-lg shadow-orange-500/20" disabled={loading}>
            {loading ? "Signing in..." : "Login"}
          </Button>
        </form>

        <div className="text-center pt-4">
            <p className="text-xs text-slate-400 flex items-center justify-center gap-2">
                <Fingerprint size={14} /> Protected by secure authentication
            </p>
        </div>
      </div>
    </div>
  );
}
