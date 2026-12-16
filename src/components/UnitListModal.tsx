import React, { useState, useMemo } from 'react';
import { X, Search, CheckCircle2, Bookmark, Play, BookOpen, RotateCcw, ListFilter, Sparkles, MapPin, Volume2 } from 'lucide-react';
import { Course, ProgressMap, UnitStatus, Unit, EpisodeInfo, CoreVocabularyItem } from '../types';

interface UnitListModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  progress: ProgressMap;
  currentUnitId: string;
  onSelectUnit: (unit: Unit) => void;
  onToggleComplete: (unitId: string) => void;
  onToggleReview: (unitId: string) => void;
  onResetAllProgress: () => void;
  onSeekToEpisodeSection?: (episode: EpisodeInfo, sectionKey: 'sentence' | 'dialogue' | 'teach' | 'again' | 'intro' | 'listen' | 'challenge') => void;
}

export const UnitListModal: React.FC<UnitListModalProps> = ({
  isOpen,
  onClose,
  course,
  progress,
  currentUnitId,
  onSelectUnit,
  onToggleComplete,
  onToggleReview,
  onResetAllProgress,
  onSeekToEpisodeSection,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'episodes' | 'units' | 'vocab'>('episodes');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<UnitStatus | 'all'>('all');
  const [selectedEpisodeFilter, setSelectedEpisodeFilter] = useState<string>('all');

  const episodes = course.episodes || [];
  const coreVocab = course.coreVocabulary || [];

  // Stats Calculation
  const stats = useMemo(() => {
    let completed = 0;
    let learning = 0;
    let review = 0;
    let unlearned = 0;

    course.units.forEach((u) => {
      const st = progress[u.unitId]?.status || 'unlearned';
      if (st === 'completed') completed++;
      else if (st === 'learning') learning++;
      else if (st === 'review') review++;
      else unlearned++;
    });

    const total = course.units.length;
    const percent = total > 0 ? Math.round((completed / total) * 1000) / 10 : 0;

    return { completed, learning, review, unlearned, total, percent };
  }, [course, progress]);

  // Filtered Units
  const filteredUnits = useMemo(() => {
    return course.units.filter((u) => {
      const st = progress[u.unitId]?.status || 'unlearned';
      const matchesFilter = activeFilter === 'all' || st === activeFilter;
      const matchesEpisode = selectedEpisodeFilter === 'all' || u.episodeId === selectedEpisodeFilter;

      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.target.toLowerCase().includes(q) ||
        u.korean.toLowerCase().includes(q) ||
        u.pronunciation.toLowerCase().includes(q) ||
        (u.episodeTitle && u.episodeTitle.toLowerCase().includes(q)) ||
        String(u.wordId).includes(q);

      return matchesFilter && matchesEpisode && matchesSearch;
    });
  }, [course, progress, activeFilter, selectedEpisodeFilter, searchTerm]);

  // Filtered Vocab
  const filteredVocab = useMemo(() => {
    if (!coreVocab.length) return [];
    const q = searchTerm.trim().toLowerCase();
    return coreVocab.filter((v) => {
      if (!q) return true;
      return (
        v.target.toLowerCase().includes(q) ||
        v.korean.toLowerCase().includes(q) ||
        v.pronunciation.toLowerCase().includes(q) ||
        (v.episodeId && v.episodeId.toLowerCase().includes(q)) ||
        (v.exampleKo && v.exampleKo.toLowerCase().includes(q))
      );
    });
  }, [coreVocab, searchTerm]);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-850 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <ListFilter className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">{course.name}</h2>
              <p className="text-xs text-slate-400">
                총 {stats.total}개 대사 중 {stats.completed}개 완료 ({stats.percent}%) · {episodes.length ? `${episodes.length}개 에피소드` : ''}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher (Episodes / Dialogues / 300 Vocab) */}
        <div className="bg-slate-850 px-5 py-2.5 border-b border-slate-800 flex items-center gap-2 overflow-x-auto">
          {episodes.length > 0 && (
            <button
              onClick={() => setActiveTab('episodes')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'episodes'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <span>🎬 30 에피소드 & 섹션 바로가기</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('units')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 ${
              activeTab === 'units'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
            }`}
          >
            <span>💬 대사 목록 ({filteredUnits.length})</span>
          </button>

          {coreVocab.length > 0 && (
            <button
              onClick={() => setActiveTab('vocab')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0 ${
                activeTab === 'vocab'
                  ? 'bg-indigo-500 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>📚 핵심 300단어 사전 ({coreVocab.length})</span>
            </button>
          )}
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-slate-850/60 p-4 border-b border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={activeTab === 'vocab' ? '단어, 의미, 발음 검색...' : '대사, 뜻, 발음, 에피소드 검색...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          {activeTab === 'units' && (
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-end">
              {episodes.length > 0 && (
                <select
                  value={selectedEpisodeFilter}
                  onChange={(e) => setSelectedEpisodeFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 px-2 py-1.5 rounded-lg focus:outline-none"
                >
                  <option value="all">전체 에피소드</option>
                  {episodes.map((ep) => (
                    <option key={ep.episodeId} value={ep.episodeId}>
                      {ep.episodeId} {ep.titleKo}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={() => setActiveFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeFilter === 'all'
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                전체
              </button>
              <button
                onClick={() => setActiveFilter('completed')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                  activeFilter === 'completed'
                    ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                완료됨
              </button>
              <button
                onClick={() => setActiveFilter('review')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 ${
                  activeFilter === 'review'
                    ? 'bg-rose-500/30 text-rose-300 border border-rose-500/40'
                    : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3 h-3 text-rose-400" />
                복습 필요
              </button>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* 1. EPISODES VIEW */}
          {activeTab === 'episodes' && (
            <div className="space-y-3">
              {episodes.map((ep) => {
                const epUnit = course.units.find((u) => u.episodeId === ep.episodeId || u.unitId === `vi_${ep.episodeId}` || u.unitId === `ja_${ep.episodeId}` || u.unitId === `es_${ep.episodeId}` || u.unitId === `zh_${ep.episodeId}`);
                const isEpCurrent = epUnit ? epUnit.unitId === currentUnitId : false;
                const isCompleted = epUnit ? progress[epUnit.unitId]?.status === 'completed' : false;

                return (
                  <div
                    key={ep.episodeId}
                    className={`bg-slate-800/70 border rounded-xl p-4 transition-all ${
                      isEpCurrent
                        ? 'border-amber-500/60 bg-slate-800 ring-1 ring-amber-500/20'
                        : 'border-slate-700/70 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 pb-2.5 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-amber-500/20 text-amber-300 font-mono font-bold text-xs px-2.5 py-1 rounded-md border border-amber-500/30">
                          {ep.episodeId}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                            <span>{ep.titleKo}</span>
                            {ep.locationKo && (
                              <span className="text-xs text-sky-400 font-normal flex items-center gap-0.5">
                                <MapPin className="w-3 h-3" /> {ep.locationKo}
                              </span>
                            )}
                          </h3>
                          {ep.learningObjectiveKo && (
                            <p className="text-xs text-slate-400 mt-0.5">{ep.learningObjectiveKo}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <button
                          onClick={() => {
                            if (epUnit) onToggleComplete(epUnit.unitId);
                          }}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-semibold transition-colors ${
                            isCompleted
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-slate-900/60 text-slate-400 border-slate-700 hover:text-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isCompleted ? '학습 완료' : '미완료'}</span>
                        </button>
                      </div>
                    </div>

                    {/* 3 Episode Mode Action Buttons */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      <button
                        onClick={() => {
                          if (epUnit) onSelectUnit(epUnit);
                          if (onSeekToEpisodeSection) onSeekToEpisodeSection(ep, 'sentence');
                          onClose();
                        }}
                        className="bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border border-emerald-400/40 transition-colors shadow-sm"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                        <span>🗣️ 한 문장씩 반복 듣기</span>
                      </button>

                      <button
                        onClick={() => {
                          if (epUnit) onSelectUnit(epUnit);
                          if (onSeekToEpisodeSection) onSeekToEpisodeSection(ep, 'again');
                          onClose();
                        }}
                        className="bg-sky-500/25 hover:bg-sky-500/40 text-sky-200 px-3 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border border-sky-400/50 transition-colors shadow-sm"
                      >
                        <Volume2 className="w-4 h-4 text-sky-300" />
                        <span>💬 전체 대화 재생 ({ep.sections?.again?.duration ? `${ep.sections.again.duration.toFixed(0)}초` : '원어민 대화'})</span>
                      </button>

                      <button
                        onClick={() => {
                          if (epUnit) onSelectUnit(epUnit);
                          if (onSeekToEpisodeSection) onSeekToEpisodeSection(ep, 'teach');
                          onClose();
                        }}
                        className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border border-amber-500/40 transition-colors shadow-sm"
                      >
                        <Play className="w-3.5 h-3.5 fill-amber-300" />
                        <span>🎓 대화 설명 강의 ({ep.sections?.teach?.duration ? `${ep.sections.teach.duration.toFixed(0)}초` : '설명 내용'})</span>
                      </button>
                    </div>

                    {/* 4 Dialogue Lines Preview */}
                    {epUnit?.lines && epUnit.lines.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {epUnit.lines.map((line, idx) => {
                          const targetLineUnit = course.units.find(
                            (u) =>
                              u.episodeId === ep.episodeId &&
                              (u.lineIndex === (line.lineNum || idx + 1) ||
                               u.unitId.endsWith(`L0${line.lineNum || idx + 1}`) ||
                               u.unitId.endsWith(`L${line.lineNum || idx + 1}`))
                          ) || epUnit;

                          const isCurrent = targetLineUnit.unitId === currentUnitId;

                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                onSelectUnit(targetLineUnit);
                                onClose();
                              }}
                              className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
                                isCurrent
                                  ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/40 shadow-sm'
                                  : 'bg-slate-900/60 border-slate-700/60 hover:bg-slate-900 hover:border-amber-500/40'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded">
                                    L0{line.lineNum || idx + 1}
                                  </span>
                                  <p className="text-xs font-bold text-slate-100 truncate">{line.ko}</p>
                                </div>
                                {isCurrent && (
                                  <span className="text-[9px] text-amber-400 font-bold bg-amber-400/20 px-1.5 py-0.5 rounded shrink-0">
                                    재생중
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-amber-300 font-medium truncate">{line.target}</p>
                              {line.pron && (
                                <p className="text-[10px] text-slate-400 truncate mt-0.5">[{line.pron}]</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 2. UNITS LIST VIEW */}
          {activeTab === 'units' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredUnits.map((u) => {
                const isCurrent = u.unitId === currentUnitId;
                const status = progress[u.unitId]?.status || 'unlearned';

                return (
                  <div
                    key={u.unitId}
                    onClick={() => {
                      onSelectUnit(u);
                      onClose();
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-amber-500/20 border-amber-500 text-white shadow-md'
                        : 'bg-slate-800/70 border-slate-700/80 hover:bg-slate-800 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-slate-900 text-amber-400 font-mono text-[10px] px-1.5 py-0.5 rounded border border-slate-750 font-bold">
                          {u.episodeId ? `${u.episodeId} · Line ${u.lineIndex || 1}` : `#${u.wordId}`}
                        </span>
                        {u.episodeTitle && (
                          <span className="text-[10px] text-sky-400 truncate">{u.episodeTitle}</span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-100 truncate">{u.korean}</p>
                      <p className="text-xs text-amber-300 font-medium truncate mt-0.5">{u.target}</p>
                      {u.pronunciation && (
                        <p className="text-[11px] text-slate-400 font-mono truncate">[{u.pronunciation}]</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleReview(u.unitId);
                        }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          status === 'review'
                            ? 'text-rose-400 bg-rose-500/20'
                            : 'text-slate-500 hover:text-slate-300 bg-slate-900/50'
                        }`}
                        title="복습 표시"
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleComplete(u.unitId);
                        }}
                        className={`p-1.5 rounded-lg transition-colors ${
                          status === 'completed'
                            ? 'text-emerald-400 bg-emerald-500/20'
                            : 'text-slate-500 hover:text-slate-300 bg-slate-900/50'
                        }`}
                        title="완료 표시"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3. 300 VOCABULARY VIEW */}
          {activeTab === 'vocab' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {filteredVocab.map((v) => (
                <div
                  key={v.id}
                  className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-3 flex flex-col justify-between gap-1.5 hover:border-indigo-500/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-mono text-indigo-400 font-bold">#{v.id}</span>
                      <span className="bg-slate-900 px-1.5 py-0.5 rounded text-amber-400 font-medium">
                        {v.episodeId}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-indigo-200">{v.target}</h4>
                    <p className="text-xs font-semibold text-slate-100">{v.korean}</p>
                    <p className="text-[11px] text-slate-400 font-mono">[{v.pronunciation}]</p>
                  </div>
                  {v.exampleKo && (
                    <div className="bg-slate-900/60 p-1.5 rounded-md text-[10px] text-slate-300 border border-slate-750">
                      <p className="text-slate-400 font-medium">예: {v.exampleTarget}</p>
                      <p className="text-slate-200">{v.exampleKo}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-850 px-5 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <button
            onClick={onResetAllProgress}
            className="text-slate-500 hover:text-rose-400 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>학습 진도 초기화</span>
          </button>
          <span>유닛을 클릭하면 해당 구간으로 이동합니다</span>
        </div>
      </div>
    </div>
  );
};
