
import React, { useState, useRef } from 'react';
import { Camera, Upload, X, Loader2, Sparkles, Wand2, Check, Edit2, Trash2, ChevronRight } from 'lucide-react';
import { Button, Card } from './UI';
import { puterService } from '../services/puterService';
import { storageService } from '../services/storageService';
import { auth } from '../services/firebase';
import { ClothingItem, Category } from '../types';
import { CATEGORIES } from '../constants';

interface AddItemProps {
  onAdd: (item: ClothingItem) => void;
  onClose: () => void;
}

const AddItem: React.FC<AddItemProps> = ({ onAdd, onClose }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'uploading' | 'analyzing' | 'review' | 'saving'>('uploading');
  const [detectedItems, setDetectedItems] = useState<Partial<ClothingItem>[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        startAnalysis(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async (base64: string) => {
    setLoading(true);
    setStatus('analyzing');
    try {
      const results = await puterService.analyzeClothingItems(base64);
      setDetectedItems(results.map(item => ({
        ...item,
        id: Math.random().toString(36).substr(2, 9),
        imageUrl: base64, // Temporary until confirmed
        isFavorite: false,
        createdAt: Date.now()
      })));
      setStatus('review');
    } catch (e) {
      console.warn("AI analysis failed, falling back to manual entry", e);
      // Fallback: Create one empty item for manual tagging
      setDetectedItems([{
        id: Math.random().toString(36).substr(2, 9),
        imageUrl: base64,
        category: CATEGORIES[0],
        subCategory: "New Item",
        color: "",
        fabric: "",
        seasons: [],
        styles: [],
        isFavorite: false,
        createdAt: Date.now()
      }]);
      setStatus('review');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateItem = (index: number, updates: Partial<ClothingItem>) => {
    setDetectedItems(prev => prev.map((item, i) => i === index ? { ...item, ...updates } : item));
  };

  const handleRemoveItem = (index: number) => {
    setDetectedItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleConfirmAll = async () => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      alert("You must be logged in to save items.");
      return;
    }

    setLoading(true);
    setStatus('saving');
    try {
      for (const item of detectedItems) {
        // 1. Create a "Studio Shot" using AI
        const description = `${item.color} ${item.subCategory} (${item.category})`;
        let enhancedBase64 = originalImage!; // Fallback
        try {
             enhancedBase64 = await puterService.studiofyImage(description);
        } catch (err) {
             console.warn("Studio generation failed, using original", err);
        }
        
        // 2. Upload the enhanced image to Firebase Storage (Cloud Folder)
        const cloudImageUrl = await storageService.uploadImage(userId, enhancedBase64, item.id!);
        
        // 3. Save the final record with the Cloud URL
        onAdd({
          ...item,
          imageUrl: cloudImageUrl,
        } as ClothingItem);
      }
      onClose();
    } catch (e) {
      console.error(e);
      alert('Failed to save collection to the cloud.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-[60] safe-area-pt overflow-hidden flex flex-col">
      <div className="flex justify-between items-center p-6 border-b border-zinc-50">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            {status === 'review' ? 'Confirm Collection' : 'Add to Wardrobe'}
          </h2>
          {status === 'review' && (
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
              {detectedItems.length} items detected
            </p>
          )}
        </div>
        <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-full">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {!originalImage && (
          <div className="p-6 h-full flex flex-col gap-4">
             <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 border-2 border-dashed border-zinc-200 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 bg-zinc-50 hover:bg-zinc-100 transition-all group"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-zinc-100 group-hover:scale-110 transition-transform">
                <Camera size={32} className="text-zinc-400" />
              </div>
              <div className="text-center">
                <p className="font-bold text-zinc-900">Take a Photo</p>
                <p className="text-sm text-zinc-400">AI will detect multiple items</p>
              </div>
            </button>
            <Button variant="outline" className="h-16 rounded-[2rem]" onClick={() => fileInputRef.current?.click()}>
              <Upload size={20} /> Library
            </Button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFile} />
          </div>
        )}

        {status === 'analyzing' && (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center animate-fade-up">
            <div className="relative mb-8">
              <div className="w-32 h-32 bg-zinc-50 rounded-[2.5rem] flex items-center justify-center">
                <Loader2 className="animate-spin w-12 h-12 text-zinc-300" />
              </div>
              <Sparkles className="absolute -top-2 -right-2 text-amber-400 animate-pulse" />
            </div>
            <h3 className="text-2xl font-black mb-2 tracking-tight">Style Intelligence</h3>
            <p className="text-zinc-500 max-w-xs leading-relaxed">
              Analyzing photo for distinct garments and textures...
            </p>
          </div>
        )}

        {status === 'review' && (
          <div className="p-6 space-y-8 pb-32 animate-fade-up">
            <div className="aspect-video w-full rounded-3xl overflow-hidden bg-zinc-100 relative mb-8">
              <img src={originalImage!} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-4 left-4 right-4 bg-white/80 backdrop-blur-md p-3 rounded-2xl flex items-center gap-3">
                <div className="bg-black text-white p-2 rounded-xl">
                   <Sparkles size={16} />
                </div>
                <p className="text-xs font-bold leading-tight">AI found {detectedItems.length} items. Edit tags if needed.</p>
              </div>
            </div>

            {detectedItems.map((item, idx) => (
              <div key={item.id} className="relative bg-white border border-zinc-100 rounded-[2.5rem] p-6 shadow-sm">
                <button 
                  onClick={() => handleRemoveItem(idx)}
                  className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-zinc-100 text-zinc-400 rounded-full flex items-center justify-center shadow-md hover:text-rose-500"
                >
                  <Trash2 size={14} />
                </button>
                
                <div className="flex gap-4 mb-6">
                   <div className="w-20 h-24 bg-zinc-50 rounded-2xl overflow-hidden border border-zinc-100">
                     <img src={originalImage!} className="w-full h-full object-cover" />
                   </div>
                   <div className="flex-1 flex flex-col justify-center">
                      <input 
                        type="text" 
                        value={item.subCategory}
                        onChange={(e) => handleUpdateItem(idx, { subCategory: e.target.value })}
                        className="text-lg font-black bg-transparent border-none p-0 focus:ring-0 w-full"
                        placeholder="Item Name"
                      />
                      <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mt-1">Classification #{idx + 1}</p>
                   </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest block mb-2">Category</span>
                    <div className="flex flex-wrap gap-2">
                      {CATEGORIES.map(cat => (
                        <button
                          key={cat}
                          onClick={() => handleUpdateItem(idx, { category: cat })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                            item.category === cat ? 'bg-black text-white' : 'bg-zinc-50 text-zinc-500 border border-zinc-100'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                       <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest block mb-2">Color</span>
                       <input 
                        type="text" 
                        value={item.color}
                        onChange={(e) => handleUpdateItem(idx, { color: e.target.value })}
                        className="w-full h-10 bg-zinc-50 border border-zinc-100 rounded-xl px-3 text-xs font-bold focus:ring-2 ring-black/5"
                       />
                    </div>
                    <div>
                       <span className="text-[10px] font-black uppercase text-zinc-400 tracking-widest block mb-2">Fabric</span>
                       <input 
                        type="text" 
                        value={item.fabric}
                        onChange={(e) => handleUpdateItem(idx, { fabric: e.target.value })}
                        className="w-full h-10 bg-zinc-50 border border-zinc-100 rounded-xl px-3 text-xs font-bold focus:ring-2 ring-black/5"
                       />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'saving' && (
          <div className="h-full flex flex-col items-center justify-center p-12 text-center">
             <div className="w-20 h-20 bg-black rounded-3xl flex items-center justify-center mb-6 shadow-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-zinc-800 to-transparent animate-pulse" />
                <Wand2 className="text-white relative z-10" size={32} />
             </div>
             <h3 className="text-2xl font-black mb-2">Syncing with Cloud</h3>
             <p className="text-zinc-500 text-sm max-w-xs leading-relaxed">
               Isolating garments and uploading high-res images to your secure StyleAI folder...
             </p>
          </div>
        )}
      </div>

      {status === 'review' && (
        <div className="p-6 bg-white/80 backdrop-blur-xl border-t border-zinc-100 sticky bottom-0 z-10">
          <Button 
            onClick={handleConfirmAll} 
            className="w-full h-16 rounded-[2rem] text-lg font-black shadow-2xl shadow-black/20"
            disabled={detectedItems.length === 0}
          >
            Confirm & Save to Cloud <Check size={20} className="ml-2" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default AddItem;
