import React, { useState, useEffect } from 'react';
import { Palette, Film, TrendingUp, ArrowRight, MessageCircle, Mail, FileText, Play, Eye, Sparkles, Briefcase, Award, CheckCircle2, Maximize2, X, RotateCw, Clapperboard, PenTool, BarChart3 } from 'lucide-react';
import { ProfileData, ProjectItem } from '../types';
import { getOptimizedCover } from '../utils/behanceCovers';
import { useLanguage } from '../context/LanguageContext';

interface HeroProps {
  profile: ProfileData;
  onOpenCustomizer: () => void;
  onOpenResume?: () => void;
  onPlayPromo?: () => void;
  onPlayVideo?: (project: ProjectItem) => void;
  projects?: ProjectItem[];
  onViewImage?: (project: ProjectItem) => void;
}

export const Hero: React.FC<HeroProps> = ({
  profile,
  onOpenCustomizer,
  onOpenResume,
  onPlayPromo,
  onPlayVideo,
  projects,
  onViewImage
}) => {
  const [topPreviewTab, setTopPreviewTab] = useState<'video' | 'graphics'>('video');
  const [isInlinePromoPlaying, setIsInlinePromoPlaying] = useState(false);
  const [isBadgeFlipped, setIsBadgeFlipped] = useState(false);
  const { t, language } = useLanguage();

  const BACK_CARD_PHOTO = 'https://i.postimg.cc/vTvfdmXw/Sunlit-Portrait-by-the-Green-Train-cleaned.png';

  const pillarLabels = language === 'bn'
    ? {
        video: 'ভিডিও এডিটিং প্রজেক্ট',
        graphics: 'গ্রাফিক্স প্রজেক্ট',
        meta: 'মেটা মার্কেটিং প্রজেক্ট',
      }
    : language === 'ar'
    ? {
        video: 'مشروع تحرير الفيديو',
        graphics: 'مشروع الجرافيك',
        meta: 'مشروع إعلانات ميتا',
      }
    : {
        video: 'Video Editing Project',
        graphics: 'Graphics Project',
        meta: 'Meta Marketing Project',
      };

  // Main featured video shown at the top hero preview
  const leadVideo = (projects || []).find(p => p.category === 'video' && (p.id === 'vid-yt-main-promo' || p.videoUrl?.includes('dbi-I7KcFAA')))
    || (projects || []).filter(p => p.category === 'video')[0];
  const featuredVideos = leadVideo ? [leadVideo] : [];
  const featuredGraphics = (projects || []).filter(p => p.category === 'graphics').slice(0, 6);

  const getPromoEmbedUrl = (url?: string) => {
    if (!url) return '';
    let id = '';
    if (url.includes('/shorts/')) id = url.split('/shorts/')[1]?.split('?')[0]?.split('&')[0] || '';
    else if (url.includes('watch?v=')) id = url.split('watch?v=')[1]?.split('&')[0] || '';
    else if (url.includes('youtu.be/')) id = url.split('youtu.be/')[1]?.split('?')[0]?.split('&')[0] || '';
    if (id) return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    return url;
  };

  // Typewriter roles: Graphic Designer, Video Editor, Meta Marketer (cycling one by one as requested)
  const rolesByLang: Record<string, string[]> = {
    bn: ['গ্রাফিক্স ডিজাইনার', 'ভিডিও এডিটর', 'মেটা মার্কেটার'],
    en: ['Graphic Designer', 'Video Editor', 'Meta Marketing Specialist'],
    ar: ['مصمم جرافيك', 'محرر فيديو', 'مسوق إعلانات ميتا']
  };

  const activeRoles = rolesByLang[language] || rolesByLang.bn;
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setRoleIndex(0);
    setDisplayText('');
    setIsDeleting(false);
  }, [language]);

  useEffect(() => {
    const currentWord = activeRoles[roleIndex % activeRoles.length];
    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting) {
      if (displayText.length < currentWord.length) {
        timer = setTimeout(() => {
          setDisplayText(currentWord.slice(0, displayText.length + 1));
        }, 85);
      } else {
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, 1800);
      }
    } else {
      if (displayText.length > 0) {
        timer = setTimeout(() => {
          setDisplayText(currentWord.slice(0, displayText.length - 1));
        }, 40);
      } else {
        setIsDeleting(false);
        setRoleIndex((prev) => (prev + 1) % activeRoles.length);
      }
    }

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, roleIndex, activeRoles]);

  const renderBadgeFace = (photoUrl: string, isBack: boolean) => (
    <div
      className={`lanyard-face ${isBack ? 'lanyard-face-back' : ''} relative rounded-3xl bg-gradient-to-b from-[#071a33] via-[#041122] to-[#020914] border ${
        isBack ? 'border-[#e8d5b5]/45' : 'border-[#e8d5b5]/35'
      } pt-7 px-4 pb-4 sm:pt-8 sm:px-5 sm:pb-5 shadow-[0_30px_65px_-14px_rgba(0,0,0,0.94),0_0_28px_rgba(56,189,248,0.12)] overflow-hidden`}
    >
      {/* Champagne metallic hairline top edge */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#e8d5b5]/75 to-transparent" />

      {/* Real Punched Oval Lanyard Slot Hole */}
      <div
        aria-hidden="true"
        className="absolute top-2.5 left-1/2 -translate-x-1/2 w-14 h-3 rounded-full bg-[#020812] border border-[#e8d5b5]/40 shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]"
      />

      {/* Subtle diagonal glossy sheen across badge surface */}
      <div className="pointer-events-none absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/8 to-transparent shimmer-light-sweep z-20" />

      {/* Portrait Photo */}
      <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden border border-[#e8d5b5]/25 group bg-[#020b18] shadow-inner">
        <img
          id={isBack ? 'profile-display-photo-back' : 'profile-display-photo'}
          src={photoUrl}
          alt={profile.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== window.location.origin + '/profile.png') {
              target.src = '/profile.png';
            }
          }}
        />

        {/* Subtle Shimmer Sheen Passing Across the Photo */}
        <div className="pointer-events-none absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent shimmer-light-sweep" />

        {/* Gradient Vignette at bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#020e18] via-transparent to-transparent opacity-85" />

        {/* Flip-back affordance button for mobile/touch users on back face */}
        {isBack && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsBadgeFlipped(false);
            }}
            aria-label="Flip badge back"
            className="absolute top-3 right-3 z-30 w-8 h-8 rounded-full bg-black/65 hover:bg-black/85 border border-[#e8d5b5]/45 text-[#f5e7cb] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Floating Status Pill */}
        <div className="absolute bottom-3 left-3 right-3 bg-[#031326]/90 backdrop-blur-md rounded-xl p-2.5 border border-sky-500/25 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-semibold text-white">{t.availableBadge}</span>
        </div>
      </div>

      {/* Interactive Promo Button */}
      {onPlayPromo && (
        <button
          type="button"
          onClick={onPlayPromo}
          className="w-full mt-3 py-2.5 px-3 rounded-xl bg-gradient-to-r from-sky-500/20 via-blue-600/30 to-sky-500/20 hover:from-sky-500/35 hover:to-blue-600/40 border border-sky-400/40 text-sky-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-all group cursor-pointer"
        >
          <div className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center text-white group-hover:scale-110 transition-transform shadow-md">
            <Play className="w-2.5 h-2.5 fill-white ml-0.5" />
          </div>
          <span>{t.ctaWatchPromo}</span>
        </button>
      )}

      {/* Profile Card Bottom Info */}
      <div className="mt-3 pt-3 border-t border-sky-950/80 flex items-center justify-between">
        <h3 className="text-sm font-bold text-white tracking-wide">{profile.name}</h3>
        <button
          type="button"
          onClick={onOpenCustomizer}
          className="text-sky-400 hover:text-sky-300 font-medium text-[11px] underline cursor-pointer"
        >
          {t.navSettings}
        </button>
      </div>

      {/* Experience & Projects Stats Grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5 w-full mt-3.5 pt-3.5 border-t border-sky-500/25">
        {/* Stat 1: Experience */}
        <div className="relative group overflow-hidden rounded-xl p-2.5 bg-gradient-to-b from-[#061e38]/95 via-[#03152a]/90 to-[#020b18] border border-sky-500/35 hover:border-cyan-400/60 shadow-md hover:shadow-[0_0_18px_rgba(56,189,248,0.25)] transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-sky-300/80 uppercase tracking-wider">
              {t.statExperience}
            </span>
            <div className="w-5 h-5 rounded-md bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shadow-sm">
              <Briefcase className="w-2.5 h-2.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-[#00e5ff] tracking-tight">
            {t.statExperienceValue || profile.experienceYears || '1 Year'}
          </div>
        </div>

        {/* Stat 2: Completed Projects */}
        <div className="relative group overflow-hidden rounded-xl p-2.5 bg-gradient-to-b from-[#061e38]/95 via-[#03152a]/90 to-[#020b18] border border-sky-500/35 hover:border-cyan-400/60 shadow-md hover:shadow-[0_0_18px_rgba(56,189,248,0.25)] transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-sky-300/80 uppercase tracking-wider">
              {t.statProjects}
            </span>
            <div className="w-5 h-5 rounded-md bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shadow-sm">
              <CheckCircle2 className="w-2.5 h-2.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-white group-hover:text-cyan-200 transition-colors tracking-tight">
            {profile.completedProjects}
          </div>
        </div>

        {/* Stat 3: Average ROAS */}
        <div className="relative group overflow-hidden rounded-xl p-2.5 bg-gradient-to-b from-[#04241d]/95 via-[#021713]/90 to-[#010c09] border border-emerald-500/35 hover:border-emerald-400/60 shadow-md hover:shadow-[0_0_18px_rgba(16,185,129,0.25)] transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-wider">
              {t.statRoas}
            </span>
            <div className="w-5 h-5 rounded-md bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-sm">
              <TrendingUp className="w-2.5 h-2.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-emerald-400 tracking-tight">
            {profile.avgRoas}
          </div>
        </div>

        {/* Stat 4: Client Satisfaction */}
        <div className="relative group overflow-hidden rounded-xl p-2.5 bg-gradient-to-b from-[#241c06]/95 via-[#181203]/90 to-[#0c0901] border border-amber-500/35 hover:border-amber-400/60 shadow-md hover:shadow-[0_0_18px_rgba(245,158,11,0.25)] transition-all duration-300 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] font-bold text-amber-300/80 uppercase tracking-wider">
              {t.statSatisfaction}
            </span>
            <div className="w-5 h-5 rounded-md bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-sm">
              <Award className="w-2.5 h-2.5" />
            </div>
          </div>
          <div className="text-base sm:text-lg font-black text-amber-400 tracking-tight">
            {profile.clientSatisfaction}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="hero"
      className="relative min-h-[80vh] pt-24 pb-4 lg:pt-28 lg:pb-6 overflow-x-clip bg-transparent"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* LEFT SIDE: Luxury Hanging Lanyard ID Badge (Always Swings + 3D Flips to Back Photo) */}
          <div id="hero-left-profile" className="lg:col-span-5 flex justify-center lg:justify-start order-1 lg:sticky lg:top-20 pt-10 sm:pt-12 lg:pt-10">
            <div className="relative w-full max-w-[390px] sm:max-w-[420px] lg:max-w-[445px] xl:max-w-[455px]">
              {/* Subtle pivot anchor ring mounted above the strap */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-[108px] sm:-top-[122px] left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
              >
                <div className="w-9 h-2.5 rounded-full bg-gradient-to-b from-[#f3e6cc] via-slate-400 to-slate-800 shadow-[0_2px_12px_rgba(0,0,0,0.85)] border border-[#e8d5b5]/40" />
              </div>

              {/* Continuously swinging pendulum wrapper (NEVER stops on hover!) */}
              <div className="relative lanyard-swing-idle">
                {/* Woven Hanging Ribbon / Lanyard Strap coming down from above */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[104px] sm:-top-[116px] left-1/2 -translate-x-1/2 w-10 sm:w-11 h-[108px] sm:h-[120px] lanyard-strap-weave z-20 flex items-center justify-center overflow-hidden rounded-b-sm"
                >
                  {/* Gold/champagne side stitching threads */}
                  <span className="absolute inset-y-0 left-1 w-[1px] border-l border-dashed border-[#e8d5b5]/50" />
                  <span className="absolute inset-y-0 right-1 w-[1px] border-r border-dashed border-[#e8d5b5]/50" />
                  {/* Subtle woven vertical brand text */}
                  <span
                    className="text-[8px] font-extrabold tracking-[0.28em] text-[#f0e0c0]/80 uppercase select-none whitespace-nowrap"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                  >
                    KAWSER
                  </span>
                </div>

                {/* Brushed Metal Swivel Clasp & Split Ring connecting strap to badge */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
                >
                  <div className="w-11 sm:w-12 h-3.5 rounded-t-sm rounded-b-md bg-gradient-to-b from-[#f5e7cb] via-slate-300 to-slate-700 border border-[#f5e7cb]/45 shadow-[0_3px_10px_rgba(0,0,0,0.78)] flex items-center justify-around px-1.5">
                    <span className="w-1 h-1 rounded-full bg-slate-900/75" />
                    <span className="w-1 h-1 rounded-full bg-slate-900/75" />
                  </div>
                  <div className="w-3 h-2.5 bg-gradient-to-r from-slate-500 via-[#f3e6cc] to-slate-600 rounded-b-sm shadow" />
                  <div className="w-5 h-6 -mt-0.5 rounded-full border-[3px] border-[#e8d5b5] bg-transparent shadow-[0_2px_8px_rgba(0,0,0,0.82)]" />
                </div>

                {/* Outer Luxury Aura Halo */}
                <div className="absolute -inset-2 bg-gradient-to-tr from-[#e8d5b5]/18 via-sky-500/20 to-cyan-400/22 rounded-3xl blur-2xl opacity-75 animate-border-glow" />

                {/* 3D Flip Scene (flips smoothly on hover & tap/click while still swinging!) */}
                <div
                  className="lanyard-flip-scene relative w-full cursor-pointer"
                  onClick={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.closest('button, a')) return;
                    setIsBadgeFlipped((prev) => !prev);
                  }}
                >
                  <div className={`lanyard-flip-inner ${isBadgeFlipped ? 'is-flipped' : ''}`}>
                    {/* Front face: full ID badge with primary portrait */}
                    {renderBadgeFace(profile.avatarUrl || '/profile.png', false)}
                    {/* Back face: identical full ID badge with ONLY portrait image replaced */}
                    {renderBadgeFace(BACK_CARD_PHOTO, true)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Concise Info, Specialties, Modern CTAs & Large Previews */}
          <div id="hero-right-documents" className="lg:col-span-7 flex flex-col items-start text-left order-2">
            
            {/* Main Greeting & Name */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3">
              <span className="block text-sky-400 text-base sm:text-lg font-medium mb-1">
                {t.helloIm}
              </span>
              <span className="text-gradient-hero-name block font-black">
                {profile.name}
              </span>
            </h1>

            {/* Dynamic Typewriter Roles (User Requested: Graphic Designer, Video Editor, Meta Marketer one by one) */}
            <div className="flex items-center flex-wrap gap-2 mb-5 min-h-[42px] px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-[#031d3b]/90 via-[#03162b]/70 to-transparent border border-sky-500/30 shadow-lg">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-base sm:text-xl lg:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#00e5ff] via-sky-300 to-cyan-300 tracking-wide">
                {displayText}
              </span>
              <span className="inline-block w-[2.5px] h-5 sm:h-6 bg-cyan-400 animate-pulse rounded-sm shadow-[0_0_10px_#00e5ff]" />
            </div>

            {/* Three Iconic Luxury Elongated Banners Stacked One Below Another */}
            <div className="flex flex-col gap-3 w-full mb-5">
              {/* Row 1: Video Editing Project */}
              <a
                href="#slot-video"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('slot-video')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="relative group overflow-hidden rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 bg-gradient-to-r from-[#071c36] via-[#041224] to-[#020812] border border-[#e8d5b5]/25 hover:border-sky-300/75 hover:shadow-[0_14px_40px_-10px_rgba(14,165,233,0.4)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-sky-300/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex-shrink-0 bg-gradient-to-br from-sky-400/20 via-sky-500/10 to-transparent border border-sky-300/40 flex items-center justify-center text-sky-300 shadow-[0_8px_24px_rgba(14,165,233,0.28)] group-hover:scale-105 group-hover:bg-sky-400 group-hover:text-slate-950 transition-all duration-300">
                    <Clapperboard className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.9]" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-sky-200 transition-colors tracking-tight truncate">
                    {pillarLabels.video}
                  </h2>
                </div>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400/80 group-hover:text-sky-200 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
              </a>

              {/* Row 2: Graphics Project */}
              <a
                href="#slot-graphics"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('slot-graphics')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="relative group overflow-hidden rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 bg-gradient-to-r from-[#160c2c] via-[#0c071b] to-[#04020a] border border-[#e8d5b5]/25 hover:border-purple-300/75 hover:shadow-[0_14px_40px_-10px_rgba(168,85,247,0.4)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-300/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex-shrink-0 bg-gradient-to-br from-purple-400/20 via-fuchsia-500/10 to-transparent border border-purple-300/40 flex items-center justify-center text-purple-300 shadow-[0_8px_24px_rgba(168,85,247,0.28)] group-hover:scale-105 group-hover:bg-purple-400 group-hover:text-slate-950 transition-all duration-300">
                    <PenTool className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.9]" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-purple-200 transition-colors tracking-tight truncate">
                    {pillarLabels.graphics}
                  </h2>
                </div>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400/80 group-hover:text-purple-200 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
              </a>

              {/* Row 3: Meta Marketing Project */}
              <a
                href="#slot-meta"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('slot-meta')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="relative group overflow-hidden rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 bg-gradient-to-r from-[#06231d] via-[#031512] to-[#010a08] border border-[#e8d5b5]/25 hover:border-emerald-300/75 hover:shadow-[0_14px_40px_-10px_rgba(16,185,129,0.4)] transition-all duration-300 ease-out hover:-translate-y-0.5 active:scale-[0.99] flex items-center justify-between gap-4 cursor-pointer"
              >
                <span className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-300/70 to-transparent opacity-60 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-center gap-4 min-w-0">
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex-shrink-0 bg-gradient-to-br from-emerald-400/20 via-teal-500/10 to-transparent border border-emerald-300/40 flex items-center justify-center text-emerald-300 shadow-[0_8px_24px_rgba(16,185,129,0.28)] group-hover:scale-105 group-hover:bg-emerald-400 group-hover:text-slate-950 transition-all duration-300">
                    <BarChart3 className="w-6 h-6 sm:w-7 sm:h-7 stroke-[1.9]" />
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-100 group-hover:text-emerald-200 transition-colors tracking-tight truncate">
                    {pillarLabels.meta}
                  </h2>
                </div>
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400/80 group-hover:text-emerald-200 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
              </a>
            </div>

            {/* 
              MODERN 3 PRIMARY CTA BUTTONS + CV Pill
              Upgraded with 2026 aesthetics: high-contrast neon borders, tactile depth, pulsing glows, and responsive minimum 44px touch targets.
            */}
            <div id="hero-modern-cta-trio" className="flex flex-wrap items-center gap-2.5 w-full mb-4">
              {/* Button 1: Modern Play Promo Reel */}
              {onPlayPromo && (
                <button
                  id="hero-btn-play-promo-action"
                  type="button"
                  onClick={onPlayPromo}
                  className="relative group inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-extrabold text-slate-950 bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 hover:from-sky-300 hover:to-cyan-200 rounded-2xl transition-all duration-300 shadow-[0_0_24px_rgba(56,189,248,0.4)] hover:shadow-[0_0_35px_rgba(56,189,248,0.7)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer min-h-[44px] overflow-hidden"
                >
                  {/* Subtle shine sweep */}
                  <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-[300%] transition-transform duration-1000 ease-out" />
                  
                  <span className="relative w-6 h-6 rounded-full bg-slate-950 text-cyan-300 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                    <Play className="w-3 h-3 fill-cyan-300 ml-0.5" />
                  </span>
                  <span className="relative tracking-wide">{t.ctaWatchPromo}</span>
                </button>
              )}

              {/* Button 2: Modern Direct WhatsApp Chat */}
              <a
                id="hero-btn-whatsapp"
                href={`https://wa.me/${(profile.whatsappNumber || '8801953941415').replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hello Md Kawser Ahmad, I visited your portfolio and would like to discuss a project with you.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-bold text-emerald-300 hover:text-white bg-gradient-to-r from-emerald-950/70 via-[#04281f]/80 to-emerald-950/70 hover:from-emerald-900/90 hover:to-teal-900/90 border border-emerald-400/50 hover:border-emerald-300 rounded-2xl transition-all duration-300 shadow-[0_4px_20px_rgba(5,150,105,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:scale-[1.02] active:scale-[0.98] min-h-[44px]"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <MessageCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                <span>{t.ctaWhatsApp}</span>
              </a>

              {/* Button 4: Modern Direct Email / Hire Option */}
              <a
                id="hero-btn-email"
                href={`mailto:${profile.email || 'mdkawserahmad2006@gmail.com'}?subject=${encodeURIComponent('Project Hiring Inquiry - Md Kawser Ahmad')}&body=${encodeURIComponent('Hello Md Kawser Ahmad,\n\nI visited your portfolio and would like to hire you / discuss a project with you.')}`}
                className="group inline-flex items-center justify-center gap-2.5 px-5 py-3 text-xs sm:text-sm font-bold text-sky-300 hover:text-white bg-gradient-to-r from-sky-950/70 via-[#031d38]/80 to-sky-950/70 hover:from-sky-900/90 hover:to-cyan-900/90 border border-sky-400/50 hover:border-sky-300 rounded-2xl transition-all duration-300 shadow-[0_4px_20px_rgba(2,132,199,0.25)] hover:shadow-[0_0_25px_rgba(56,189,248,0.5)] hover:scale-[1.02] active:scale-[0.98] min-h-[44px]"
              >
                <Mail className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
                <span>{t.ctaEmail}</span>
              </a>

              {/* Complementary CV / Resume Button */}
              {onOpenResume && (
                <button
                  id="hero-btn-resume"
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-sky-200 hover:text-white bg-[#06203d]/80 hover:bg-[#0a2e58] border border-sky-500/30 hover:border-sky-400 rounded-xl transition-all cursor-pointer min-h-[40px]"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t.ctaResume}</span>
                </button>
              )}
            </div>

            {/* 
              TOP PREVIEW STRIP: SUBSTANTIALLY LARGER, PROMINENT VIDEO PREVIEW CARDS
              User Request: Lifted up with tighter spacing, eliminating empty void.
            */}
            <div className="w-full pt-3 border-t border-sky-500/20">
              <div className="flex items-center justify-between mb-2">
                {/* Switcher: Featured Videos vs Graphic Works */}
                <div className="flex items-center gap-1.5 bg-[#031528] p-1 rounded-xl border border-sky-500/25">
                  <button
                    type="button"
                    onClick={() => setTopPreviewTab('video')}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      topPreviewTab === 'video'
                        ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-slate-950 shadow-md scale-100'
                        : 'text-navy-mist hover:text-white hover:bg-sky-500/10'
                    }`}
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>{t.topPreviewVideos} ({featuredVideos.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsInlinePromoPlaying(false);
                      setTopPreviewTab('graphics');
                    }}
                    className={`flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      topPreviewTab === 'graphics'
                        ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 shadow-md scale-100'
                        : 'text-navy-mist hover:text-white hover:bg-sky-500/10'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5" />
                    <span>{t.topPreviewGraphics} ({featuredGraphics.length})</span>
                  </button>
                </div>

                <a
                  href={topPreviewTab === 'video' ? '#slot-video' : '#slot-graphics'}
                  onClick={(e) => {
                    e.preventDefault();
                    const targetId = topPreviewTab === 'video' ? 'slot-video' : 'slot-graphics';
                    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{t.seeAll}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* View 1: Unique 3D Cinema Stage Promo Showcase (Inline Play + Fullscreen Theater) */}
              {topPreviewTab === 'video' && featuredVideos[0] && (
                <div className="animate-in fade-in duration-300 relative pt-1">
                  {/* Ambient projection backlight halo */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -inset-3 rounded-3xl blur-2xl transition-opacity duration-500 ${
                      isInlinePromoPlaying
                        ? 'bg-gradient-to-r from-sky-500/30 via-cyan-400/25 to-blue-600/30 opacity-100'
                        : 'bg-gradient-to-r from-sky-500/18 via-cyan-400/12 to-blue-600/18 opacity-80'
                    }`}
                  />

                  <div
                    className={`promo-stage-tilt ${isInlinePromoPlaying ? 'is-playing' : ''} relative overflow-hidden rounded-2xl sm:rounded-3xl border border-sky-400/45 bg-gradient-to-br from-[#041932] via-[#061f3d] to-[#020c1b] p-3 sm:p-4 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.9)] hover:border-cyan-300/80 group`}
                  >
                    {/* Minimal cinema top light edge */}
                    <div className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />

                    <div className="relative z-10 flex flex-col gap-3">
                      {/* 16:9 Viewfinder Stage Container */}
                      <div className="relative w-full aspect-[16/9] max-h-[320px] sm:max-h-[345px] rounded-2xl overflow-hidden border border-sky-400/35 bg-black shadow-2xl">
                        {/* Subtle editor viewfinder corner ticks */}
                        {!isInlinePromoPlaying && (
                          <>
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-cyan-300/80 z-20 rounded-tl-sm" />
                            <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-cyan-300/80 z-20 rounded-tr-sm" />
                            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-cyan-300/80 z-20 rounded-bl-sm" />
                            <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-cyan-300/80 z-20 rounded-br-sm" />
                          </>
                        )}

                        {isInlinePromoPlaying ? (
                          <>
                            <iframe
                              src={getPromoEmbedUrl(featuredVideos[0].videoUrl)}
                              title={featuredVideos[0].title}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              referrerPolicy="strict-origin-when-cross-origin"
                              allowFullScreen
                            />
                            <button
                              type="button"
                              onClick={() => setIsInlinePromoPlaying(false)}
                              aria-label="Close inline video"
                              className="absolute top-2.5 right-2.5 z-30 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsInlinePromoPlaying(true)}
                            className="relative w-full h-full cursor-pointer group/poster text-left focus:outline-none block"
                            title={`Play ${featuredVideos[0].title}`}
                          >
                            <img
                              src={featuredVideos[0].coverImage}
                              alt={featuredVideos[0].title}
                              className={`w-full h-full object-cover ${featuredVideos[0].coverImage === '/profile.png' ? 'object-top' : 'object-center'} group-hover/poster:scale-105 transition-transform duration-700 ease-out`}
                              loading="eager"
                              decoding="async"
                              onError={(e) => {
                                const target = e.currentTarget;
                                if (target.src !== window.location.origin + '/profile.png') {
                                  target.src = '/profile.png';
                                }
                              }}
                            />

                            {/* Contrast scrim */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/15 pointer-events-none" />

                            {/* Radiating ring + Play trigger in center */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full border border-cyan-300/45 group-hover/poster:scale-125 group-hover/poster:opacity-0 transition-all duration-700" />
                              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-sky-400 via-cyan-300 to-sky-400 text-slate-950 flex items-center justify-center group-hover/poster:scale-110 transition-transform shadow-[0_0_40px_rgba(56,189,248,0.85)]">
                                <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-slate-950 ml-0.5 text-slate-950" />
                              </div>
                            </div>

                            {/* Minimal glowing timeline bar at bottom edge */}
                            <div className="absolute bottom-0 inset-x-0 h-1 bg-white/15">
                              <div className="h-full w-1/3 bg-gradient-to-r from-sky-400 to-cyan-300 group-hover/poster:w-full transition-all duration-700 ease-out" />
                            </div>
                          </button>
                        )}
                      </div>

                      {/* Stage Control Footer */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
                        <h4 className="text-base sm:text-lg font-extrabold text-white group-hover:text-cyan-200 transition-colors leading-snug truncate">
                          {featuredVideos[0].title}
                        </h4>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => setIsInlinePromoPlaying((prev) => !prev)}
                            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400 hover:from-sky-300 hover:to-cyan-200 text-slate-950 text-xs sm:text-sm font-extrabold transition-all duration-200 shadow-md shadow-sky-500/40 hover:scale-[1.02] cursor-pointer whitespace-nowrap"
                          >
                            {isInlinePromoPlaying ? (
                              <>
                                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-950" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-slate-950 text-slate-950" />
                                <span>{t.ctaWatchPromo}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setIsInlinePromoPlaying(false);
                              if (onPlayVideo) {
                                onPlayVideo(featuredVideos[0]);
                              } else {
                                document.getElementById('slot-video')?.scrollIntoView({ behavior: 'smooth' });
                              }
                            }}
                            title="Open fullscreen player"
                            aria-label="Open fullscreen player"
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#051d38] hover:bg-[#092d54] border border-sky-400/35 hover:border-cyan-300 text-sky-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Maximize2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* View 2: Top Graphic Designs (Enlarged, Clear High-Res Cards) */}
              {topPreviewTab === 'graphics' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 animate-in fade-in duration-200">
                  {featuredGraphics.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => {
                        if (onViewImage) {
                          onViewImage(project);
                        } else {
                          document.getElementById('slot-graphics')?.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      className="group relative aspect-square rounded-2xl overflow-hidden border border-sky-500/30 hover:border-cyan-300 transition-all duration-300 bg-[#020b18] shadow-md hover:shadow-[0_0_20px_rgba(56,189,248,0.3)] hover:scale-105 cursor-pointer text-left focus:outline-none"
                      title={`${project.title}`}
                    >
                      <img
                        src={getOptimizedCover(project)}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src !== window.location.origin + '/profile.png') {
                            target.src = '/profile.png';
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-80 group-hover:opacity-40 transition-opacity" />
                      
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-cyan-950/60">
                        <div className="w-8 h-8 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow-lg">
                          <Eye className="w-4 h-4 text-slate-950" />
                        </div>
                      </div>

                      <div className="absolute bottom-1.5 left-2 right-2 pointer-events-none">
                        <p className="text-[10px] font-bold text-white truncate drop-shadow">
                          {project.title.replace(' Project', '').replace(' Creative', '')}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
