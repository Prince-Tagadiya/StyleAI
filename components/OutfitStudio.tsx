
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Share2, Sparkles, RefreshCcw } from 'lucide-react';
import { ClothingItem, Category } from '../types';
import { SectionTitle, Button, Card } from './UI';

interface OutfitStudioProps {
  items: ClothingItem[];
}

const OutfitStudio: React.FC<OutfitStudioProps> = ({ items }) => {
  const tops = items.filter(i => i.category === Category.TOP);
  const bottoms = items.filter(i => i.category === Category.BOTTOM);
  const footwear = items.filter(i => i.category === Category.FOOTWEAR);

  const [topIdx, setTopIdx] = useState(0);
  const [bottomIdx, setBottomIdx] = useState(0);
  const [footIdx, setFootIdx] = useState(0);

  const cycle = (setter: React.Dispatch<React.SetStateAction<number>>, current: number, max: number, delta: number) => {
    setter((current + delta + max) % max);
  };

  const currentTop = tops[topIdx];
  const currentBottom = bottoms[bottomIdx];
  const currentFoot = footwear[footIdx];

  if (items.length < 3) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
        <Card className="bg-zinc-50 border-dashed border-2 py-12">
          <RefreshCcw className="mx-auto mb-4 text-zinc-300" size={40} />
          <p className="text-zinc-500 font-medium">You need at least one Top, Bottom, and Shoes to use the Studio.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex justify-between items-start">
        <SectionTitle title="Outfit Studio" subtitle="The Laboratory of Style" />
        <Button variant="ghost" className="p-2"><Share2 size={20}/></Button>
      </div>

      <div className="flex flex-col gap-6 items-center">
        {/* Layer Stack */}
        <div className="w-full max-w-sm flex flex-col gap-4">
          
          {/* TOP */}
          <div className="relative group">
            <div className="h-56 bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-sm relative flex items-center justify-center">
              {currentTop ? (
                <img src={currentTop.imageUrl} className="w-full h-full object-contain p-4" />
              ) : <p className="text-zinc-300">No Tops</p>}
              
              <div className="absolute inset-y-0 left-0 flex items-center pl-2">
                <button onClick={() => cycle(setTopIdx, topIdx, tops.length, -1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={20}/></button>
              </div>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                <button onClick={() => cycle(setTopIdx, topIdx, tops.length, 1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronRight size={20}/></button>
              </div>
            </div>
            <div className="text-center mt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Top Layer</span>
            </div>
          </div>

          {/* BOTTOM */}
          <div className="relative group">
             <div className="h-56 bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-sm relative flex items-center justify-center">
              {currentBottom ? (
                <img src={currentBottom.imageUrl} className="w-full h-full object-contain p-4" />
              ) : <p className="text-zinc-300">No Bottoms</p>}
              
              <div className="absolute inset-y-0 left-0 flex items-center pl-2">
                <button onClick={() => cycle(setBottomIdx, bottomIdx, bottoms.length, -1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={20}/></button>
              </div>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                <button onClick={() => cycle(setBottomIdx, bottomIdx, bottoms.length, 1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronRight size={20}/></button>
              </div>
            </div>
            <div className="text-center mt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Foundation</span>
            </div>
          </div>

          {/* FOOTWEAR */}
          <div className="relative group">
            <div className="h-40 bg-white rounded-[2.5rem] border border-zinc-100 overflow-hidden shadow-sm relative flex items-center justify-center">
              {currentFoot ? (
                <img src={currentFoot.imageUrl} className="w-full h-full object-contain p-4" />
              ) : <p className="text-zinc-300">No Shoes</p>}
              
              <div className="absolute inset-y-0 left-0 flex items-center pl-2">
                <button onClick={() => cycle(setFootIdx, footIdx, footwear.length, -1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronLeft size={20}/></button>
              </div>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                <button onClick={() => cycle(setFootIdx, footIdx, footwear.length, 1)} className="p-2 bg-white/50 backdrop-blur-sm rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><ChevronRight size={20}/></button>
              </div>
            </div>
            <div className="text-center mt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Footwear</span>
            </div>
          </div>
        </div>

        <Button className="w-full h-16 bg-zinc-900 rounded-[2rem] shadow-xl group">
          <Sparkles size={20} className="group-hover:rotate-12 transition-transform" /> Save Combination
        </Button>
      </div>
      <div className="h-24" />
    </div>
  );
};

export default OutfitStudio;
