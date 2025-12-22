
import React, { useState, useEffect, useCallback } from 'react';
import { Cloud, MapPin, Sparkles, Wind, Droplets, RefreshCcw, Check } from 'lucide-react';
import { Card, SectionTitle, GlassCard } from './UI';
import { WeatherData, OutfitSuggestion, ClothingItem, UserProfile } from '../types';
import { weatherService } from '../services/weatherService';
import { geminiService } from '../services/geminiService';

interface PlannerProps {
  items: ClothingItem[];
  profile: UserProfile;
}

const Planner: React.FC<PlannerProps> = ({ items, profile }) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [suggestion, setSuggestion] = useState<OutfitSuggestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const pos = await weatherService.getLocation();
      const w = await weatherService.getWeather(pos.lat, pos.lon);
      setWeather(w);
      
      if (items.length > 0) {
        const s = await geminiService.getOutfitSuggestion(items, w, profile);
        setSuggestion(s);
      }
    } catch (e) {
      console.error("Dashboard error:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [items, profile]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-up">
        <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mb-6 shadow-2xl animate-pulse">
           <Sparkles className="text-white" size={32} />
        </div>
        <p className="text-zinc-400 font-bold uppercase tracking-widest text-[10px]">Stylist is Curating...</p>
      </div>
    );
  }

  const suggestionItems = suggestion?.items.map(id => items.find(i => i.id === id)).filter(Boolean) || [];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Weather Header */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-zinc-500">
            <MapPin size={14} className="text-black" />
            <span className="text-xs font-black uppercase tracking-widest">{weather?.location}</span>
          </div>
          <button 
            onClick={() => loadDashboard(true)} 
            disabled={refreshing}
            className={`p-2 rounded-full hover:bg-zinc-100 transition-all ${refreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCcw size={16} className="text-zinc-400" />
          </button>
        </div>
        
        <GlassCard className="relative overflow-hidden group">
          <div className="flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-6xl font-black tracking-tighter">{weather?.temp}°</span>
                <span className="text-5xl drop-shadow-lg">{weather?.icon}</span>
              </div>
              <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">{weather?.condition}</p>
            </div>
            <div className="flex gap-6">
              <div className="flex flex-col items-center">
                <Wind size={18} className="text-zinc-300 mb-1" />
                <span className="text-[10px] font-black">12 KM/H</span>
              </div>
              <div className="flex flex-col items-center">
                <Droplets size={18} className="text-zinc-300 mb-1" />
                <span className="text-[10px] font-black">42%</span>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
             <Cloud size={80} />
          </div>
        </GlassCard>
      </section>

      {/* AI Suggestion */}
      <section>
        <SectionTitle 
          title="Daily Curator" 
          subtitle={items.length > 0 ? `Selected from ${items.length} pieces` : "Add items to unlock features"} 
        />
        
        {items.length === 0 ? (
          <Card className="text-center py-16 border-dashed bg-zinc-50/50">
            <div className="w-16 h-16 bg-white rounded-2xl border border-zinc-100 shadow-sm flex items-center justify-center mx-auto mb-4">
               <Sparkles className="text-zinc-200" size={32} />
            </div>
            <p className="text-zinc-400 font-bold uppercase tracking-widest text-[10px] max-w-[180px] mx-auto leading-relaxed">
              Build your digital closet to receive AI-powered styling
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 h-52">
              {suggestionItems.length > 0 ? suggestionItems.slice(0, 3).map((item, idx) => (
                <div key={idx} className="bg-white rounded-[2rem] overflow-hidden relative group border border-zinc-100 shadow-sm">
                  <img src={item?.imageUrl} className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-white to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                     <p className="text-[8px] font-black text-center uppercase truncate">{item?.subCategory}</p>
                  </div>
                </div>
              )) : (
                [1,2,3].map(i => <div key={i} className="bg-white rounded-[2rem] border border-zinc-50 animate-pulse" />)
              )}
            </div>

            <Card className="bg-zinc-900 text-white border-none relative overflow-hidden p-8">
              <Sparkles className="absolute -top-6 -right-6 w-32 h-32 text-white/5 pointer-events-none" />
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
                <h3 className="text-xl font-black tracking-tight">
                  {suggestion?.name || "Refined Essentials"}
                </h3>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-8 font-medium">
                "{suggestion?.reasoning || "Compiling the perfect coordination for today's environment..."}"
              </p>
              
              <div className="grid grid-cols-1 gap-3">
                {suggestion?.tips.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                    <Check size={14} className="text-zinc-500 mt-0.5 shrink-0" />
                    <span className="text-zinc-300 text-[11px] font-bold leading-tight">{tip}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </section>

      {/* Quick Weather Tips */}
      <section className="pb-12">
        <SectionTitle title="Essential Tips" />
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4 -mx-6 px-6">
          {weather?.temp && weather.temp > 22 && (
            <Card className="min-w-[180px] bg-amber-50/50 border-amber-100 p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 border border-amber-100">
                <Sparkles className="text-amber-500" size={24} />
              </div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-1 text-amber-900">UV Guard</h4>
              <p className="text-[10px] text-amber-700/70 font-bold leading-relaxed">Apply SPF 50+. High sun intensity today.</p>
            </Card>
          )}
          {weather?.isRaining && (
            <Card className="min-w-[180px] bg-blue-50/50 border-blue-100 p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 border border-blue-100">
                <Cloud className="text-blue-500" size={24} />
              </div>
              <h4 className="font-black text-[10px] uppercase tracking-widest mb-1 text-blue-900">Shielding</h4>
              <p className="text-[10px] text-blue-700/70 font-bold leading-relaxed">Grab an umbrella. Rain expected soon.</p>
            </Card>
          )}
          <Card className="min-w-[180px] bg-white border-zinc-100 p-6 flex flex-col items-center text-center shadow-sm">
             <div className="w-12 h-12 bg-zinc-50 rounded-2xl shadow-sm flex items-center justify-center mb-4 border border-zinc-100">
                <Wind className="text-zinc-400" size={24} />
             </div>
             <h4 className="font-black text-[10px] uppercase tracking-widest mb-1">Hydration</h4>
             <p className="text-[10px] text-zinc-400 font-bold leading-relaxed">Stay fresh. Keep hydrated in this humidity.</p>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Planner;
