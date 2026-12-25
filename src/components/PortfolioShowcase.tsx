import React, { useRef, useState, useEffect } from 'react';
import {
  Play,
  Eye,
  TrendingUp,
  Sparkles,
  Film,
  Palette,
  BarChart3,
  PlusCircle,
  ArrowUpRight,
  Target,
} from 'lucide-react';
import { ProjectItem, ProjectCategory } from '../types';
import { getOptimizedCover } from '../utils/behanceCovers';
import { useLanguage } from '../context/LanguageContext';
import { CoverflowCarousel } from './CoverflowCarousel';

interface PortfolioShowcaseProps {
  projects: ProjectItem[];
  onPlayVideo: (project: ProjectItem) => void;
  onViewImage: (project: ProjectItem) => void;
  onViewMetaCase: (project: ProjectItem) => void;
  onOpenCustomizer: () => void;
  activeCategory: ProjectCategory;
  onCategoryChange: (category: ProjectCategory) => void;
}

interface SlotAnimStyle {
  shell: React.CSSProperties;
  stage: React.CSSProperties;
}

const META_BAR_HEIGHTS = [34, 48, 60, 74, 88, 100];

export const PortfolioShowcase: React.FC<PortfolioShowcaseProps> = ({
  projects,
  onPlayVideo,
  onViewImage,
  onViewMetaCase,
  onOpenCustomizer,
  activeCategory,
  onCategoryChange,
}) => {
  const { t } = useLanguage();
  const videoSlotRef = useRef<HTMLDivElement>(null);
  const graphicsSlotRef = useRef<HTMLDivElement>(null);
  const metaSlotRef = useRef<HTMLDivElement>(null);
  const [slotStyles, setSlotStyles] = useState<Record<string, SlotAnimStyle>>({});

  // Dramatic scroll-linked "rising out from below" stage entrance for all 3 carousels.
  // Outer shell rises boldly from deep below with smooth perspective tilt settling flat at center;
  // inner carousel deck performs a secondary parallax lift so cards feel like they emerge out of the frame.
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setSlotStyles({});
      return;
    }

    let rafId = 0;

    const updateTransforms = () => {
      const vh = window.innerHeight || 800;
      const focalY = vh * 0.52;
      const next: Record<string, SlotAnimStyle> = {};
      const entries = [
        { id: 'slot-video', el: videoSlotRef.current },
        { id: 'slot-graphics', el: graphicsSlotRef.current },
        { id: 'slot-meta', el: metaSlotRef.current },
      ];

      entries.forEach(({ id, el }) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const elCenter = rect.top + rect.height * 0.5;
        // Raw signed progress relative to viewport center: +1 = deep below, 0 = centered, -1 = above
        const raw = (elCenter - focalY) / (vh * 0.78);
        const clamped = Math.max(-1.25, Math.min(1.25, raw));
        const below = Math.max(0, Math.min(1, clamped)); // 0..1 entering from below
        const above = Math.max(0, Math.min(1, -clamped)); // 0..1 exiting upward

        // Cubic ease-out curve for crisp decisive rise & gentle lock-in
        const easeBelow = 1 - Math.pow(1 - below, 1.35);
        const easeAbove = Math.pow(above, 1.25);

        // Dramatic bottom-to-top emergence from outside (+210px shell + +85px inner deck)
        const shellY = below > 0 ? easeBelow * 210 : -easeAbove * 75;
        const shellScale = below > 0 ? 1 - easeBelow * 0.09 : 1 - easeAbove * 0.06;
        const shellOpacity =
          below > 0
            ? Math.max(0, 1 - Math.pow(below, 1.45) * 1.12)
            : Math.max(0.08, 1 - Math.pow(above, 1.35) * 0.96);
        const rotateX = below > 0 ? easeBelow * 12 : -easeAbove * 5;

        // Secondary lift inside the slot so the carousel visibly ascends out of the stage
        const deckY = below > 0 ? easeBelow * 88 : -easeAbove * 28;
        const deckOpacity =
          below > 0 ? Math.max(0, 1 - Math.pow(below, 1.2) * 1.22) : Math.max(0.15, 1 - above * 0.85);

        next[id] = {
          shell: {
            opacity: shellOpacity,
            transform: `perspective(1400px) translate3d(0, ${shellY.toFixed(1)}px, 0) scale(${shellScale.toFixed(3)}) rotateX(${rotateX.toFixed(2)}deg)`,
            transformOrigin: 'center bottom',
            transition: 'opacity 110ms linear, transform 120ms ease-out',
            willChange: 'transform, opacity',
          },
          stage: {
            opacity: deckOpacity,
            transform: `translate3d(0, ${deckY.toFixed(1)}px, 0)`,
            transition: 'opacity 120ms linear, transform 140ms ease-out',
            willChange: 'transform, opacity',
          },
        };
      });

      setSlotStyles(next);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTransforms);
    };

    updateTransforms();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activeCategory]);

  // Separate projects by category so each has its own independent 3D carousel stage
  const videoProjects = projects.filter((p) => p.category === 'video');
  const graphicsProjects = projects.filter((p) => p.category === 'graphics');
  const metaProjects = projects.filter((p) => p.category === 'meta');

  const slotTabs = [
    { id: 'all' as ProjectCategory, label: t.filterAll, icon: Sparkles, count: projects.length },
    { id: 'video' as ProjectCategory, label: t.filterVideos, icon: Film, count: videoProjects.length },
    { id: 'graphics' as ProjectCategory, label: t.filterGraphics, icon: Palette, count: graphicsProjects.length },
    { id: 'meta' as ProjectCategory, label: t.filterMeta, icon: TrendingUp, count: metaProjects.length },
  ];

  // Larger tall portrait editorial card dimensions for full-screen presence
  const tallCardWidth = 'w-[82vw] max-w-[380px] sm:w-[400px] lg:w-[440px] xl:w-[470px]';
  const tallStageHeight = 'min-h-[520px] sm:min-h-[590px] lg:min-h-[640px]';

  return (
    <section
      id="portfolio"
      className="relative pt-4 pb-20 lg:pt-6 lg:pb-28 bg-transparent overflow-x-clip"
    >
      {/* Background Studio Glows */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-between overflow-hidden">
        <div className="w-[500px] h-[500px] bg-sky-950/20 rounded-full blur-[140px] -translate-x-1/2" />
        <div className="w-[500px] h-[500px] bg-blue-950/20 rounded-full blur-[140px] translate-x-1/2" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            <span className="text-white">{t.featured} </span>
            <span className="text-gradient-cyan-teal">{t.projects}</span>
          </h2>

          <div className="flex items-center gap-3">
            <button
              id="btn-add-project-link"
              onClick={onOpenCustomizer}
              className="px-3.5 py-2 rounded-xl bg-[#051c33] hover:bg-[#092d52] border border-sky-500/30 hover:border-sky-400/60 text-sky-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              title="Add or edit video & project links"
            >
              <PlusCircle className="w-3.5 h-3.5 text-sky-400" />
              <span>{t.linkWorks}</span>
            </button>
          </div>
        </div>

        {/* Category Slot Switcher Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-12 scrollbar-none border-b border-sky-500/15">
          {slotTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onCategoryChange(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'btn-cyan-gradient text-white shadow-md shadow-sky-500/30'
                    : 'bg-[#041930] hover:bg-[#072648] text-navy-mist hover:text-white border border-sky-500/20 hover:border-sky-400/40'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-sky-400'}`} />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-black/25 text-white' : 'bg-[#08294c] text-sky-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* SLOT 1: VIDEO EDITING TALL 3D COVERFLOW CAROUSEL                          */}
        {/* ========================================================================= */}
        {(activeCategory === 'all' || activeCategory === 'video') && (
          <div className="pt-10 pb-12 -mt-10 mb-8 sm:mb-16 overflow-y-clip">
            <div
              ref={videoSlotRef}
              id="slot-video"
              style={slotStyles['slot-video']?.shell}
              className="relative py-10 sm:py-14 px-1 sm:px-4 lg:px-6 rounded-[28px] bg-[#020812] border border-[#e8d5b5]/16 shadow-[0_32px_96px_rgba(0,0,0,0.92)]"
            >
              {/* Luxury Champagne Top Hairline Accent */}
              <div className="pointer-events-none absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-[#e8d5b5]/45 to-transparent" />

              <div className="mb-6 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {t.filterVideos}
                </h3>
                <div className="mx-auto mt-2.5 h-px w-14 bg-gradient-to-r from-transparent via-sky-400/70 to-transparent" />
              </div>

              <div style={slotStyles['slot-video']?.stage}>
                <CoverflowCarousel<ProjectItem>
                  items={videoProjects}
                  accentColor="sky"
                  autoPlayMs={2800}
                  cardWidthClass={tallCardWidth}
                  heightClass={tallStageHeight}
                  ariaLabel={t.filterVideos}
                  renderItem={(project, isCenter) => (
                    <div
                      className={`relative rounded-2xl overflow-hidden border flex flex-col group transition-all duration-300 ease-out bg-gradient-to-b from-[#07182c] via-[#030e1c] to-[#01060e] ${
                        isCenter
                          ? 'border-[#e8d5b5]/50 shadow-[0_28px_65px_rgba(0,0,0,0.85),0_0_38px_rgba(14,165,233,0.28)]'
                          : 'border-white/10 shadow-2xl'
                      }`}
                    >
                      {/* Top Accent Hairline on Active Card */}
                      <div
                        className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-sky-300 to-transparent transition-opacity duration-300 z-30 ${
                          isCenter ? 'opacity-100' : 'opacity-0'
                        }`}
                      />

                      {/* Tall Editorial Media Frame */}
                      <div
                        className="relative h-[360px] sm:h-[415px] lg:h-[455px] bg-[#01060d] overflow-hidden cursor-pointer"
                        onClick={() => onPlayVideo(project)}
                      >
                        {/* Ambient Blurred Poster Backdrop (eliminates bare gray bars for both 16:9 & 9:16) */}
                        <img
                          src={project.coverImage}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45"
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-[#020912]/30" />

                        {/* Crisp Full-Width Foreground Artwork */}
                        {project.isVertical ? (
                          <img
                            src={project.coverImage}
                            alt={project.title}
                            className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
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
                        ) : (
                          <div className="relative z-10 w-full h-full flex items-center justify-center">
                            <img
                              src={project.coverImage}
                              alt={project.title}
                              className="w-full h-[76%] object-cover object-center shadow-[0_14px_38px_rgba(0,0,0,0.65)] group-hover:scale-[1.04] transition-transform duration-700 ease-out"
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
                          </div>
                        )}

                        {/* Refined Vignette Scrim */}
                        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#030e1c] via-transparent to-black/35" />

                        {/* Play Trigger */}
                        <div className="absolute inset-0 z-20 flex items-center justify-center">
                          <div className="w-15 h-15 sm:w-16 sm:h-16 rounded-full bg-[#041529]/75 backdrop-blur-md border border-[#e8d5b5]/45 flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.65)] group-hover:bg-sky-400 group-hover:border-sky-200 group-hover:scale-110 transition-all duration-300">
                            <Play className="w-6 h-6 fill-white ml-0.5 text-white group-hover:fill-slate-950 group-hover:text-slate-950 transition-colors" />
                          </div>
                        </div>

                        {project.isVertical && (
                          <span className="absolute top-3.5 right-3.5 z-20 px-3 py-0.5 rounded-full bg-black/55 border border-[#e8d5b5]/35 text-[10px] font-semibold tracking-wider uppercase text-[#f3e6cf] backdrop-blur-md">
                            Short
                          </span>
                        )}
                      </div>

                      {/* Sleek Footer */}
                      <div className="px-5 sm:px-6 pt-4 pb-5 sm:pb-6 flex flex-col gap-3.5 relative z-20 bg-gradient-to-b from-[#030e1c] to-[#01060e] border-t border-white/6">
                        <h4 className="text-base sm:text-lg font-bold text-white tracking-tight truncate group-hover:text-sky-200 transition-colors">
                          {project.title}
                        </h4>

                        <button
                          type="button"
                          onClick={() => onPlayVideo(project)}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#08223f] via-[#0c3158] to-[#08223f] hover:from-sky-400 hover:to-cyan-300 hover:text-slate-950 border border-sky-400/35 hover:border-sky-200 text-white text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all duration-300 shadow-inner cursor-pointer group/btn"
                        >
                          <Play className="w-4 h-4 fill-current text-sky-300 group-hover/btn:text-slate-950 transition-colors" />
                          <span>Watch</span>
                        </button>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLOT 2: GRAPHIC DESIGN TALL 3D COVERFLOW CAROUSEL                         */}
        {/* ========================================================================= */}
        {(activeCategory === 'all' || activeCategory === 'graphics') && (
          <div className="pt-10 pb-12 -mt-10 mb-8 sm:mb-16 overflow-y-clip">
            <div
              ref={graphicsSlotRef}
              id="slot-graphics"
              style={slotStyles['slot-graphics']?.shell}
              className="relative py-10 sm:py-14 px-1 sm:px-4 lg:px-6 rounded-[28px] bg-[#020812] border border-[#e8d5b5]/16 shadow-[0_32px_96px_rgba(0,0,0,0.92)]"
            >
              {/* Luxury Champagne Top Hairline Accent */}
              <div className="pointer-events-none absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-[#e8d5b5]/45 to-transparent" />

              <div className="mb-6 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {t.filterGraphics}
                </h3>
                <div className="mx-auto mt-2.5 h-px w-14 bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent" />
              </div>

              <div style={slotStyles['slot-graphics']?.stage}>
                <CoverflowCarousel<ProjectItem>
                  items={graphicsProjects}
                  accentColor="cyan"
                  autoPlayMs={2800}
                  cardWidthClass={tallCardWidth}
                  heightClass={tallStageHeight}
                  ariaLabel={t.filterGraphics}
                  renderItem={(project, isCenter) => (
                    <div
                      className={`relative rounded-2xl overflow-hidden border flex flex-col group transition-all duration-300 ease-out bg-gradient-to-b from-[#07182c] via-[#030e1c] to-[#01060e] ${
                        isCenter
                          ? 'border-[#e8d5b5]/50 shadow-[0_28px_65px_rgba(0,0,0,0.85),0_0_38px_rgba(6,182,212,0.28)]'
                          : 'border-white/10 shadow-2xl'
                      }`}
                    >
                      {/* Top Accent Hairline on Active Card */}
                      <div
                        className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-300 to-transparent transition-opacity duration-300 z-30 ${
                          isCenter ? 'opacity-100' : 'opacity-0'
                        }`}
                      />

                      {/* Tall Editorial Poster Frame */}
                      <div
                        className="relative h-[360px] sm:h-[415px] lg:h-[455px] bg-[#01060d] overflow-hidden cursor-pointer"
                        onClick={() => onViewImage(project)}
                      >
                        <img
                          src={getOptimizedCover(project)}
                          alt={project.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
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

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030e1c] via-transparent to-black/25" />

                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 bg-[#020b18]/55 backdrop-blur-xs">
                          <div className="w-14 h-14 rounded-full bg-cyan-300 text-slate-950 flex items-center justify-center shadow-[0_0_28px_rgba(34,211,238,0.65)] group-hover:scale-110 transition-transform">
                            <Eye className="w-6 h-6 stroke-[2.25]" />
                          </div>
                        </div>
                      </div>

                      {/* Sleek Footer */}
                      <div className="px-5 sm:px-6 pt-4 pb-5 sm:pb-6 flex flex-col gap-3.5 relative z-20 bg-gradient-to-b from-[#030e1c] to-[#01060e] border-t border-white/6">
                        <h4 className="text-base sm:text-lg font-bold text-white tracking-tight truncate group-hover:text-cyan-200 transition-colors">
                          {project.title}
                        </h4>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => onViewImage(project)}
                            className="py-3 px-3 rounded-xl bg-[#07203a] hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/35 hover:border-cyan-200 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer group/rev"
                          >
                            <Eye className="w-4 h-4 text-cyan-300 group-hover/rev:text-slate-950 transition-colors" />
                            <span>Review</span>
                          </button>
                          {project.liveUrl ? (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#0e4e7a] to-[#0891b2] hover:from-cyan-400 hover:to-sky-300 hover:text-slate-950 border border-cyan-300/30 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all duration-300 shadow-sm"
                            >
                              <span>Behance</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onViewImage(project)}
                              className="py-3 px-3 rounded-xl bg-[#07203a] border border-white/10 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                            >
                              Details
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SLOT 3: META MARKETING TALL 3D COVERFLOW CAROUSEL                         */}
        {/* ========================================================================= */}
        {(activeCategory === 'all' || activeCategory === 'meta') && (
          <div className="pt-10 pb-12 -mt-10 -mb-12 overflow-y-clip">
            <div
              ref={metaSlotRef}
              id="slot-meta"
              style={slotStyles['slot-meta']?.shell}
              className="relative py-10 sm:py-14 px-1 sm:px-4 lg:px-6 rounded-[28px] bg-[#020812] border border-[#e8d5b5]/16 shadow-[0_32px_96px_rgba(0,0,0,0.92)]"
            >
              {/* Luxury Champagne Top Hairline Accent */}
              <div className="pointer-events-none absolute top-0 left-12 right-12 h-px bg-gradient-to-r from-transparent via-[#e8d5b5]/45 to-transparent" />

              <div className="mb-6 text-center">
                <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {t.filterMeta}
                </h3>
                <div className="mx-auto mt-2.5 h-px w-14 bg-gradient-to-r from-transparent via-emerald-400/70 to-transparent" />
              </div>

              <div style={slotStyles['slot-meta']?.stage}>
                <CoverflowCarousel<ProjectItem>
                  items={metaProjects}
                  accentColor="emerald"
                  autoPlayMs={2800}
                  cardWidthClass={tallCardWidth}
                  heightClass={tallStageHeight}
                  ariaLabel={t.filterMeta}
                  renderItem={(project, isCenter) => (
                    <div
                      className={`relative rounded-2xl overflow-hidden border flex flex-col group transition-all duration-300 ease-out bg-gradient-to-b from-[#06202a] via-[#03101a] to-[#01060c] ${
                        isCenter
                          ? 'border-[#e8d5b5]/50 shadow-[0_28px_65px_rgba(0,0,0,0.85),0_0_38px_rgba(16,185,129,0.26)]'
                          : 'border-white/10 shadow-2xl'
                      }`}
                    >
                      {/* Top Accent Hairline on Active Card */}
                      <div
                        className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-emerald-300 to-transparent transition-opacity duration-300 z-30 ${
                          isCenter ? 'opacity-100' : 'opacity-0'
                        }`}
                      />

                      {/* Tall Executive Analytics Stage */}
                      <div
                        className="relative h-[360px] sm:h-[415px] lg:h-[455px] bg-gradient-to-br from-[#062133] via-[#03111c] to-[#01070d] p-6 sm:p-7 flex flex-col justify-between overflow-hidden cursor-pointer"
                        onClick={() => onViewMetaCase(project)}
                      >
                        {/* Subtle ambient corner glow */}
                        <div className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl" />

                        {/* Top label row */}
                        <div className="relative z-10 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-emerald-200/90 uppercase tracking-[0.14em] flex items-center gap-1.5">
                            <Target className="w-4 h-4 text-emerald-400" />
                            <span>Meta Ads</span>
                          </span>
                          <span className="text-[11px] font-semibold text-slate-300/80 uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <span>CAPI</span>
                          </span>
                        </div>

                        {/* Hero ROAS Metric */}
                        <div className="relative z-10 my-auto pt-2 pb-1">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-400 font-medium mb-1.5">
                            Campaign Return
                          </p>
                          <div className="text-5xl sm:text-[56px] font-extrabold leading-none tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 via-teal-200 to-sky-200 tabular-nums">
                            {project.metrics?.roas || 'PRO'}
                          </div>
                        </div>

                        {/* Elevated Growth Bar Chart */}
                        <div className="relative z-10 h-32 sm:h-36 w-full flex items-end gap-2.5 px-3.5 py-3 rounded-xl bg-[#010811]/85 border border-white/8">
                          <div className="pointer-events-none absolute inset-x-3.5 top-1/3 h-px bg-white/5" />
                          <div className="pointer-events-none absolute inset-x-3.5 top-2/3 h-px bg-white/5" />
                          {META_BAR_HEIGHTS.map((height, idx) => (
                            <div
                              key={height}
                              className={`flex-1 rounded-t-sm transition-all duration-500 ${
                                idx === META_BAR_HEIGHTS.length - 1
                                  ? 'bg-gradient-to-t from-emerald-500 to-teal-300 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                                  : idx >= 3
                                  ? 'bg-gradient-to-t from-emerald-600/50 to-emerald-400/80'
                                  : 'bg-gradient-to-t from-sky-700/35 to-sky-400/55'
                              }`}
                              style={{ height: `${height}%` }}
                            />
                          ))}
                        </div>

                        {/* Bottom Spend / Results Line */}
                        <div className="relative z-10 flex items-center justify-between pt-3.5 text-xs text-slate-300/90 border-t border-white/8 mt-3.5">
                          <span className="truncate pr-2 text-slate-400 font-medium">
                            {project.metrics?.results ? project.metrics.results : 'Loss-less Tracking'}
                          </span>
                          {project.metrics?.spend ? (
                            <span className="font-bold text-emerald-300 tabular-nums">
                              {project.metrics.spend}
                            </span>
                          ) : (
                            <TrendingUp className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                      </div>

                      {/* Sleek Footer */}
                      <div className="px-5 sm:px-6 pt-4 pb-5 sm:pb-6 flex flex-col gap-3.5 relative z-20 bg-gradient-to-b from-[#03101a] to-[#01060c] border-t border-white/6">
                        <h4 className="text-base sm:text-lg font-bold text-white tracking-tight truncate group-hover:text-emerald-200 transition-colors">
                          {project.title}
                        </h4>

                        <button
                          type="button"
                          onClick={() => onViewMetaCase(project)}
                          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#07262d] via-[#0a363c] to-[#07262d] hover:from-emerald-400 hover:to-teal-300 hover:text-slate-950 border border-emerald-400/35 hover:border-emerald-200 text-white text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all duration-300 shadow-inner cursor-pointer group/btn"
                        >
                          <BarChart3 className="w-4 h-4 text-emerald-300 group-hover/btn:text-slate-950 transition-colors" />
                          <span>View Case Study</span>
                        </button>
                      </div>
                    </div>
                  )}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
