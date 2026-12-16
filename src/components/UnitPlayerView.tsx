import React from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, FastForward, CheckCircle2, Bookmark, ArrowLeft, ArrowRight, Volume2, Sparkles, Layers, MessageSquare, MapPin, Target } from 'lucide-react';
import { Unit, UnitProgress, QueueItem, SegmentInfo } from '../types';

interface UnitPlayerViewProps {
  unit: Unit;
  currentIndex: number;
  totalUnits: number;
  progress?: UnitProgress;
  activeQueueItem?: QueueItem;
  queueIndex: number;
  queueTotal: number;
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  onPrevUnit: () => void;
  onNextUnit: () => void;
  onPrevSegment: () => void;
  onNextSegment: () => void;
  onSeekDelta: (deltaSeconds: number) => void;
  onToggleComplete: () => void;
  onToggleReview: () => void;
  onSeekToSegment: (segment: SegmentInfo) => void;
}

export const UnitPlayerView: React.FC<UnitPlayerViewProps> = ({
  unit,
  currentIndex,
  totalUnits,
  progress,
  activeQueueItem,
  queueIndex,
  queueTotal,
  isPlaying,
  onPlayPauseToggle,
  onPrevUnit,
  onNextUnit,
  onPrevSegment,
  onNextSegment,
  onSeekDelta,
  onToggleComplete,
  onToggleReview,
  onSeekToSegment,
}) => {
  const isCompleted = progress?.status === 'completed';
  const isReviewNeeded = progress?.status === 'review';

  const speakerNameMap: Record<string, string> = {
    traveler: '🧳 여행자 (원호)',
    local: '🇻🇳 현지인',
    clerk: '🏪 매장 직원',
    driver: '🚕 택시 기사',
    reception: '🏨 호텔 프런트',
    server: '🍜 식당 직원',
    cashier: '💳 계산원',
    seller: '🛍️ 상인',
    staff: '🎫 안내 직원',
    pharmacist: '💊 약사',
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl text-white flex flex-col gap-4">
      {/* Top Meta Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {unit.episodeId ? (
            <span className="bg-amber-500/20 text-amber-300 font-mono font-bold text-xs px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1.5">
              <span>{unit.episodeId}</span>
              <span className="text-slate-400">·</span>
              <span>Line {unit.lineIndex || ((currentIndex % 4) + 1)}/4</span>
            </span>
          ) : (
            <span className="bg-amber-500/20 text-amber-300 font-mono font-bold text-xs px-2.5 py-1 rounded-lg border border-amber-500/30">
              Unit {String(unit.wordId).padStart(3, '0')} / {totalUnits}
            </span>
          )}

          {unit.episodeTitle && (
            <span className="bg-sky-500/20 text-sky-300 text-xs font-semibold px-2.5 py-0.5 rounded-md border border-sky-500/30 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-sky-400" />
              {unit.episodeTitle} {unit.episodeLocation ? `(${unit.episodeLocation})` : ''}
            </span>
          )}

          {isCompleted && (
            <span className="bg-emerald-500/20 text-emerald-400 text-xs font-semibold px-2 py-0.5 rounded-md border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> 학습 완료
            </span>
          )}
          {isReviewNeeded && (
            <span className="bg-rose-500/20 text-rose-400 text-xs font-semibold px-2 py-0.5 rounded-md border border-rose-500/30 flex items-center gap-1">
              <Bookmark className="w-3 h-3" /> 복습 필요
            </span>
          )}
        </div>

        {/* Current Play Queue Step Indicator */}
        {queueTotal > 0 && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-lg border border-slate-700">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>
              단계 <span className="text-amber-400 font-bold">{queueIndex + 1}</span> / {queueTotal}
            </span>
          </div>
        )}
      </div>

      {/* Main Target Word & Korean Meaning Card */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 sm:p-5 text-center flex flex-col items-center justify-center gap-2 shadow-inner">
        {unit.speaker && (
          <div className="text-xs text-slate-400 font-medium bg-slate-900/80 px-2.5 py-0.5 rounded-full border border-slate-700/60 flex items-center gap-1">
            <MessageSquare className="w-3 h-3 text-amber-400" />
            <span>{speakerNameMap[unit.speaker] || unit.speaker}</span>
          </div>
        )}

        {activeQueueItem && (() => {
          const segKey = activeQueueItem.segmentKey;
          const targetEx = unit.segments.exampleTarget?.text || unit.segments.exampleTargetMan?.text || '';
          const koEx = unit.segments.exampleKo?.text || '';

          // Travel 300: teach (한국어 해설 학습편)
          if (segKey === 'teach') {
            return (
              <div className="w-full flex flex-col items-center gap-2">
                <div className="text-xs text-amber-400 font-bold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 mb-0.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>🎓 한국어 해설 학습편 (강의 & 해설)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {unit.episodeTitle || unit.korean}
                </h2>
                {unit.learningObjective && (
                  <p className="text-xs text-slate-300 max-w-md bg-slate-900/60 px-3 py-1 rounded-md border border-slate-700">
                    💡 학습 목표: {unit.learningObjective}
                  </p>
                )}

                {unit.lines && unit.lines.length > 0 && (
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-left mt-2 pt-2 border-t border-slate-700/60">
                    {unit.lines.map((l, lIdx) => (
                      <div key={lIdx} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-750">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-bold text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded font-mono">
                            L{l.lineNum || lIdx + 1}
                          </span>
                          <span className="text-xs font-bold text-slate-100">{l.ko}</span>
                        </div>
                        <p className="text-xs text-amber-300 font-semibold">{l.target}</p>
                        {l.pron && <p className="text-[11px] text-slate-400 font-mono">[{l.pron}]</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          // Travel 300: dialogue (해설 없는 실전 대화편)
          if (segKey === 'dialogue') {
            return (
              <div className="w-full flex flex-col items-center gap-2">
                <div className="text-xs text-sky-400 font-bold bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20 mb-0.5 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>🗣️ 해설 없는 실전 대화편 (원어민 자연속도)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-sky-300 tracking-wide drop-shadow-sm">
                  {unit.episodeTitle || unit.korean}
                </h2>
                {unit.learningObjective && (
                  <p className="text-xs text-slate-300 max-w-md bg-slate-900/60 px-3 py-1 rounded-md border border-slate-700">
                    ✈️ 상황: {unit.episodeLocation || unit.learningObjective}
                  </p>
                )}

                {unit.lines && unit.lines.length > 0 && (
                  <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-left mt-2 pt-2 border-t border-slate-700/60">
                    {unit.lines.map((l, lIdx) => (
                      <div key={lIdx} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-750">
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="text-[10px] font-bold text-sky-400 bg-sky-400/10 px-1.5 py-0.5 rounded font-mono">
                            L{l.lineNum || lIdx + 1}
                          </span>
                          <span className="text-xs font-bold text-slate-100">{l.ko}</span>
                        </div>
                        <p className="text-xs text-sky-300 font-semibold">{l.target}</p>
                        {l.pron && <p className="text-[11px] text-slate-400 font-mono">[{l.pron}]</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          // 1. Vietnamese Travel: teachKo (한국어 대사)
          if (segKey === 'teachKo') {
            return (
              <>
                <div className="text-xs text-sky-400 font-bold bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20 mb-0.5 flex items-center gap-1">
                  <span>🇰🇷 한국어 대사 (의미 파악)</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {unit.korean}
                </h2>
                <p className="text-sm font-semibold text-slate-300 mt-1">
                  {unit.target} {unit.pronunciation ? `[${unit.pronunciation}]` : ''}
                </p>
              </>
            );
          }

          // 2. Vietnamese Travel: teachTarget (원어민 발음)
          if (segKey === 'teachTarget') {
            return (
              <>
                <div className="text-xs text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 mb-0.5 flex items-center gap-1">
                  <span>🇻🇳 남부 베트남어 원어민 발음</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide font-serif drop-shadow-sm">
                  {unit.target}
                </h2>
                {unit.pronunciation && (
                  <p className="text-xs sm:text-sm text-slate-300 font-mono bg-slate-900/60 px-3 py-1 rounded-md border border-slate-700">
                    [{unit.pronunciation}]
                  </p>
                )}
                <p className="text-sm sm:text-base font-bold text-slate-100 mt-1">{unit.korean}</p>
              </>
            );
          }

          // 3. Vietnamese Travel: words (핵심 단어)
          if (segKey === 'words') {
            return (
              <>
                <div className="text-xs text-indigo-400 font-bold bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20 mb-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>💡 핵심 단어 분석 & 뜻</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-indigo-200 tracking-wide drop-shadow-sm">
                  {activeQueueItem.text || `${unit.target} (${unit.korean})`}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {unit.pronunciation ? `남부 발음: [${unit.pronunciation}]` : ''}
                </p>
              </>
            );
          }

          // 4. Vietnamese Travel: slow (천천히 따라하기)
          if (segKey === 'slow') {
            return (
              <>
                <div className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 mb-0.5 flex items-center gap-1">
                  <span>🐢 천천히 듣고 성조/발음 익히기</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-300 tracking-wide drop-shadow-sm font-serif">
                  {unit.target}
                </h2>
                <p className="text-sm font-bold text-slate-200 mt-1 bg-slate-900/60 px-3 py-1 rounded-lg border border-slate-700">
                  {unit.pronunciation ? `[${unit.pronunciation}]` : ''} · {unit.korean}
                </p>
              </>
            );
          }

          // 5. Vietnamese Travel: repeat (실전 속도 쉐도잉)
          if (segKey === 'repeat') {
            return (
              <>
                <div className="text-xs text-rose-400 font-bold bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 mb-0.5 flex items-center gap-1">
                  <span>🔁 실전 속도 쉐도잉 반복하기</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-rose-300 tracking-wide font-serif drop-shadow-sm">
                  {unit.target}
                </h2>
                <p className="text-sm font-semibold text-slate-100 mt-1">
                  {unit.korean}
                </p>
              </>
            );
          }

          // Legacy Travel Situational Segment
          if (segKey === 'situationKo') {
            return (
              <>
                <div className="text-xs text-sky-400 font-bold bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20 mb-0.5 flex items-center gap-1">
                  <span>✈️ 여행 상황 회화</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {unit.korean}
                </h2>
                <p className="text-sm font-semibold text-slate-300 mt-1">
                  {activeQueueItem.text || unit.target}
                </p>
              </>
            );
          }

          // Legacy Travel Native Speaker Female/Male Speech
          if (segKey === 'targetFemale' || segKey === 'targetMale') {
            const isFemale = segKey === 'targetFemale';
            return (
              <>
                <div className="text-xs text-sky-400 font-bold bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20 mb-0.5 flex items-center gap-1">
                  <span>{isFemale ? '👩 원어민 회화 (여)' : '👨 원어민 회화 (남)'}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide font-serif drop-shadow-sm">
                  {unit.target}
                </h2>
                {unit.pronunciation && (
                  <p className="text-xs text-slate-400 font-mono bg-slate-900/60 px-2.5 py-0.5 rounded-md border border-slate-800">
                    [{unit.pronunciation}]
                  </p>
                )}
                <p className="text-sm sm:text-base font-bold text-slate-100 mt-1">{unit.korean}</p>
              </>
            );
          }

          // Legacy Travel Slow / Shadowing Segment
          if (segKey === 'targetSlow') {
            return (
              <>
                <div className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 mb-0.5 flex items-center gap-1">
                  <span>🎯 핵심 발음 / 천천히 따라하기</span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-emerald-300 tracking-wide drop-shadow-sm">
                  {activeQueueItem.text || unit.pronunciation}
                </h2>
                <p className="text-sm font-semibold text-slate-200 mt-1 bg-slate-900/60 px-3 py-1 rounded-lg border border-slate-750">
                  {unit.target} ({unit.korean})
                </p>
              </>
            );
          }

          // Vocab Course Default Segments
          if (segKey === 'wordL1' || segKey === 'wordKo') {
            return (
              <>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {activeQueueItem.text || unit.learner || unit.korean}
                </h2>
                <p className="text-base sm:text-lg font-bold text-slate-100 mt-1">
                  {unit.target} {unit.ipa ? `/${unit.ipa}/` : unit.pronunciation ? `[${unit.pronunciation}]` : ''}
                </p>
              </>
            );
          }

          if (segKey === 'exampleL1' || segKey === 'example2L1' || segKey === 'example3L1' || segKey === 'exampleKo') {
            return (
              <>
                <div className="text-xs text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 mb-0.5">
                  단어: {unit.target} {unit.ipa ? `/${unit.ipa}/` : `[${unit.pronunciation}]`} ({unit.learner || unit.korean})
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {activeQueueItem.text || koEx || unit.korean}
                </h2>
                {(activeQueueItem.subText || targetEx) && (
                  <p className="text-sm font-semibold text-slate-200 mt-0.5 bg-slate-900/60 px-3 py-1 rounded-lg border border-slate-750">
                    ({activeQueueItem.subText || targetEx})
                  </p>
                )}
              </>
            );
          }

          if (segKey.startsWith('example')) {
            return (
              <>
                <div className="text-xs text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 mb-0.5">
                  단어: {unit.target} {unit.ipa ? `/${unit.ipa}/` : `[${unit.pronunciation}]`} ({unit.learner || unit.korean})
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-amber-300 tracking-wide drop-shadow-sm">
                  {activeQueueItem.text || targetEx || unit.target}
                </h2>
                {(activeQueueItem.subText || koEx) && (
                  <p className="text-sm font-semibold text-slate-200 mt-0.5 bg-slate-900/60 px-3 py-1 rounded-lg border border-slate-750">
                    ({activeQueueItem.subText || koEx})
                  </p>
                )}
              </>
            );
          }

          return (
            <>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-300 tracking-wide font-serif drop-shadow-sm">
                {unit.target}
              </h2>
              {unit.pronunciation && (
                <p className="text-xs text-slate-400 font-mono bg-slate-900/60 px-2.5 py-0.5 rounded-md border border-slate-800">
                  [{unit.pronunciation}]
                </p>
              )}
              <p className="text-base sm:text-lg font-bold text-slate-100 mt-1">{unit.korean}</p>
            </>
          );
        })()}

        {/* Active Segment Highlight Indicator */}
        {activeQueueItem && (
          <div className="mt-2 inline-flex items-center gap-2 bg-amber-500/10 text-amber-300 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/30 animate-pulse">
            <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {activeQueueItem.label} ({activeQueueItem.repeatIndex}/{activeQueueItem.repeatTotal}회)
            </span>
          </div>
        )}
      </div>

      {/* Main Playback Control Button Bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 py-1">
        {/* Prev Unit */}
        <button
          onClick={onPrevUnit}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm"
          title="이전 대사/유닛"
        >
          <SkipBack className="w-4 h-4 text-amber-400" />
          <span className="hidden sm:inline">이전</span>
        </button>

        {/* Prev Segment */}
        <button
          onClick={onPrevSegment}
          className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
          title="이전 단계"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        {/* -3s Seek */}
        <button
          onClick={() => onSeekDelta(-3)}
          className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center gap-1"
          title="-3초 뒤로"
        >
          <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          <span>-3s</span>
        </button>

        {/* Primary Play/Pause Toggle */}
        <button
          onClick={onPlayPauseToggle}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold shadow-lg transition-all transform active:scale-95 ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-5 h-5 fill-current" />
              <span>일시정지</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>재생하기</span>
            </>
          )}
        </button>

        {/* +3s Seek */}
        <button
          onClick={() => onSeekDelta(3)}
          className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center gap-1"
          title="+3초 앞으로"
        >
          <span>+3s</span>
          <FastForward className="w-3.5 h-3.5 text-amber-400" />
        </button>

        {/* Next Segment */}
        <button
          onClick={onNextSegment}
          className="p-2 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
          title="다음 단계"
        >
          <ArrowRight className="w-4 h-4" />
        </button>

        {/* Next Unit */}
        <button
          onClick={onNextUnit}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm"
          title="다음 대사/유닛"
        >
          <span className="hidden sm:inline">다음</span>
          <SkipForward className="w-4 h-4 text-amber-400" />
        </button>
      </div>

      {/* Unit Segments List (Clickable Segment Jump) */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span className="font-semibold">학습 단계 (클릭 시 해당 구간으로 즉시 이동)</span>
          <span>누르면 바로 이동</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          {Object.entries(unit.segments).map(([key, seg]) => {
            if (!seg) return null;
            const segment = seg as SegmentInfo;
            const isSegActive = activeQueueItem?.segmentKey === key;

            return (
              <div
                key={key}
                onClick={() => onSeekToSegment(segment)}
                className={`p-2.5 rounded-xl border cursor-pointer transition-all flex flex-col gap-1 ${
                  isSegActive
                    ? 'bg-amber-500/15 border-amber-500/60 shadow-md ring-1 ring-amber-500/30'
                    : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-bold ${
                      isSegActive ? 'text-amber-300' : 'text-slate-300'
                    }`}
                  >
                    {segment.label || key}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400 bg-slate-900/60 px-1.5 py-0.5 rounded">
                    {segment.duration.toFixed(1)}s
                  </span>
                </div>
                {segment.text && <p className="text-slate-200 font-medium truncate">{segment.text}</p>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Unit Status Action Buttons */}
      <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-800">
        <button
          onClick={onToggleReview}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
            isReviewNeeded
              ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/20'
              : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>{isReviewNeeded ? '복습 필요 해제' : '복습 필요 표시'}</span>
        </button>

        <button
          onClick={onToggleComplete}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold border transition-all ${
            isCompleted
              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
              : 'bg-slate-800 hover:bg-slate-750 text-emerald-400 border-slate-700'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isCompleted ? '✓ 학습 완료됨 (취소)' : '✓ 학습 완료'}</span>
        </button>
      </div>
    </div>
  );
};
