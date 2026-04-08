import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart, Lock, Mail, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/src/lib/api';
import { setStoredUser } from '@/src/lib/session';

export default function Login() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await api.login({ email, password });
      setStoredUser(user);
      navigate('/');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '登录失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-surface relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-container rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary-container rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="bg-white p-8 lg:p-12 rounded-[3rem] soft-shadow border border-outline-variant/10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-container rounded-2xl text-white soft-shadow mb-6">
              <Heart fill="currentColor" size={32} />
            </div>
            <h1 className="text-3xl font-extrabold text-primary tracking-tight mb-2">欢迎回来</h1>
            <p className="text-on-surface/60 font-medium">登录后可以继续浏览宠物、管理信息并参与社区互动。</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface/40 uppercase tracking-widest ml-1">邮箱</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/30" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-surface-low border border-outline-variant/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface/40 uppercase tracking-widest ml-1">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface/30" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="请输入密码"
                  className="w-full bg-surface-low border border-outline-variant/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                  required
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-white py-4 rounded-2xl font-extrabold text-lg soft-shadow hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:hover:scale-100"
            >
              {loading ? '登录中...' : '登录'}
              <ArrowRight size={20} />
            </button>
          </form>

          <p className="text-center mt-10 text-sm font-medium text-on-surface/60">
            还没有账号？ <Link to="/register" className="text-primary font-extrabold hover:underline">立即注册</Link>
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-on-surface/30 font-bold text-[10px] uppercase tracking-[0.2em]">
          <Sparkles size={12} />
          Pet Hearth
        </div>
      </motion.div>
    </div>
  );
}
