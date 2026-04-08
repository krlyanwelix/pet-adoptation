import React from 'react';
import { motion } from 'motion/react';
import { Heart, MessageCircle, Plus, Share2, Sparkles, Users } from 'lucide-react';
import { api } from '@/src/lib/api';
import { getStoredUser } from '@/src/lib/session';
import type { CommunityPost } from '@/src/types';

function formatTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export default function Community() {
  const [posts, setPosts] = React.useState<CommunityPost[]>([]);
  const [content, setContent] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [publishing, setPublishing] = React.useState(false);
  const [error, setError] = React.useState('');
  const currentUser = getStoredUser();

  React.useEffect(() => {
    api.getPosts()
      .then(setPosts)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : '加载失败'));
  }, []);

  async function handlePublish() {
    if (!content.trim()) {
      return;
    }

    setPublishing(true);
    setError('');
    try {
      const post = await api.createPost({
        authorName: currentUser?.name ?? '热心宠友',
        authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
        content: content.trim(),
        imageUrl: imageUrl.trim() || undefined,
        tags: ['#社区新帖'],
      });
      setPosts((current) => [post, ...current]);
      setContent('');
      setImageUrl('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '发布失败');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-primary-container/10 p-8 rounded-[2.5rem] border border-primary-container/20">
            <h4 className="font-extrabold text-primary mb-6 flex items-center gap-2">
              <Users size={18} />
              社区说明
            </h4>
            <p className="text-sm text-on-surface/70 leading-relaxed">
              分享领养日记、相处心得，或者记录毛孩子带给你的那些温柔时刻。
            </p>
          </div>
        </aside>

        <main className="lg:col-span-6 space-y-8">
          <div className="bg-white p-6 rounded-[2.5rem] soft-shadow border border-outline-variant/10">
            <div className="flex gap-4 mb-4">
              <img
                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop"
                className="w-12 h-12 rounded-full"
                alt="Profile"
                referrerPolicy="no-referrer"
              />
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="分享你和宠物的故事..."
                className="flex-1 bg-surface-low rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none h-24"
              />
            </div>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="可选：图片 URL"
              className="w-full mb-4 bg-surface-low rounded-2xl p-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {error && <p className="mb-4 text-sm text-red-500 font-medium">{error}</p>}
            <div className="flex justify-between items-center pt-4 border-t border-outline-variant/10">
              <div className="flex gap-3 text-on-surface/40">
                <Plus size={20} />
                <Sparkles size={20} />
              </div>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className="bg-primary text-white px-8 py-3 rounded-full font-extrabold text-sm soft-shadow hover:scale-105 transition-transform disabled:opacity-70 disabled:hover:scale-100"
              >
                {publishing ? '发布中...' : '发布动态'}
              </button>
            </div>
          </div>

          {posts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[2.5rem] soft-shadow border border-outline-variant/10 overflow-hidden"
            >
              <div className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img src={post.authorAvatar} className="w-10 h-10 rounded-full" alt={post.authorName} referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="font-extrabold text-primary text-sm">{post.authorName}</h4>
                    <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-widest">{formatTime(post.createdAt)}</p>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-4">
                <p className="text-on-surface/80 leading-relaxed font-medium mb-4">{post.content}</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-xs font-bold text-primary-container">{tag}</span>
                  ))}
                </div>
              </div>

              {post.imageUrl && (
                <div className="aspect-video overflow-hidden">
                  <img src={post.imageUrl} className="w-full h-full object-cover" alt="Post content" referrerPolicy="no-referrer" />
                </div>
              )}

              <div className="p-6 flex items-center gap-8 border-t border-outline-variant/10">
                <button type="button" className="flex items-center gap-2 text-on-surface/60 hover:text-primary transition-colors">
                  <Heart size={20} />
                  <span className="text-sm font-extrabold">{post.likesCount}</span>
                </button>
                <button type="button" className="flex items-center gap-2 text-on-surface/60 hover:text-primary transition-colors">
                  <MessageCircle size={20} />
                  <span className="text-sm font-extrabold">{post.commentsCount}</span>
                </button>
                <button type="button" className="flex items-center gap-2 text-on-surface/60 hover:text-primary transition-colors ml-auto">
                  <Share2 size={20} />
                </button>
              </div>
            </motion.div>
          ))}
        </main>

        <aside className="hidden lg:block lg:col-span-3">
          <div className="bg-secondary-container/20 p-8 rounded-[2.5rem] border border-secondary-container/30 relative overflow-hidden">
            <h4 className="font-extrabold text-primary mb-4 relative z-10">温暖在发生</h4>
            <p className="text-xs font-medium text-on-surface/60 mb-6 relative z-10">
              每一次分享，都可能给正在犹豫领养的人一点勇气和信心。
            </p>
            <Sparkles className="absolute -bottom-4 -right-4 w-24 h-24 opacity-10 rotate-12" />
          </div>
        </aside>
      </div>
    </div>
  );
}
