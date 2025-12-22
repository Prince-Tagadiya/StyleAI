
import React, { useState } from 'react';
import { Search, Filter, Heart, MoreVertical, Trash2 } from 'lucide-react';
import { ClothingItem, Category } from '../types';
import { SectionTitle, Card } from './UI';
import { CATEGORIES } from '../constants';

interface WardrobeProps {
  items: ClothingItem[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

const Wardrobe: React.FC<WardrobeProps> = ({ items, onToggleFavorite, onDelete }) => {
  const [filter, setFilter] = useState<Category | 'All'>('All');
  const [search, setSearch] = useState('');

  const filteredItems = items.filter(item => {
    const matchesFilter = filter === 'All' || item.category === filter;
    const matchesSearch = item.subCategory.toLowerCase().includes(search.toLowerCase()) || 
                          item.color.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionTitle title="The Collection" subtitle={`${items.length} pieces curated`} />

      {/* Filters */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input 
            type="text" 
            placeholder="Search your wardrobe..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-zinc-200 h-12 pl-12 pr-4 rounded-2xl focus:outline-none focus:ring-2 ring-black/5"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <button 
            onClick={() => setFilter('All')}
            className={`px-6 h-10 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              filter === 'All' ? 'bg-black text-white' : 'bg-white text-zinc-500 border border-zinc-200'
            }`}
          >
            All
          </button>
          {CATEGORIES.map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 h-10 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                filter === cat ? 'bg-black text-white' : 'bg-white text-zinc-500 border border-zinc-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-zinc-400 font-medium">No items found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {filteredItems.map(item => (
            <div key={item.id} className="group relative">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden bg-zinc-100 border border-zinc-100 shadow-sm relative">
                <img src={item.imageUrl} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                
                <div className="absolute top-3 left-3 flex gap-1">
                   <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                    {item.category}
                  </div>
                </div>

                <button 
                  onClick={() => onToggleFavorite(item.id)}
                  className={`absolute top-3 right-3 p-2 rounded-xl backdrop-blur-md transition-all ${
                    item.isFavorite ? 'bg-rose-500 text-white' : 'bg-white/70 text-zinc-800'
                  }`}
                >
                  <Heart size={16} fill={item.isFavorite ? 'currentColor' : 'none'} />
                </button>

                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-white text-sm font-bold truncate pr-2">{item.subCategory}</p>
                      <p className="text-white/70 text-[10px] font-medium uppercase tracking-tight">{item.color} • {item.fabric}</p>
                    </div>
                    <button 
                      onClick={() => onDelete(item.id)}
                      className="text-white/60 hover:text-white transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="h-24" />
    </div>
  );
};

export default Wardrobe;
