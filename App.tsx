
import React, { useState, useEffect } from 'react';
import { Home, Shirt, Layers, Plus, Settings, User as UserIcon, Smartphone, Loader2, WifiOff } from 'lucide-react';
import { ClothingItem, UserProfile, StyleGender } from './types';
import { storageService } from './services/storageService';
import { auth, onAuthStateChanged, signOut } from './services/firebase';
import Landing from './components/Landing';
import Planner from './components/Planner';
import Wardrobe from './components/Wardrobe';
import AddItem from './components/AddItem';
import OutfitStudio from './components/OutfitStudio';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [activeTab, setActiveTab] = useState<'home' | 'wardrobe' | 'studio' | 'settings'>('home');
  const [showAdd, setShowAdd] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [isMobile, setIsMobile] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userProfile = await storageService.getProfile(firebaseUser.uid);
          if (userProfile) {
            setProfile(userProfile);
            const wardrobe = await storageService.getItems(firebaseUser.uid);
            setItems(wardrobe);
          } else {
            // New user detected but profile not created yet, 
            // the Landing component handles this via setStep(2)
            setProfile(null);
          }
        } catch (e) {
          console.error("Initialization error", e);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setInitializing(false);
    });

    return () => {
      window.removeEventListener('resize', checkMobile);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      unsubscribe();
    };
  }, []);

  const handleOnboardComplete = async (firebaseUser: any, userProfile: UserProfile) => {
    setUser(firebaseUser);
    setProfile(userProfile);
    await storageService.saveProfile(firebaseUser.uid, userProfile);
    const wardrobe = await storageService.getItems(firebaseUser.uid);
    setItems(wardrobe);
  };

  const handleAddItem = async (item: ClothingItem) => {
    if (!user) return;
    await storageService.saveItem(user.uid, item);
    const updated = await storageService.getItems(user.uid);
    setItems(updated);
  };

  const handleDeleteItem = async (id: string) => {
    if (!user) return;
    if (confirm('Permanently delete this item?')) {
      await storageService.deleteItem(user.uid, id);
      setItems(prev => prev.filter(i => i.id !== id));
    }
  };

  const handleToggleFavorite = async (id: string) => {
    if (!user) return;
    const item = items.find(i => i.id === id);
    if (!item) return;
    await storageService.toggleFavorite(user.uid, id, item.isFavorite);
    setItems(prev => prev.map(i => i.id === id ? { ...i, isFavorite: !i.isFavorite } : i));
  };

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('google_drive_token');
    setUser(null);
    setProfile(null);
  };

  if (!isMobile) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mb-8 border border-zinc-800">
          <Smartphone size={40} className="text-zinc-500" />
        </div>
        <h1 className="text-3xl font-black mb-4 tracking-tight">Experience on Mobile</h1>
        <p className="text-zinc-400 max-w-sm leading-relaxed">
          StyleAI is a personal companion designed for your pocket. Please switch to a mobile device to access your wardrobe.
        </p>
      </div>
    );
  }

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fcfcfc]">
        <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center shadow-2xl animate-pulse mb-6">
          <Shirt className="text-white w-8 h-8" />
        </div>
        <Loader2 className="animate-spin text-zinc-200" size={32} />
      </div>
    );
  }

  if (!user || !profile?.onboarded) {
    return <Landing onComplete={handleOnboardComplete} />;
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] pb-24 flex flex-col">
      {isOffline && (
        <div className="bg-rose-500 text-white text-[10px] font-black uppercase tracking-[0.2em] py-1 text-center animate-fade-up">
          <WifiOff size={10} className="inline mr-2 -mt-0.5" /> Offline Mode
        </div>
      )}

      <header className="px-6 py-4 safe-area-pt flex justify-between items-center bg-[#fcfcfc]/80 backdrop-blur-md sticky top-0 z-40 border-b border-zinc-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-lg">
            <Shirt className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight leading-none">StyleAI</h1>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Digital Closet</p>
          </div>
        </div>
        <button 
          onClick={() => setActiveTab('settings')} 
          className="w-10 h-10 bg-white border border-zinc-100 rounded-full flex items-center justify-center shadow-sm overflow-hidden transition-transform active:scale-90"
        >
          {user.photoURL ? <img src={user.photoURL} alt="User" /> : <UserIcon size={20} className="text-zinc-600" />}
        </button>
      </header>

      <main className="flex-1 px-6 pt-4">
        {activeTab === 'home' && <Planner items={items} profile={profile} />}
        {activeTab === 'wardrobe' && <Wardrobe items={items} onToggleFavorite={handleToggleFavorite} onDelete={handleDeleteItem} />}
        {activeTab === 'studio' && <OutfitStudio items={items} />}
        {activeTab === 'settings' && (
           <div className="animate-fade-up">
              <h2 className="text-2xl font-black mb-8">Settings</h2>
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm">
                   <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">Authenticated Account</p>
                   <p className="text-lg font-bold">{user.displayName}</p>
                   <p className="text-sm text-zinc-500 mb-4">{user.email}</p>
                   <div className="flex gap-2">
                     <div className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold rounded-full border border-green-100">CLOUD SYNC ACTIVE</div>
                     <div className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full border border-blue-100">DRIVE STORAGE</div>
                   </div>
                </div>
                
                <div className="bg-white p-6 rounded-[2rem] border border-zinc-100 shadow-sm">
                   <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Preferences</p>
                   <div className="flex justify-between items-center text-sm font-medium">
                     <span>Style Profile</span>
                     <span className="text-zinc-400">{profile.styleGender}</span>
                   </div>
                </div>

                <button 
                  onClick={handleLogout}
                  className="w-full py-5 text-rose-500 font-black text-sm uppercase tracking-widest bg-rose-50 rounded-[2rem] hover:bg-rose-100 transition-colors"
                >
                  Sign Out
                </button>
              </div>
           </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-2xl border-t border-zinc-100 px-6 safe-area-pb z-50">
        <div className="flex justify-between items-center h-20">
          <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<Home size={22} />} label="Planner" />
          <NavButton active={activeTab === 'wardrobe'} onClick={() => setActiveTab('wardrobe')} icon={<Shirt size={22} />} label="Closet" />
          <button 
            onClick={() => setShowAdd(true)}
            className="w-16 h-16 bg-black rounded-full flex items-center justify-center -mt-12 shadow-[0_12px_32px_rgba(0,0,0,0.3)] text-white border-4 border-white transition-transform active:scale-90"
          >
            <Plus size={32} />
          </button>
          <NavButton active={activeTab === 'studio'} onClick={() => setActiveTab('studio')} icon={<Layers size={22} />} label="Studio" />
          <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings size={22} />} label="Manage" />
        </div>
      </nav>

      {showAdd && <AddItem onAdd={handleAddItem} onClose={() => setShowAdd(false)} />}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-black' : 'text-zinc-300'}`}>
    <div className={`p-1.5 rounded-xl transition-colors ${active ? 'bg-zinc-100' : ''}`}>{icon}</div>
    <span className={`text-[9px] font-black uppercase tracking-tight transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
  </button>
);

export default App;
