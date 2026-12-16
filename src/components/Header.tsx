import React from 'react';
import {
  BookOpen,
  BarChart3,
  Edit3,
  Youtube,
  CheckCircle2,
  PlayCircle,
  LogIn,
  Globe,
  Sparkles,
  Plane,
  GraduationCap,
} from 'lucide-react';
import { getCourseList, LEARNER_COUNTRIES, CourseListItem } from '../data/courses';
import { UserProfile, CourseCategory, LanguageCode } from '../types';

interface HeaderProps {
  currentCourseId: string;
  onSelectCourse: (id: string) => void;
  activeTab: 'player' | 'progress' | 'editor';
  onChangeTab: (tab: 'player' | 'progress' | 'editor') => void;
  completedCount: number;
  totalCount: number;
  currentUser: UserProfile | null;
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCourseId,
  onSelectCourse,
  activeTab,
  onChangeTab,
  completedCount,
  totalCount,
  currentUser,
  onOpenAuthModal,
}) => {
  const courses = getCourseList();
  const currentCourse = courses.find((c) => c.id === currentCourseId) || courses[0];
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 1000) / 10 : 0;

  const currentCategory: CourseCategory = currentCourse.category || 'vocab';
  const currentLang: LanguageCode = currentCourse.lang || 'vi';

  // Handle switching category while trying to preserve current language selection
  const handleCategoryChange = (newCat: CourseCategory) => {
    if (newCat === currentCategory) return;
    const sameLangCourse = courses.find((c) => c.category === newCat && c.lang === currentLang);
    if (sameLangCourse) onSelectCourse(sameLangCourse.id);
  };

  // Handle switching language in the currently active category
  const handleLanguageChange = (lang: LanguageCode) => {
    const targetCourse = courses.find((c) => c.category === currentCategory && c.lang === lang);
    if (targetCourse) {
      onSelectCourse(targetCourse.id);
    } else {
      const anyCourseWithLang = courses.find((c) => c.lang === lang);
      if (anyCourseWithLang) onSelectCourse(anyCourseWithLang.id);
    }
  };

  const languages = LEARNER_COUNTRIES;
  const countryCourses = courses.filter((course) => course.lang === currentLang);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl">
      {/* Tier 1: Main Logo, Category Switcher, Tabs, User & Tools */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-2.5 pb-2">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
          {/* Logo & Main Category Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-tr from-amber-500 to-red-500 p-2 rounded-xl shadow-md text-slate-950 font-bold">
                <PlayCircle className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-100 flex items-center gap-1.5">
                  영어 반복 플레이어
                </h1>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  학습자 국가별 영어 단어와 여행회화
                </p>
              </div>
            </div>

            {/* Category Switcher Tabs (Option 1: 📚 기초 단어 vs ✈️ 여행 회화) */}
            <div className="inline-flex items-center p-1 bg-slate-950/80 rounded-xl border border-slate-800 shadow-inner">
              <button
                onClick={() => handleCategoryChange('vocab')}
                disabled={!courses.some((c) => c.category === 'vocab' && c.lang === currentLang)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-40 ${
                  currentCategory === 'vocab'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md ring-1 ring-amber-400/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>영어 300단어</span>
                <span className="text-[10px] px-1 py-0.2 rounded-full bg-slate-900/40 text-current opacity-80 font-mono">
                  국가별
                </span>
              </button>

              <button
                onClick={() => handleCategoryChange('travel')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  currentCategory === 'travel'
                    ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md ring-1 ring-sky-400/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Plane className="w-3.5 h-3.5" />
                <span>영어 여행회화</span>
                <span className="text-[10px] px-1 py-0.2 rounded-full bg-slate-900/40 text-current opacity-80 font-mono">
                  NEW
                </span>
              </button>
            </div>

            {/* Mobile View Tab Icons */}
            <div className="flex md:hidden items-center bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => onChangeTab('player')}
                className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'player' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
                title="학습 플레이어 TEST"
              >
                <BookOpen className="w-4 h-4" />
              </button>
              <button
                onClick={() => onChangeTab('progress')}
                className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'progress' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
                title="진도표"
              >
                <BarChart3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onChangeTab('editor')}
                className={`p-1.5 rounded-md text-xs font-medium transition-colors ${
                  activeTab === 'editor' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:text-white'
                }`}
                title="콘텐츠 편집기"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Top Controls: Progress, Tabs, User Auth, YouTube */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Quick Progress Badge */}
            <div
              onClick={() => onChangeTab('progress')}
              className="hidden lg:flex items-center gap-1.5 bg-slate-800/90 border border-slate-700/80 px-2.5 py-1.5 rounded-xl text-xs cursor-pointer hover:border-slate-600 transition-colors shadow-sm"
              title="진도표 보기"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-slate-300 font-medium">완료</span>
              <span className="text-emerald-400 font-bold">{completedCount}</span>
              <span className="text-slate-500">/ {totalCount}</span>
              <span className="text-xs bg-emerald-950 text-emerald-400 px-1.5 py-0.2 rounded font-semibold ml-1">
                {progressPercent}%
              </span>
            </div>

            {/* Desktop Mode Tabs */}
            <div className="hidden md:flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => onChangeTab('player')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'player'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                학습 플레이어 TEST
              </button>
              <button
                onClick={() => onChangeTab('progress')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'progress'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                진도표 & 유닛
              </button>
              <button
                onClick={() => onChangeTab('editor')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'editor'
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                콘텐츠 편집기
              </button>
            </div>

            {/* User Auth Button */}
            <button
              onClick={onOpenAuthModal}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                currentUser
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20'
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {currentUser ? (
                <>
                  <img
                    src={
                      currentUser.avatar ||
                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80'
                    }
                    alt={currentUser.name}
                    className="w-4 h-4 rounded-full object-cover border border-amber-400"
                  />
                  <span className="max-w-[80px] sm:max-w-[120px] truncate">{currentUser.name}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 text-amber-400" />
                  <span>로그인</span>
                </>
              )}
            </button>

            {/* YouTube Link */}
            {currentCourse.youtubeId ? (
              <a
                href={`https://youtu.be/${currentCourse.youtubeId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                title="YouTube 원본 영상 보기"
              >
                <Youtube className="w-5 h-5" />
              </a>
            ) : null}
          </div>
        </div>
      </div>

      {/* Tier 2: 4-Language Selection Bar (Option 1 Sub-Bar) */}
      <div className="bg-slate-950/90 border-t border-slate-800/80 px-3 sm:px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Left: Language Selection Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 sm:pb-0 w-full sm:w-auto scrollbar-none">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1 mr-1 shrink-0">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              학습자 국가:
            </span>

            {languages.map((l) => {
              const isActive = currentLang === l.code;
              const matchingCourse = courses.find((c) => c.category === currentCategory && c.lang === l.code);
              const countText = matchingCourse ? `${matchingCourse.unitCount}${matchingCourse.unitLabel}` : '';

              return (
                <button
                  key={l.code}
                  onClick={() => handleLanguageChange(l.code)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    isActive
                      ? currentCategory === 'travel'
                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20 ring-2 ring-sky-400/40'
                        : 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 ring-2 ring-amber-400/40'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="text-sm">{l.flag}</span>
                  <span>{l.name}</span>
                  <span className="hidden sm:inline font-medium opacity-80">{l.native}</span>
                  {countText && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                        isActive
                          ? currentCategory === 'travel'
                            ? 'bg-sky-700/60 text-white'
                            : 'bg-amber-700/30 text-slate-950 font-extrabold'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {countText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Active Course Breadcrumb & Direct Course Dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="text-xs text-slate-400 hidden lg:flex items-center gap-1.5">
              <span className="font-semibold text-slate-200">
                {currentCategory === 'travel' ? '✈️ 여행회화' : '📚 단어학습'} &gt;
              </span>
              <span className="text-amber-400 font-bold">{currentCourse.name}</span>
            </div>

            {/* Direct Course Dropdown (For rapid switching between all 8 courses) */}
            <div className="relative min-w-[160px] sm:min-w-[190px]">
              <select
                value={currentCourseId}
                onChange={(e) => onSelectCourse(e.target.value)}
                className="w-full bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-medium py-1.5 pl-2.5 pr-7 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer shadow-inner"
              >
                <optgroup label="이 국가의 영어 300단어">
                  {countryCourses
                    .filter((c) => c.category === 'vocab')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.unitCount}단어)
                      </option>
                    ))}
                </optgroup>
                <optgroup label="이 국가의 영어 여행회화">
                  {countryCourses
                    .filter((c) => c.category === 'travel')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.unitCount}상황)
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
