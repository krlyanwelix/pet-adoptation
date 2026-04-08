import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Heart, Mail, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function AdoptionSuccess() {
  const location = useLocation();
  const state = location.state as { petName?: string; applicantName?: string; applicationId?: string } | null;

  return (
    <div className="min-h-[calc(100vh-64px)] bg-surface flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary-container rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary-container rounded-full blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-2xl w-full relative z-10">
        <div className="bg-white p-8 lg:p-16 rounded-[4rem] soft-shadow border border-outline-variant/10 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 12, stiffness: 200, delay: 0.2 }}
            className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 soft-shadow"
          >
            <CheckCircle2 size={48} />
          </motion.div>

          <h1 className="text-4xl lg:text-5xl font-extrabold text-primary tracking-tight mb-4">申请已提交</h1>
          <p className="text-lg text-on-surface/60 font-medium mb-12 leading-relaxed">
            {state?.applicantName ? `${state.applicantName}，` : ''}
            你的领养申请已经通过后端成功写入 Supabase。
            {state?.petName ? ` 我们已经收到你对 ${state.petName} 的申请。` : ''}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            <div className="p-6 bg-surface-low rounded-3xl border border-outline-variant/10 text-left">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-container mb-4 soft-shadow">
                <Mail size={20} />
              </div>
              <h4 className="font-extrabold text-primary mb-1">申请编号</h4>
              <p className="text-xs text-on-surface/60 font-medium">{state?.applicationId ?? '已生成并写入数据库'}</p>
            </div>
            <div className="p-6 bg-surface-low rounded-3xl border border-outline-variant/10 text-left">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-secondary-container mb-4 soft-shadow">
                <Heart size={20} />
              </div>
              <h4 className="font-extrabold text-primary mb-1">下一步</h4>
              <p className="text-xs text-on-surface/60 font-medium">工作人员会按申请顺序联系你，继续完成匹配与家访流程。</p>
            </div>
          </div>

          <div className="space-y-4">
            <Link to="/community" className="w-full bg-primary text-white py-5 rounded-2xl font-extrabold text-lg soft-shadow hover:scale-105 transition-transform flex items-center justify-center gap-3">
              看看社区故事
              <ArrowRight size={20} />
            </Link>
            <Link to="/" className="w-full bg-white text-primary py-5 rounded-2xl font-extrabold text-lg soft-shadow hover:bg-surface-low transition-all border border-outline-variant/10 flex items-center justify-center gap-3">
              返回首页
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-outline-variant/10 flex items-center justify-center gap-2 text-primary font-extrabold text-sm uppercase tracking-widest">
            <Heart size={16} fill="currentColor" />
            一次真实落库的领养申请
            <Sparkles size={16} className="text-secondary-container" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
