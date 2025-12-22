
import React, { useState, useEffect } from 'react';
import { LogIn, Sparkles, User, ChevronRight, Loader2, AlertCircle, Copy, ExternalLink } from 'lucide-react';
import { Button, GlassCard } from './UI';
import { StyleGender, UserProfile } from '../types';
import { auth, googleProvider, signInWithPopup, getRedirectResult, db, doc, getDoc, GoogleAuthProvider } from '../services/firebase';

interface LandingProps {
  onComplete: (user: any, profile: UserProfile) => void;
}

const Landing: React.FC<LandingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [gender, setGender] = useState<StyleGender>(StyleGender.NON_BINARY);

  const currentDomain = window.location.hostname;

  useEffect(() => {
    const checkRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          handleAuthResult(result);
        }
      } catch (err: any) {
        console.error("Redirect error", err);
      }
    };
    checkRedirect();
  }, []);

  const handleAuthResult = async (result: any) => {
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;
    if (token) {
      localStorage.setItem('google_drive_token', token);
    }

    const loggedInUser = result.user;
    setUser(loggedInUser);

    const docSnap = await getDoc(doc(db, "users", loggedInUser.uid));
    if (docSnap.exists()) {
      onComplete(loggedInUser, docSnap.data() as UserProfile);
    } else {
      setStep(2);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await handleAuthResult(result);
    } catch (err: any) {
      console.error("Sign in failed", err);
      setError({
        code: err.code || 'unknown',
        message: err.message || 'An unexpected error occurred.'
      });
    } finally {
      setLoading(false);
    }
  };

  const copyDomain = () => {
    navigator.clipboard.writeText(currentDomain);
    alert("Domain copied to clipboard!");
  };

  const handleFinishOnboarding = () => {
    const profile: UserProfile = {
      name: user.displayName || 'Guest',
      styleGender: gender,
      onboarded: true
    };
    onComplete(user, profile);
  };

  return (
    <div className="fixed inset-0 bg-[#fcfcfc] z-50 overflow-hidden flex flex-col">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-rose-50/50 to-transparent pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full blur-3xl pointer-events-none" />

      <div className="flex-1 flex flex-col items-center justify-center p-8 safe-area-pt">
        <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
          <Sparkles className="text-white w-8 h-8" />
        </div>
        
        {step === 1 && (
          <div className="text-center animate-fade-up w-full max-w-xs">
            <h1 className="text-4xl font-bold mb-4 tracking-tighter">StyleAI</h1>
            <p className="text-zinc-500 mb-12 text-lg leading-relaxed">
              Experience fashion with your items stored safely in your Google Drive.
            </p>

            {error && (
              <div className="mb-6 space-y-3">
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex flex-col gap-3 text-left">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                    <p className="text-xs font-bold text-rose-600 leading-tight">
                      {error.code === 'auth/unauthorized-domain' 
                        ? "This domain is not whitelisted in Firebase." 
                        : error.message}
                    </p>
                  </div>

                  {error.code === 'auth/unauthorized-domain' && (
                    <div className="mt-2 space-y-3">
                      <div className="p-3 bg-white rounded-xl border border-rose-200 flex justify-between items-center">
                        <code className="text-[10px] font-mono font-bold text-rose-800">{currentDomain}</code>
                        <button onClick={copyDomain} className="text-rose-500 hover:text-rose-700">
                          <Copy size={14} />
                        </button>
                      </div>
                      <a 
                        href="https://console.firebase.google.com/" 
                        target="_blank" 
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2 bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-600 transition-colors"
                      >
                        Open Firebase Console <ExternalLink size={12} />
                      </a>
                      <p className="text-[9px] text-rose-400 font-medium text-center italic">
                        Go to Authentication &gt; Settings &gt; Authorized Domains
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <Button onClick={handleGoogleSignIn} disabled={loading} className="w-full h-16 text-lg">
              {loading ? <Loader2 className="animate-spin" /> : <><LogIn size={20} className="mr-2" /> Sign in with Google</>}
            </Button>
            
            <p className="mt-6 text-[10px] text-zinc-400 font-bold uppercase tracking-widest text-center">
              Requires Drive permission to store images
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="w-full max-w-sm animate-fade-up">
            <h2 className="text-3xl font-bold mb-8 tracking-tight">One last thing...</h2>
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-zinc-500 mb-2 uppercase tracking-wider">Style Preference</label>
                <div className="grid grid-cols-3 gap-3">
                  {(Object.values(StyleGender) as StyleGender[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className={`h-12 rounded-xl text-sm font-medium border-2 transition-all ${
                        gender === g ? 'border-black bg-black text-white' : 'border-zinc-100 bg-white text-zinc-500'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              
              <Button 
                onClick={handleFinishOnboarding} 
                className="w-full h-16 text-lg"
              >
                Complete Setup <ChevronRight size={20} />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;
