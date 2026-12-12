import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Facebook, ArrowLeft, ChevronRight } from "lucide-react";
import { GoogleIcon } from "../components/intro/icons";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, error, clearError, signInWithGoogle, signInWithFacebook, signInWithEmail, signUpWithEmail } = useAuth();

  const [mode, setMode] = useState("login");
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (error) {
      setFormError(error);
    }
  }, [error]);

  const handleClearError = () => {
    clearError();
    setFormError("");
  };

  const handleGoogleSignIn = async () => {
    setFormLoading(true);
    setFormError("");
    try {
      await signInWithGoogle();
      navigate(from, { replace: true });
    } catch (err) {
      // Error already set by context
    } finally {
      setFormLoading(false);
    }
  };

  const handleFacebookSignIn = async () => {
    setFormLoading(true);
    setFormError("");
    try {
      await signInWithFacebook();
      navigate(from, { replace: true });
    } catch (err) {
      // Error already set by context
    } finally {
      setFormLoading(false);
    }
  };

  const handleEmailSubmit = async (e, isRegister) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");
    const email = e.target.elements.email.value;
    const password = e.target.elements.password.value;

    if (!email || !password) {
      setFormError("Email and password are required.");
      setFormLoading(false);
      return;
    }

    try {
      if (isRegister) {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      // Error already set by context
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-md w-full space-y-8">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to website
          </Link>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">Welcome back</h1>
          <p className="mt-2 text-sm text-zinc-600">Sign in to your Swapno Tech account</p>
        </div>

        {formError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <span className="h-5 w-5 flex-shrink-0">{formError}</span>
            <button type="button" className="ml-auto text-red-500 hover:text-red-700" onClick={handleClearError} aria-label="Dismiss error">×</button>
          </div>
        )}

        <div className="space-y-6">
          <button type="button" onClick={handleGoogleSignIn} disabled={loading || formLoading} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-medium text-zinc-700 bg-white border border-zinc-300 rounded-xl hover:bg-zinc-50 hover:border-zinc-400 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm">
            <GoogleIcon className="h-5 w-5" /> Continue with Google
          </button>

          <button type="button" onClick={handleFacebookSignIn} disabled={loading || formLoading} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-medium text-white bg-blue-700 rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm">
            <Facebook className="h-5 w-5" /> Continue with Facebook
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-300" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-4 text-zinc-500">Or continue with email</span></div>
          </div>

          <form onSubmit={(e) => handleEmailSubmit(e, mode === "register")} className="space-y-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-700">Email address</label>
              <input type="email" name="email" autoComplete="email" required className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all" placeholder="you@example.com" />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-700">Password</label>
              <input type="password" name="password" autoComplete={mode === "register" ? "new-password" : "current-password"} required className="w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all" placeholder="••••••••" />
            </div>

            {mode === "register" && <p className="text-xs text-zinc-500">Password must be at least 8 characters.</p>}

            <button type="submit" disabled={loading || formLoading} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-orange-600 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(234,88,12,.7)] transition-colors hover:bg-orange-500 disabled:opacity-60 disabled:cursor-not-allowed">
              {formLoading ? (
                <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> Signing in...</span>
              ) : mode === "register" ? (
                <>Create account <ChevronRight className="h-4 w-4" /></>
              ) : (
                <>Sign in <ChevronRight className="h-4 w-4" /></>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-600">
            {mode === "login" ? (
              <>Don't have an account? <button type="button" onClick={() => setMode("register")} className="font-medium text-orange-600 hover:text-orange-500">Create account</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => setMode("login")} className="font-medium text-orange-600 hover:text-orange-500">Sign in</button></>
            )}
          </p>
        </div>

        <div className="pt-8 text-center text-xs text-zinc-400">Swapno Tech &copy; {new Date().getFullYear()}</div>
      </div>
    </div>
  );
}