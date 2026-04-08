import React from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal } from 'lucide-react';
import PetCard from '@/src/components/PetCard';
import { api } from '@/src/lib/api';
import { cn } from '@/src/lib/utils';
import type { Pet } from '@/src/types';

export default function Adopt() {
  const [activeFilter, setActiveFilter] = React.useState('全部');
  const [query, setQuery] = React.useState('');
  const [pets, setPets] = React.useState<Pet[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    setLoading(true);
    setError('');
    api.getPets({ species: activeFilter === '全部' ? undefined : activeFilter, q: query.trim() || undefined })
      .then(setPets)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : '加载失败'))
      .finally(() => setLoading(false));
  }, [activeFilter, query]);

  const filters = ['全部', '狗狗', '猫咪'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <header className="mb-12">
        <h1 className="text-5xl font-extrabold text-primary tracking-tight mb-4">寻找你的新伙伴</h1>
        <p className="text-on-surface/60 text-lg font-medium">按品类和关键词筛选，快速找到适合你的待领养宠物。</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-4 mb-12">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/40" size={20} />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索名字、品种或性格关键词"
            className="w-full bg-white border border-outline-variant/20 rounded-2xl py-4 pl-12 pr-4 soft-shadow focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={cn(
                'px-6 py-4 rounded-2xl font-bold text-sm whitespace-nowrap transition-all duration-300 soft-shadow border border-outline-variant/10',
                activeFilter === filter ? 'bg-primary text-white' : 'bg-white text-on-surface/60 hover:bg-surface-container hover:text-on-surface',
              )}
            >
              {filter}
            </button>
          ))}
          <div className="px-6 py-4 bg-surface-container text-on-surface/60 rounded-2xl font-bold text-sm flex items-center gap-2 soft-shadow border border-outline-variant/10">
            <SlidersHorizontal size={18} />
            精准筛选
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-on-surface/50">正在加载宠物列表...</div>
      ) : error ? (
        <div className="text-red-500 font-medium">{error}</div>
      ) : pets.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-24 h-24 bg-surface-container rounded-full flex items-center justify-center text-on-surface/20 mx-auto mb-6">
            <Search size={48} />
          </div>
          <h3 className="text-2xl font-extrabold text-primary mb-2">没有找到匹配的宠物</h3>
          <p className="text-on-surface/60">试试调整筛选条件或搜索词。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pets.map((pet, idx) => (
            <motion.div key={pet.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}>
              <PetCard {...pet} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
