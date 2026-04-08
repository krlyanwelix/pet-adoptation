import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Activity, ArrowRight, Calendar, ChevronLeft, Heart, Info, MapPin, Shield, Smile, Sparkles, Users, Zap } from 'lucide-react';
import { api } from '@/src/lib/api';
import { cn } from '@/src/lib/utils';
import type { Pet } from '@/src/types';

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pet, setPet] = React.useState<Pet | null>(null);
  const [isLiked, setIsLiked] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [form, setForm] = React.useState({ applicantName: '', applicantEmail: '', message: '' });

  React.useEffect(() => {
    if (!id) {
      navigate('/adopt');
      return;
    }

    api.getPetById(id)
      .then(setPet)
      .catch(() => {
        setError('宠物信息加载失败，请返回列表重试。');
      });
  }, [id, navigate]);

  if (error && !pet) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-red-500 font-medium">{error}</div>;
  }

  if (!pet) {
    return <div className="max-w-7xl mx-auto px-4 py-16 text-on-surface/50">正在加载宠物详情...</div>;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const result = await api.submitAdoption({
        petId: pet.id,
        applicantName: form.applicantName,
        applicantEmail: form.applicantEmail,
        message: form.message,
      });

      navigate('/adoption-success', {
        state: {
          petName: pet.name,
          applicantName: form.applicantName,
          applicationId: result.applicationId,
        },
      });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface pb-24">
      <div className="relative h-[60vh] lg:h-[70vh] overflow-hidden">
        <motion.img
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          src={pet.imageUrl}
          alt={pet.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/20" />

        <div className="absolute top-8 left-8 right-8 flex justify-between items-center z-10">
          <Link to="/adopt" className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white hover:text-primary transition-all soft-shadow">
            <ChevronLeft size={24} />
          </Link>
          <button
            type="button"
            onClick={() => setIsLiked(!isLiked)}
            className={cn(
              'w-12 h-12 backdrop-blur-md rounded-full flex items-center justify-center transition-all soft-shadow',
              isLiked ? 'bg-primary text-white' : 'bg-white/20 text-white hover:bg-white hover:text-primary',
            )}
          >
            <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="absolute bottom-12 left-8 right-8 max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex flex-wrap gap-2 mb-4">
              {pet.tags.map((tag) => (
                <span key={tag} className="px-4 py-1.5 bg-primary-container/20 backdrop-blur-md text-white text-xs font-extrabold rounded-full border border-white/20 tracking-widest">
                  {tag}
                </span>
              ))}
            </div>
            <h1 className="text-6xl lg:text-8xl font-extrabold text-white tracking-tighter mb-2">{pet.name}</h1>
            <div className="flex items-center gap-4 text-white/80 font-bold text-sm tracking-[0.2em]">
              <span>{pet.breed}</span>
              <span className="w-1.5 h-1.5 bg-white/40 rounded-full" />
              <span>{pet.age}</span>
              <span className="w-1.5 h-1.5 bg-white/40 rounded-full" />
              <div className="flex items-center gap-1">
                <MapPin size={14} />
                {pet.location}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: '性别', value: pet.gender, icon: Users },
                { label: '体型', value: pet.size, icon: Activity },
                { label: '体重', value: pet.weight, icon: Zap },
                { label: '性格', value: pet.personality.split('、')[0] ?? pet.personality, icon: Smile },
              ].map((stat) => (
                <div key={stat.label} className="bg-white p-6 rounded-3xl soft-shadow border border-outline-variant/10">
                  <div className="w-10 h-10 bg-surface-low rounded-xl flex items-center justify-center text-primary-container mb-4">
                    <stat.icon size={20} />
                  </div>
                  <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className="text-lg font-extrabold text-primary">{stat.value}</p>
                </div>
              ))}
            </div>

            <section className="bg-white p-10 rounded-[3rem] soft-shadow border border-outline-variant/10">
              <h2 className="text-3xl font-extrabold text-primary mb-8 flex items-center gap-3">
                <Info size={28} className="text-primary-container" />
                关于 {pet.name}
              </h2>
              <p className="text-lg text-on-surface/60 leading-relaxed font-medium mb-10">{pet.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-6 bg-surface-low rounded-2xl border border-outline-variant/10">
                  <h4 className="font-extrabold text-primary mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">
                    <Shield size={18} className="text-green-500" />
                    健康状况
                  </h4>
                  <p className="text-sm text-on-surface/60 font-medium leading-relaxed">{pet.health}</p>
                </div>
                <div className="p-6 bg-surface-low rounded-2xl border border-outline-variant/10">
                  <h4 className="font-extrabold text-primary mb-4 flex items-center gap-2 text-sm uppercase tracking-widest">
                    <Sparkles size={18} className="text-orange-500" />
                    性格亮点
                  </h4>
                  <p className="text-sm text-on-surface/60 font-medium leading-relaxed">{pet.personality}</p>
                </div>
              </div>
            </section>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white p-8 rounded-[3rem] soft-shadow border border-outline-variant/10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-14 h-14 bg-secondary-container/10 text-secondary-container rounded-2xl flex items-center justify-center soft-shadow">
                    <Calendar size={28} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-on-surface/40 uppercase tracking-widest">领养费用</p>
                    <p className="text-2xl font-extrabold text-primary">¥{pet.adoptionFee}</p>
                  </div>
                </div>

                <p className="text-sm text-on-surface/60 font-medium mb-8 leading-relaxed">
                  填写申请后，我们会尽快与您联系，进一步沟通领养安排。
                </p>

                {error && <p className="mb-4 text-sm text-red-500 font-medium">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    required
                    value={form.applicantName}
                    onChange={(event) => setForm((current) => ({ ...current, applicantName: event.target.value }))}
                    placeholder="你的姓名"
                    className="w-full bg-surface-low border border-outline-variant/10 rounded-2xl py-4 px-5 font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <input
                    type="email"
                    required
                    value={form.applicantEmail}
                    onChange={(event) => setForm((current) => ({ ...current, applicantEmail: event.target.value }))}
                    placeholder="邮箱地址"
                    className="w-full bg-surface-low border border-outline-variant/10 rounded-2xl py-4 px-5 font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <textarea
                    value={form.message}
                    onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))}
                    placeholder="想补充的领养说明"
                    className="w-full min-h-28 bg-surface-low border border-outline-variant/10 rounded-2xl py-4 px-5 font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary text-white py-5 rounded-2xl font-extrabold text-lg soft-shadow hover:scale-105 transition-transform flex items-center justify-center gap-3 disabled:opacity-70 disabled:hover:scale-100"
                  >
                    {submitting ? '提交中...' : '提交领养申请'}
                    <ArrowRight size={20} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
