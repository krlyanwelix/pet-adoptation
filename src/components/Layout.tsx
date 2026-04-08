import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Heart, Home, LogOut, Search, Users } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getStoredUser, setStoredUser } from '@/src/lib/session';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [user, setUser] = React.useState(() => getStoredUser());

  React.useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener('storage', syncUser);
    window.addEventListener('focus', syncUser);
    return () => {
      window.removeEventListener('storage', syncUser);
      window.removeEventListener('focus', syncUser);
    };
  }, []);

  const navItems = [
    { path: '/', icon: Home, label: '首页' },
    { path: '/adopt', icon: Search, label: '领养' },
    { path: '/encyclopedia', icon: BookOpen, label: '百科' },
    { path: '/community', icon: Users, label: '社区' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-md border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-container rounded-xl flex items-center justify-center text-white soft-shadow">
              <Heart fill="currentColor" size={24} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-primary">萌宠暖心站</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 flex items-center gap-2',
                    isActive ? 'bg-primary text-white soft-shadow' : 'text-on-surface/60 hover:bg-surface-container hover:text-on-surface',
                  )}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-extrabold text-primary">{user.name}</p>
                <p className="text-xs text-on-surface/50">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStoredUser(null);
                  setUser(null);
                }}
                className="bg-white border border-outline-variant/20 px-4 py-2 rounded-full font-bold text-sm text-primary soft-shadow flex items-center gap-2"
              >
                <LogOut size={16} />
                退出
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-secondary-container text-on-secondary-container px-6 py-2 rounded-full font-bold text-sm soft-shadow hover:scale-105 transition-transform"
            >
              登录
            </Link>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-surface-container-high py-12 border-t border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary-container rounded-lg flex items-center justify-center text-white">
                <Heart fill="currentColor" size={18} />
              </div>
              <span className="text-lg font-bold text-primary">萌宠暖心站</span>
            </div>
            <p className="text-on-surface/60 max-w-sm leading-relaxed">
              我们希望把宠物和真正适合它们的家庭连接起来，也给养宠人持续、可靠的陪伴与支持。
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-primary">快捷入口</h4>
            <ul className="space-y-2 text-sm text-on-surface/60">
              <li><Link to="/adopt">寻找宠物</Link></li>
              <li><Link to="/community">社区故事</Link></li>
              <li><Link to="/encyclopedia">宠物百科</Link></li>
              <li><Link to="/">关于我们</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-primary">联系我们</h4>
            <ul className="space-y-2 text-sm text-on-surface/60">
              <li>hello@pethearth.cn</li>
              <li>上海市徐汇区宠物友好中心 88 号</li>
              <li>400-888-1024</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-outline-variant/10 text-center text-xs text-on-surface/40">
          © 2026 萌宠暖心站，为每一次相遇认真负责。
        </div>
      </footer>
    </div>
  );
}
