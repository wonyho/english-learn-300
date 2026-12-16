import React, { useState, useMemo } from 'react';
import { Search, CheckCircle2, Bookmark, Play, Filter, Sparkles, Trophy, BookOpen, RotateCcw } from 'lucide-react';
import { Course, ProgressMap, UnitStatus, Unit } from '../types';

interface ProgressViewProps {
  course: Course;
  progress: ProgressMap;
  onSelectUnit: (unit: Unit) => void;
  onToggleComplete: (unitId: string) => void;
  onToggleReview: (unitId: string) => void;
  onResetAllProgress: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  course,
  progress,
  onSelectUnit,
  onToggleComplete,
  onToggleReview,
  onResetAllProgress,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<UnitStatus | 'all'>('all');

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

      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.target.toLowerCase().includes(q) ||
        u.korean.toLowerCase().includes(q) ||
        u.pronunciation.toLowerCase().includes(q) ||
        String(u.wordId).includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [course, progress, activeFilter, searchTerm]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl text-white space-y-6">
      {/* Course Summary Header Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-850 border border-slate-700/80 rounded-2xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-slate-100">{course.name} 학습 진도표</h2>
            </div>
            <p className="text-xs text-slate-400">
              총 {stats.total}개 유닛 중 {stats.completed}개 완료 ({stats.percent}%)
            </p>
          </div>

          {/* Reset Button */}
          <button
            onClick={onResetAllProgress}
            className="self-start md:self-auto flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 text-xs font-semibold rounded-lg border border-slate-700 hover:border-rose-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            진도 초기화
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 w-full bg-slate-900 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className="bg-gradient-to-r from-amber-500 to-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${stats.percent}%` }}
          />
        </div>

        {/* Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold border transition-colors flex items-center gap-1.5 ${
              activeFilter === 'all'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            전체 ({stats.total})
          </button>

          <button
            onClick={() => setActiveFilter('unlearned')}
            className={`px-3 py-1.5 rounded-xl font-bold border transition-colors ${
              activeFilter === 'unlearned'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
            }`}
          >
            미학습 ({stats.unlearned})
          </button>

          <button
            onClick={() => setActiveFilter('learning')}
            className={`px-3 py-1.5 rounded-xl font-bold border transition-colors ${
              activeFilter === 'learning'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
            }`}
          >
            학습 중 ({stats.learning})
          </button>

          <button
            onClick={() => setActiveFilter('completed')}
            className={`px-3 py-1.5 rounded-xl font-bold border transition-colors flex items-center gap-1.5 ${
              activeFilter === 'completed'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md'
                : 'bg-slate-800 text-emerald-400 border-slate-700 hover:bg-slate-750'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            학습 완료 ({stats.completed})
          </button>

          <button
            onClick={() => setActiveFilter('review')}
            className={`px-3 py-1.5 rounded-xl font-bold border transition-colors flex items-center gap-1.5 ${
              activeFilter === 'review'
                ? 'bg-rose-500 text-white border-rose-400 shadow-md'
                : 'bg-slate-800 text-rose-400 border-slate-700 hover:bg-slate-750'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            복습 필요 ({stats.review})
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="단어, 뜻, 발음, 유닛 번호 검색..."
          className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-400 text-sm rounded-xl pl-10 pr-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Units Table / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredUnits.length === 0 ? (
          <div className="col-span-full text-center py-10 text-slate-400 text-sm">
            해당 조건의 유닛이 없습니다.
          </div>
        ) : (
          filteredUnits.map((u) => {
            const st = progress[u.unitId]?.status || 'unlearned';
            const isCompleted = st === 'completed';
            const isReview = st === 'review';

            return (
              <div
                key={u.unitId}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                  isCompleted
                    ? 'bg-emerald-950/20 border-emerald-800/50 hover:border-emerald-700'
                    : isReview
                    ? 'bg-rose-950/20 border-rose-800/50 hover:border-rose-700'
                    : 'bg-slate-800/70 border-slate-700/80 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-750">
                      {u.episodeId ? `${u.episodeId} · Line ${u.lineIndex || 1}` : `Unit ${String(u.wordId).padStart(3, '0')}`}
                    </span>
                    {u.episodeTitle && (
                      <span className="ml-1.5 text-[10px] text-sky-400 font-medium">
                        {u.episodeTitle}
                      </span>
                    )}
                    <h3 className="text-base font-extrabold text-slate-100 font-serif mt-1">
                      {u.target}
                    </h3>
                    <p className="text-xs text-amber-300 font-semibold">{u.korean}</p>
                    {u.pronunciation && (
                      <p className="text-[11px] text-slate-400 font-mono">[{u.pronunciation}]</p>
                    )}
                  </div>

                  {/* Play Button */}
                  <button
                    onClick={() => onSelectUnit(u)}
                    className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl shadow-md transition-transform active:scale-95 shrink-0"
                    title="이 유닛 학습하기"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>
                </div>

                {/* Status Toggle Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-700/50 text-[11px]">
                  <button
                    onClick={() => onToggleReview(u.unitId)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border font-bold transition-colors ${
                      isReview
                        ? 'bg-rose-500 text-white border-rose-400'
                        : 'bg-slate-900 text-slate-400 border-slate-750 hover:text-slate-200'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    <span>{isReview ? '복습필요' : '복습'}</span>
                  </button>

                  <button
                    onClick={() => onToggleComplete(u.unitId)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg border font-bold transition-colors ${
                      isCompleted
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-900 text-slate-400 border-slate-750 hover:text-slate-200'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{isCompleted ? '완료됨' : '완료'}</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
