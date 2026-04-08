import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import type { Pet } from '@/src/types';

type PetCardProps = Pick<Pet, 'id' | 'name' | 'species' | 'age' | 'location' | 'imageUrl' | 'tags' | 'isFeatured'>;

export default function PetCard({ id, name, species, age, location, imageUrl, tags, isFeatured }: PetCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className={cn(
        'group relative bg-surface-lowest rounded-3xl overflow-hidden soft-shadow border border-outline-variant/10 flex flex-col h-full',
        isFeatured && 'ring-2 ring-primary-container/20',
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4">
          <button type="button" className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-primary-container hover:bg-primary-container hover:text-white transition-colors soft-shadow">
            <Heart size={20} />
          </button>
        </div>
        {isFeatured && (
          <div className="absolute top-4 left-4 bg-secondary-container text-on-secondary-container px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 soft-shadow">
            <Sparkles size={12} />
            精选推荐
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2 gap-4">
          <div>
            <h3 className="text-xl font-extrabold text-primary">{name}</h3>
            <p className="text-xs font-semibold text-on-surface/40 tracking-widest">{species} · {age}</p>
          </div>
          <div className="flex items-center gap-1 text-on-surface/40 text-xs font-medium">
            <MapPin size={12} />
            {location}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4 mb-6">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 bg-surface-low text-on-surface/60 text-[10px] font-bold rounded-full border border-outline-variant/10"
            >
              {tag}
            </span>
          ))}
        </div>

        <Link
          to={`/pet/${id}`}
          className="mt-auto w-full py-3 bg-primary/5 text-primary rounded-xl font-extrabold text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary hover:text-white transition-all"
        >
          查看详情
          <ArrowRight size={14} />
        </Link>
      </div>
    </motion.div>
  );
}
