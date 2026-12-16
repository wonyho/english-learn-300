import React, { useState } from 'react';
import { Settings2, Repeat, ChevronDown, ChevronUp, CheckSquare, Square, Shuffle, Filter, RefreshCw } from 'lucide-react';
import { Course, SegmentSettingsMap, PlaybackMode } from '../types';

interface RepetitionControlsProps {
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
  queueLength: number;
}

export const RepetitionControls: React.FC<RepetitionControlsProps> = ({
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
  queueLength,
}) => {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  // Toggle single segment enable/disable
  const handleToggleSegment = (key: string) => {
    const current = settings[key] || { enabled: true, repeatCount: 1 };
    onChangeSettings({
      ...settings,
      [key]: { ...current, enabled: !current.enabled },
    });
  };

  // Change repeat count for segment
  const handleChangeRepeatCount = (key: string, repeatCount: number) => {
    const current = settings[key] || { enabled: true, repeatCount: 1 };
    onChangeSettings({
      ...settings,
      [key]: { ...current, repeatCount },
    });
  };

  // Preset Shortcuts
  const applyPreset = (type: 'balanced' | 'speak' | 'thorough') => {
    const newSettings: SegmentSettingsMap = { ...settings };
    const isTravel = course.category === 'travel';

    course.segmentKeys.forEach((key) => {
      if (isTravel) {
        if (type === 'balanced') {
          if (key === 'situationKo') newSettings[key] = { enabled: true, repeatCount: 1 };
          else if (key === 'targetFemale') newSettings[key] = { enabled: true, repeatCount: 3 };
          else if (key === 'targetMale') newSettings[key] = { enabled: true, repeatCount: 2 };
          else if (key === 'targetSlow') newSettings[key] = { enabled: true, repeatCount: 2 };
          else newSettings[key] = { enabled: true, repeatCount: 2 };
        } else if (type === 'speak') {
          if (key === 'situationKo') newSettings[key] = { enabled: false, repeatCount: 1 };
          else if (key === 'targetFemale') newSettings[key] = { enabled: true, repeatCount: 5 };
          else if (key === 'targetMale') newSettings[key] = { enabled: true, repeatCount: 5 };
          else if (key === 'targetSlow') newSettings[key] = { enabled: true, repeatCount: 3 };
          else newSettings[key] = { enabled: true, repeatCount: 3 };
        } else if (type === 'thorough') {
          newSettings[key] = { enabled: true, repeatCount: 3 };
        }
      } else {
        if (type === 'balanced') {
          if (key === 'wordKo') newSettings[key] = { enabled: true, repeatCount: 3 };
          else if (key === 'wordTarget') newSettings[key] = { enabled: true, repeatCount: 3 };
          else if (key === 'exampleKo') newSettings[key] = { enabled: true, repeatCount: 1 };
          else if (key === 'exampleTarget') newSettings[key] = { enabled: true, repeatCount: 5 };
          else newSettings[key] = { enabled: false, repeatCount: 1 };
        } else if (type === 'speak') {
          if (key === 'wordTarget') newSettings[key] = { enabled: true, repeatCount: 5 };
          else if (key === 'exampleTarget') newSettings[key] = { enabled: true, repeatCount: 5 };
          else newSettings[key] = { enabled: false, repeatCount: 1 };
        } else if (type === 'thorough') {
          newSettings[key] = { enabled: true, repeatCount: 3 };
        }
      }
    });
    onChangeSettings(newSettings);
  };

  // Compact summary string for collapsed view
  const summaryParts = course.segmentKeys
    .filter((k) => settings[k]?.enabled)
    .map((k) => `${course.segmentGuide[k] || k}×${settings[k]?.repeatCount || 1}`);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl text-white">
      {/* Header & Mobile Toggle */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-amber-400" />
          <h2 className="text-sm font-bold text-slate-100">1. 유닛 구성요소별 반복 설정</h2>
          <span className="text-xs bg-slate-800 text-amber-400 px-2 py-0.5 rounded-full border border-slate-700 font-mono">
            큐 {queueLength}구간
          </span>
        </div>

        {/* Mobile Toggle Button */}
        <button
          onClick={() => setIsMobileExpanded(!isMobileExpanded)}
          className="sm:hidden flex items-center gap-1 text-xs font-semibold text-amber-400 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700 hover:bg-slate-700 transition-colors"
        >
          {isMobileExpanded ? (
            <>
              <span>접기</span>
              <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <span>반복 설정 펼치기</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Summary preview on mobile when collapsed */}
      {!isMobileExpanded && (
        <div className="sm:hidden text-xs text-slate-300 bg-slate-850 p-2.5 rounded-xl border border-slate-800 flex items-center justify-between">
          <span className="truncate mr-2 font-medium">🔁 {summaryParts.join(' ')}</span>
          <span className="shrink-0 text-amber-400 text-[11px] font-bold">
            {playbackMode === 'infinite' ? '무한반복' : playbackMode === 'auto1' ? '1회 후 이동' : `${autoNCount}회 후 이동`}
          </span>
        </div>
      )}

      {/* Main Settings Panel (Always visible on desktop, toggled on mobile) */}
      <div className={`${isMobileExpanded ? 'block' : 'hidden'} sm:block space-y-4 mt-3 sm:mt-0`}>
        {/* Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-medium shrink-0 mr-1">빠른 추천:</span>
          <button
            onClick={() => applyPreset('balanced')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs transition-colors shrink-0"
          >
            🎯 기본 추천 (단어×3 예문×5)
          </button>
          <button
            onClick={() => applyPreset('speak')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs transition-colors shrink-0"
          >
            🗣️ 대상어 집중 (단어×5 예문×5)
          </button>
          <button
            onClick={() => applyPreset('thorough')}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs transition-colors shrink-0"
          >
            📚 전체 정독 (전 항목×3)
          </button>
        </div>

        {/* Segment Checkboxes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {course.segmentKeys.map((key) => {
            const st = settings[key] || { enabled: true, repeatCount: 1 };
            const labelName = course.segmentGuide[key] || key;

            return (
              <div
                key={key}
                className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                  st.enabled
                    ? 'bg-slate-800/90 border-slate-700/90 shadow-sm'
                    : 'bg-slate-900/50 border-slate-800/80 opacity-60'
                }`}
              >
                {/* Checkbox & Label */}
                <button
                  onClick={() => handleToggleSegment(key)}
                  className="flex items-center gap-2.5 text-xs font-semibold text-slate-200 hover:text-white text-left select-none min-w-0"
                >
                  {st.enabled ? (
                    <CheckSquare className="w-4 h-4 text-amber-400 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <span className="truncate">{labelName}</span>
                </button>

                {/* Repeat Selector */}
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <span className="text-[11px] text-slate-400">반복</span>
                  <select
                    disabled={!st.enabled}
                    value={st.repeatCount}
                    onChange={(e) => handleChangeRepeatCount(key, parseInt(e.target.value, 10))}
                    className="bg-slate-900 border border-slate-700 text-amber-300 text-xs font-bold rounded-md px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer disabled:opacity-40"
                  >
                    {[1, 2, 3, 4, 5, 7, 10].map((num) => (
                      <option key={num} value={num}>
                        {num}회
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2. Playback Progression Mode (무한 반복 vs 자동 이동) */}
        <div className="pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <Repeat className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-slate-200">2. 유닛 진행 & 반복 방식</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {/* Infinite Loop */}
            <label
              className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                playbackMode === 'infinite'
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 font-bold'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="playbackMode"
                checked={playbackMode === 'infinite'}
                onChange={() => onChangePlaybackMode('infinite')}
                className="accent-amber-500"
              />
              <span>● 수동 숙달 (무한 반복)</span>
            </label>

            {/* 1-Cycle Auto Next */}
            <label
              className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                playbackMode === 'auto1'
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 font-bold'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <input
                type="radio"
                name="playbackMode"
                checked={playbackMode === 'auto1'}
                onChange={() => onChangePlaybackMode('auto1')}
                className="accent-amber-500"
              />
              <span>○ 1회 완주 후 자동 다음</span>
            </label>

            {/* N-Cycle Auto Next */}
            <div
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                playbackMode === 'autoN'
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-300 font-bold'
                  : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <label className="flex items-center gap-2 cursor-pointer flex-1">
                <input
                  type="radio"
                  name="playbackMode"
                  checked={playbackMode === 'autoN'}
                  onChange={() => onChangePlaybackMode('autoN')}
                  className="accent-amber-500"
                />
                <span>○ N바퀴 후 자동 다음</span>
              </label>

              {playbackMode === 'autoN' && (
                <select
                  value={autoNCount}
                  onChange={(e) => onChangeAutoNCount(parseInt(e.target.value, 10))}
                  className="bg-slate-900 border border-slate-700 text-amber-300 text-xs font-bold rounded px-1.5 py-0.5 ml-1"
                >
                  {[2, 3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}바퀴
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* 3. Advanced Filtering & Play Options */}
        <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-slate-400 font-medium flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-amber-400" />
            진행 옵션:
          </span>

          <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={excludeCompleted}
              onChange={onToggleExcludeCompleted}
              className="accent-amber-500 rounded"
            />
            <span>완료 유닛 건너뛰기</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={reviewOnlyMode}
              onChange={onToggleReviewOnlyMode}
              className="accent-amber-500 rounded"
            />
            <span className="flex items-center gap-1">
              <RefreshCw className="w-3 h-3 text-amber-400" />
              복습 필요 유닛만
            </span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white select-none">
            <input
              type="checkbox"
              checked={randomMode}
              onChange={onToggleRandomMode}
              className="accent-amber-500 rounded"
            />
            <span className="flex items-center gap-1">
              <Shuffle className="w-3 h-3 text-amber-400" />
              랜덤 유닛 순서
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};
