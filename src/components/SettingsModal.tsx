import React from 'react';
import { X, Settings, RotateCcw, Volume2, Sparkles, Filter, CheckCircle2, Bookmark, SlidersHorizontal, Mic } from 'lucide-react';
import { Course, SegmentSettingsMap, PlaybackMode } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  settings: SegmentSettingsMap;
  onChangeSettings: (newSettings: SegmentSettingsMap) => void;
  playbackMode: PlaybackMode;
  onChangePlaybackMode: (mode: PlaybackMode) => void;
  autoNCount: number;
  onChangeAutoNCount: (count: number) => void;
  excludeCompleted: boolean;
  onToggleExcludeCompleted: () => void;
  reviewOnlyMode: boolean;
  onToggleReviewOnlyMode: () => void;
  randomMode: boolean;
  onToggleRandomMode: () => void;
  playbackRate: number;
  onChangePlaybackRate: (rate: number) => void;
  realtimeTtsEnabled?: boolean;
  onToggleRealtimeTts?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  course,
  settings,
  onChangeSettings,
  playbackMode,
  onChangePlaybackMode,
  autoNCount,
  onChangeAutoNCount,
  excludeCompleted,
  onToggleExcludeCompleted,
  reviewOnlyMode,
  onToggleReviewOnlyMode,
  randomMode,
  onToggleRandomMode,
  playbackRate,
  onChangePlaybackRate,
  realtimeTtsEnabled = true,
  onToggleRealtimeTts,
}) => {
  if (!isOpen) return null;

  // Ensure pronunciationPractice is always placed immediately after exampleEnMan / exampleTargetMan
  const displayKeys = [...course.segmentKeys];
  if (course.allowPronunciationPractice !== false && !displayKeys.includes('pronunciationPractice')) {
    const manIdx = displayKeys.indexOf('exampleEnMan') !== -1
      ? displayKeys.indexOf('exampleEnMan')
      : displayKeys.indexOf('exampleTargetMan');
    if (manIdx !== -1) {
      displayKeys.splice(manIdx + 1, 0, 'pronunciationPractice');
    } else {
      displayKeys.push('pronunciationPractice');
    }
  }

  const handleToggleKey = (key: string) => {
    const current = settings[key] || { enabled: false, repeatCount: 1 };
    onChangeSettings({
      ...settings,
      [key]: { ...current, enabled: !current.enabled },
    });
  };

  const handleRepeatCountChange = (key: string, count: number) => {
    const current = settings[key] || { enabled: true, repeatCount: 1 };
    onChangeSettings({
      ...settings,
      [key]: { ...current, repeatCount: Math.max(1, Math.min(10, count)) },
    });
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-850 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">구간 반복 & 재생 오버레이 설정</h2>
              <p className="text-xs text-slate-400">학습 유닛 구성요소 반복 횟수 및 자동 진행 모드를 설정하세요.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-5 overflow-y-auto space-y-6 text-slate-200 text-xs">
          {/* 0. Universal English Word300 Realtime Learner TTS Toggle */}
          {(course.sharedUniversalEnglishVideo || course.category === 'vocab') && onToggleRealtimeTts && (
            <div className="p-3.5 rounded-xl bg-sky-950/35 border border-sky-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="font-bold text-sky-300 text-xs flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>자국어 실시간 TTS 읽기 (공용 영어 마스터 연동)</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  영상은 원어민 영어 마스터 1편을 공용으로 재생하고, 학습자 언어 뜻·예문 번역은 화면 자막과 실시간 브라우저 음성(TTS)으로 제공합니다.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleRealtimeTts}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border shrink-0 transition-all ${
                  realtimeTtsEnabled
                    ? 'bg-sky-500 text-slate-950 border-sky-300 shadow-md'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {realtimeTtsEnabled ? '🔊 TTS 켜짐' : '🔇 자막만 표시'}
              </button>
            </div>
          )}

          {/* 1. Segment Repetition Settings */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 text-amber-400">
              <Volume2 className="w-4 h-4" />
              유닛 구성요소별 반복 횟수 설정
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {displayKeys.map((key) => {
                const st = settings[key] || { enabled: false, repeatCount: 1 };
                const guide = course.segmentGuide[key] || (key === 'pronunciationPractice' ? '발음 연습' : key);
                const isPronunciation = key === 'pronunciationPractice';

                return (
                  <div
                    key={key}
                    className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                      st.enabled
                        ? isPronunciation
                          ? 'bg-amber-950/25 border-amber-500/60 shadow-sm'
                          : 'bg-slate-800/90 border-amber-500/40 shadow-sm'
                        : 'bg-slate-850/50 border-slate-800 opacity-60'
                    }`}
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={st.enabled}
                        onChange={() => handleToggleKey(key)}
                        className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 border-slate-600 bg-slate-900 cursor-pointer"
                      />
                      <span className="font-bold text-slate-200 truncate flex items-center gap-1.5">
                        {isPronunciation && <Mic className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                        <span>{guide}</span>
                      </span>
                    </label>

                    {st.enabled && (
                      <div className="flex items-center gap-1.5 bg-slate-900 px-2 py-1 rounded-lg border border-slate-750">
                        <button
                          onClick={() => handleRepeatCountChange(key, st.repeatCount - 1)}
                          className="w-5 h-5 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="font-mono font-extrabold text-amber-300 min-w-[28px] text-center">
                          {st.repeatCount}회
                        </span>
                        <button
                          onClick={() => handleRepeatCountChange(key, st.repeatCount + 1)}
                          className="w-5 h-5 flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl flex items-center gap-2">
              <span>💡</span>
              <span>모든 구성요소 선택을 해제한 경우(디폴트)에는 유닛의 전체 구간을 1회씩 다 읽도록 자동으로 처리됩니다.</span>
            </div>
          </div>

          {/* 2. Playback Mode */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 text-amber-400">
              <RotateCcw className="w-4 h-4" />
              유닛 반복 및 자동 이동 방식
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => onChangePlaybackMode('infinite')}
                className={`p-3 rounded-xl border font-bold text-left transition-all ${
                  playbackMode === 'infinite'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md ring-1 ring-amber-400/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                }`}
              >
                <div className="text-xs font-extrabold">∞ 무한 반복</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                  현재 유닛의 모든 구간을 무한 반복
                </div>
              </button>

              <button
                onClick={() => onChangePlaybackMode('auto1')}
                className={`p-3 rounded-xl border font-bold text-left transition-all ${
                  playbackMode === 'auto1'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md ring-1 ring-amber-400/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                }`}
              >
                <div className="text-xs font-extrabold">1회 완료 후 자동 이동</div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                  유닛 1회 재생 후 다음 유닛으로 이동
                </div>
              </button>

              <button
                onClick={() => onChangePlaybackMode('autoN')}
                className={`p-3 rounded-xl border font-bold text-left transition-all ${
                  playbackMode === 'autoN'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md ring-1 ring-amber-400/30'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-750'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">N회 완료 후 자동 이동</span>
                </div>
                <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                  지정한 사이클 횟수 반복 후 자동 이동
                </div>
              </button>
            </div>

            {playbackMode === 'autoN' && (
              <div className="flex items-center gap-3 bg-slate-850 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-300 font-medium">유닛별 사이클 반복 횟수:</span>
                <div className="flex items-center gap-2">
                  {[2, 3, 5, 10].map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => onChangeAutoNCount(cnt)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                        autoNCount === cnt
                          ? 'bg-amber-500 text-slate-950 border-amber-400'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {cnt}회
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3. Playback Speed & Filters */}
          <div className="space-y-3 pt-3 border-t border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2 text-amber-400">
              <Filter className="w-4 h-4" />
              배속 및 유닛 필터링 옵션
            </h3>

            {/* Speed Selector */}
            <div className="flex flex-wrap items-center gap-2 bg-slate-850 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-300 font-medium mr-2">재생 속도:</span>
              {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                <button
                  key={rate}
                  onClick={() => onChangePlaybackRate(rate)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    playbackRate === rate
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Filter Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={onToggleExcludeCompleted}
                className={`p-3 rounded-xl border font-bold text-left transition-colors flex items-center gap-2 ${
                  excludeCompleted
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>완료된 유닛 건너뛰기</span>
              </button>

              <button
                onClick={onToggleReviewOnlyMode}
                className={`p-3 rounded-xl border font-bold text-left transition-colors flex items-center gap-2 ${
                  reviewOnlyMode
                    ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Bookmark className="w-4 h-4 shrink-0" />
                <span>복습 필요 유닛만 학습</span>
              </button>

              <button
                onClick={onToggleRandomMode}
                className={`p-3 rounded-xl border font-bold text-left transition-colors flex items-center gap-2 ${
                  randomMode
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>랜덤 순서 학습</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-850 px-5 py-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            설정 완료 및 플레이어로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};
