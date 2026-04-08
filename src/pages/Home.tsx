import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, Heart, Sparkles, Star, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import PetCard from '@/src/components/PetCard';
import { api } from '@/src/lib/api';
import type { Pet } from '@/src/types';

export default function Home() {
  const [featuredPets, setFeaturedPets] = React.useState<Pet[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    api.getFeaturedPets()
      .then(setFeaturedPets)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : '加载失败'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pb-24">
      <section className="relative pt-16 pb-32 overflow-hidden bg-surface">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary-container/20 text-on-secondary-container rounded-full text-xs font-extrabold uppercase tracking-widest mb-8 border border-secondary-container/30 soft-shadow">
              <Star size={14} fill="currentColor" />
              真实宠物领养平台
            </div>
            <h1 className="text-6xl lg:text-8xl font-extrabold text-primary leading-[0.9] tracking-tighter mb-8">
              让每一只宠物
              <br />
              <span className="text-primary-container">找到真正的家</span>
            </h1>
            <p className="text-xl text-on-surface/60 max-w-lg mb-12 leading-relaxed">
              在这里，你可以浏览待领养宠物、查看养宠知识，也可以记录自己和毛孩子的生活故事。
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/adopt" className="bg-primary text-white px-10 py-5 rounded-full font-extrabold text-lg soft-shadow hover:scale-105 transition-transform flex items-center gap-3">
                开始领养
                <ArrowRight size={20} />
              </Link>
              <Link to="/encyclopedia" className="bg-white text-primary px-10 py-5 rounded-full font-extrabold text-lg soft-shadow hover:scale-105 transition-transform border border-outline-variant/20 flex items-center gap-2">
                <BookOpen size={20} />
                宠物百科
              </Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: 'easeOut' }} className="relative">
            <div className="relative aspect-square rounded-3xl overflow-hidden soft-shadow border-8 border-white">
              <img
                src="https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1000&auto=format&fit=crop"
                alt="等待领养的狗狗"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur-md p-6 rounded-2xl soft-shadow border border-outline-variant/10">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-2xl font-extrabold text-primary">温暖陪伴，从领养开始</h3>
                    <p className="text-xs font-bold text-on-surface/40 uppercase tracking-widest">寻找宠物 / 了解知识 / 分享故事</p>
                  </div>
                  <div className="w-12 h-12 bg-primary-container rounded-full flex items-center justify-center text-white soft-shadow">
                    <Heart fill="currentColor" size={24} />
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-secondary-container rounded-full -z-10 blur-3xl opacity-30" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-tertiary-container rounded-full -z-10 blur-3xl opacity-20" />
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-24">
        <div className="flex justify-between items-end mb-16 gap-6">
          <div>
            <h2 className="text-4xl font-extrabold text-primary tracking-tight mb-4">精选待领养宠物</h2>
            <p className="text-on-surface/60 font-medium">先看看这些受欢迎的小伙伴，也许就有你的命中注定。</p>
          </div>
          <Link to="/adopt" className="text-primary font-extrabold flex items-center gap-2 hover:gap-4 transition-all">
            查看全部
            <ArrowRight size={20} />
          </Link>
        </div>

        {loading ? (
          <div className="text-on-surface/50">正在加载宠物数据...</div>
        ) : error ? (
          <div className="text-red-500 font-medium">{error}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredPets.map((pet, idx) => (
              <motion.div key={pet.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} viewport={{ once: true }}>
                <PetCard {...pet} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-surface-container-low py-24">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Sparkles, title: '安心领养', desc: '从浏览到申请，流程清晰，适合第一次认真考虑领养的人。' },
            { icon: Users, title: '社区互动', desc: '看看其他宠物家庭的真实故事，也欢迎分享自己的生活片段。' },
            { icon: BookOpen, title: '实用知识', desc: '护理、饮食、训练等内容集中整理，方便随时查阅。' },
          ].map((item) => (
            <div key={item.title} className="bg-white p-8 rounded-[2rem] soft-shadow border border-outline-variant/10">
              <div className="w-12 h-12 bg-primary-container/10 text-primary rounded-2xl flex items-center justify-center mb-5">
                <item.icon size={24} />
              </div>
              <h3 className="text-2xl font-extrabold text-primary mb-3">{item.title}</h3>
              <p className="text-on-surface/60 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
