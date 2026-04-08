import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight, Clock, Newspaper, Search, Sparkles, Star } from 'lucide-react';
import { api } from '@/src/lib/api';
import { cn } from '@/src/lib/utils';
import type { Article } from '@/src/types';

export default function Encyclopedia() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('全部');
  const [articles, setArticles] = React.useState<Article[]>([]);
  const [email, setEmail] = React.useState('');
  const [subscribed, setSubscribed] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    setError('');
    api.getArticles({ category: activeCategory === '全部' ? undefined : activeCategory, q: searchQuery.trim() || undefined })
      .then(setArticles)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : '加载失败'));
  }, [activeCategory, searchQuery]);

  const categories = ['全部', '日常护理', '健康医疗', '饮食营养', '行为训练'];
  const uniqueArticles = React.useMemo(() => {
    const seen = new Set<string>();
    return articles.filter((article) => {
      const key = `${article.title}::${article.category}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }, [articles]);

  async function handleSubscribe() {
    if (!email.trim()) {
      return;
    }

    try {
      await api.subscribeNewsletter(email.trim());
      setSubscribed(true);
      setEmail('');
      setError('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '订阅失败');
    }
  }

  return (
    <div className="min-h-screen bg-surface pb-24">
      <section className="relative pt-20 pb-32 overflow-hidden bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-xs font-extrabold uppercase tracking-widest mb-8 border border-white/20">
              <Sparkles size={14} />
              宠物知识库
            </div>
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tighter mb-8 leading-none">探索宠物世界的知识库</h1>
            <p className="text-xl opacity-80 mb-12 font-medium">从日常护理到行为训练，帮你更轻松地照顾毛孩子。</p>

            <div className="relative max-w-2xl mx-auto">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40" size={24} />
              <input
                type="text"
                placeholder="搜索你关心的宠物知识"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-3xl py-6 pl-16 pr-6 text-lg focus:outline-none focus:bg-white/20 transition-all placeholder:text-white/30 backdrop-blur-md"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 -mt-12 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-12">
            <div className="flex gap-4 overflow-x-auto pb-4">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={cn(
                    'flex items-center gap-3 px-8 py-4 rounded-2xl font-extrabold text-sm whitespace-nowrap transition-all soft-shadow border',
                    activeCategory === category ? 'bg-primary text-white border-primary' : 'bg-white text-on-surface/60 border-outline-variant/10 hover:bg-surface-low',
                  )}
                >
                  <BookOpen size={18} />
                  {category}
                </button>
              ))}
            </div>

            {error && <div className="text-sm text-red-500 font-medium">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {uniqueArticles.map((article, idx) => (
                <motion.div
                  key={`${article.id}-${article.title}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className="group bg-white rounded-[2.5rem] overflow-hidden soft-shadow border border-outline-variant/10 hover:border-primary/20 transition-all"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-extrabold text-primary uppercase tracking-widest">
                      {article.category}
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center gap-4 text-[10px] font-bold text-on-surface/40 uppercase tracking-widest mb-4">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        {article.readTime}
                      </div>
                      <div className="w-1 h-1 bg-on-surface/20 rounded-full" />
                      <span>{article.publishedAt}</span>
                    </div>
                    <h3 className="text-xl font-extrabold text-primary mb-4 group-hover:text-primary-container transition-colors">{article.title}</h3>
                    <p className="text-sm text-on-surface/60 font-medium leading-relaxed mb-6">{article.excerpt}</p>
                    <button type="button" className="flex items-center gap-2 text-primary font-extrabold text-xs uppercase tracking-widest group-hover:gap-4 transition-all">
                      阅读全文
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <div className="bg-white p-8 rounded-[3rem] soft-shadow border border-outline-variant/10">
              <h4 className="text-xl font-extrabold text-primary mb-8 flex items-center gap-3">
                <Newspaper size={24} className="text-secondary-container" />
                本周推荐
              </h4>
              <p className="text-sm text-on-surface/60 leading-relaxed">
                优先看看护理、喂养和训练这三个主题，通常最适合新手宠物家庭快速入门。
              </p>
            </div>

            <div className="bg-secondary-container p-8 rounded-[3rem] text-on-secondary-container soft-shadow relative overflow-hidden">
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6">
                  <Star size={24} fill="currentColor" />
                </div>
                <h4 className="text-2xl font-extrabold mb-4">邮件订阅</h4>
                <p className="text-sm font-medium opacity-80 leading-relaxed mb-8">
                  留下邮箱，第一时间收到新的宠物护理与领养资讯。
                </p>
                <div className="space-y-4">
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="你的邮箱地址"
                    className="w-full bg-white border border-outline-variant/10 rounded-2xl py-4 px-6 text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                  <button type="button" onClick={handleSubscribe} className="w-full bg-on-secondary-container text-white py-4 rounded-2xl font-extrabold text-sm soft-shadow hover:scale-105 transition-transform">
                    {subscribed ? '已订阅成功' : '立即订阅'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
