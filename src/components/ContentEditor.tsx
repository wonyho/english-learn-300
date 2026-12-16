import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Plus, Trash2, Download, Upload, Copy, Check, Sparkles, Key, Video } from 'lucide-react';
import { SegmentInfo, Unit } from '../types';
import { formatTime } from '../data/courses';

interface ContentEditorProps {
  currentYoutubeId: string;
  onApplyCustomCourse?: (customUnits: Unit[], customYoutubeId: string) => void;
}

export const ContentEditor: React.FC<ContentEditorProps> = ({
  currentYoutubeId,
  onApplyCustomCourse,
}) => {
  const [videoUrl, setVideoUrl] = useState(`https://youtu.be/${currentYoutubeId}`);
  const [youtubeId, setYoutubeId] = useState(currentYoutubeId);
  const [player, setPlayer] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Segment creation state
  const [markStart, setMarkStart] = useState<number | null>(null);
  const [markEnd, setMarkEnd] = useState<number | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>('wordTarget');

  // Unit Form
  const [unitId, setUnitId] = useState('custom_001');
  const [targetWord, setTargetWord] = useState('');
  const [koreanMeaning, setKoreanMeaning] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [segmentText, setSegmentText] = useState('');

  // Segment Map for current draft unit
  const [segments, setSegments] = useState<Record<string, SegmentInfo>>({});
  const [unitsList, setUnitsList] = useState<Unit[]>([]);
  const [copied, setCopied] = useState(false);

  // Extract YouTube ID from URL or raw ID
  const extractYoutubeId = (url: string): string => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : url;
  };

  const handleUpdateUrl = () => {
    const extracted = extractYoutubeId(videoUrl);
    if (extracted) {
      setYoutubeId(extracted);
      if (player && player.loadVideoById) {
        player.loadVideoById(extracted);
      }
    }
  };

  // Keyboard Shortcuts (A: start, B: end, 1~5: segment key, Enter: save)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return; // ignore inside input fields
      }

      if (e.key === 'a' || e.key === 'A') {
        setMarkStart(currentTime);
      } else if (e.key === 'b' || e.key === 'B') {
        setMarkEnd(currentTime);
      } else if (e.key === '1') {
        setSelectedKey('wordTarget');
      } else if (e.key === '2') {
        setSelectedKey('wordKo');
      } else if (e.key === '3') {
        setSelectedKey('exampleTarget');
      } else if (e.key === '4') {
        setSelectedKey('exampleKo');
      } else if (e.key === '5') {
        setSelectedKey('exampleExplanation');
      } else if (e.key === 'Enter') {
        handleAddSegment();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTime, markStart, markEnd, selectedKey, segmentText]);

  // Handle Adding Segment
  const handleAddSegment = () => {
    if (markStart === null || markEnd === null) return;
    const startSec = Math.min(markStart, markEnd);
    const endSec = Math.max(markStart, markEnd);
    const durationSec = Math.round((endSec - startSec) * 1000) / 1000;

    const labels: Record<string, string> = {
      wordTarget: '대상어 단어',
      wordKo: '한국어 단어',
      exampleTarget: '대상어 예문',
      exampleKo: '한국어 예문',
      exampleExplanation: '예문 설명',
      exampleTargetMan: '대상어 예문(남)',
    };

    const newSeg: SegmentInfo = {
      start: startSec,
      end: endSec,
      duration: durationSec,
      label: labels[selectedKey] || selectedKey,
      text: segmentText,
    };

    setSegments((prev) => ({ ...prev, [selectedKey]: newSeg }));
    setSegmentText('');
  };

  // Save Unit
  const handleSaveUnit = () => {
    if (!targetWord || !koreanMeaning) return;

    const newUnit: Unit = {
      unitId,
      wordId: unitsList.length + 1,
      target: targetWord,
      korean: koreanMeaning,
      pronunciation,
      duration: 15.0,
      allVideoStart: markStart || 0,
      allVideoEnd: markEnd || 15,
      segments,
    };

    setUnitsList((prev) => [...prev, newUnit]);

    // Reset Form for next unit
    setUnitId(`custom_${String(unitsList.length + 2).padStart(3, '0')}`);
    setTargetWord('');
    setKoreanMeaning('');
    setPronunciation('');
    setSegments({});
    setMarkStart(null);
    setMarkEnd(null);
  };

  // Export JSON
  const handleExportJson = () => {
    const fullObj = {
      courseId: 'custom_course',
      name: '사용자 지정 코스',
      lang: 'custom',
      youtubeId,
      unitCount: unitsList.length,
      units: unitsList,
    };

    const str = JSON.stringify(fullObj, null, 2);
    navigator.clipboard.writeText(str);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl text-white space-y-6">
      {/* Editor Header */}
      <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Video className="w-5 h-5 text-amber-400" />
            유튜브 영상 구간 편집기 (Content Editor)
          </h2>
          <p className="text-xs text-slate-400">
            단축키(A: 시작점, B: 종료점, 1~5: 항목, Enter: 저장)를 활용해 영상 타임스탬프 유닛을 생성하세요.
          </p>
        </div>

        {unitsList.length > 0 && onApplyCustomCourse && (
          <button
            onClick={() => onApplyCustomCourse(unitsList, youtubeId)}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            ✓ 커스텀 코스로 플레이어에 적용 ({unitsList.length}유닛)
          </button>
        )}
      </div>

      {/* Video URL Input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="유튜브 영상 주소 (e.g. https://youtu.be/DYNcGe9zZDo)"
          className="flex-1 bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
        <button
          onClick={handleUpdateUrl}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl shrink-0 transition-colors"
        >
          영상 불러오기
        </button>
      </div>

      {/* Keyboard Shortcuts Quick Guide */}
      <div className="bg-slate-850 border border-slate-800 p-3 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-amber-400 flex items-center gap-1">
          <Key className="w-3.5 h-3.5" />
          단축키 안내:
        </span>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-300">
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">A : 시작점</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">B : 종료점</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">1 : 단어</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">2 : 한국어 설명</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">3 : 예문</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">4 : 예문 번역</span>
          <span className="bg-slate-800 px-2 py-0.5 rounded border border-slate-700">Enter : 항목 저장</span>
        </div>
      </div>

      {/* Timestamp Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Set Start / End Controls */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-200">구간 지정 (A/B)</h3>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const globalSeek = (window as any).__appSeekTo;
                const currentTimeVal = (window as any).__lastPlayerTime || 0;
                setMarkStart(currentTimeVal);
              }}
              className="flex-1 py-2 bg-slate-700 hover:bg-slate-650 text-slate-100 text-xs font-bold rounded-lg border border-slate-600 transition-colors"
            >
              [A] 시작점 지정
            </button>
            <span className="text-xs font-mono font-bold text-amber-300 min-w-[60px] text-center">
              {markStart !== null ? formatTime(markStart) : '미지정'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const currentTimeVal = (window as any).__lastPlayerTime || 0;
                setMarkEnd(currentTimeVal);
              }}
              className="flex-1 py-2 bg-slate-700 hover:bg-slate-650 text-slate-100 text-xs font-bold rounded-lg border border-slate-600 transition-colors"
            >
              [B] 종료점 지정
            </button>
            <span className="text-xs font-mono font-bold text-amber-300 min-w-[60px] text-center">
              {markEnd !== null ? formatTime(markEnd) : '미지정'}
            </span>
          </div>

          {/* Segment Type Selector */}
          <div className="space-y-1 pt-2">
            <label className="text-[11px] text-slate-400 font-medium">구간 종류 선택 (1~5):</label>
            <select
              value={selectedKey}
              onChange={(e) => setSelectedKey(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs font-bold rounded-lg p-2"
            >
              <option value="wordTarget">1: 대상어 단어 (wordTarget)</option>
              <option value="wordKo">2: 한국어 단어 (wordKo)</option>
              <option value="exampleTarget">3: 대상어 예문 (exampleTarget)</option>
              <option value="exampleKo">4: 한국어 예문 번역 (exampleKo)</option>
              <option value="exampleExplanation">5: 예문 문법 설명 (exampleExplanation)</option>
            </select>
          </div>

          {/* Segment Text Input */}
          <input
            type="text"
            value={segmentText}
            onChange={(e) => setSegmentText(e.target.value)}
            placeholder="항목 자막/텍스트 내용 입력 (선택)"
            className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-lg px-3 py-2"
          />

          <button
            onClick={handleAddSegment}
            disabled={markStart === null || markEnd === null}
            className="w-full py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg shadow-md transition-colors"
          >
            + 구간 저장 (Enter)
          </button>
        </div>

        {/* Unit Info Form */}
        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-200">유닛 어휘 정보 입력</h3>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 font-medium">유닛 ID:</label>
              <input
                type="text"
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-lg p-1.5"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 font-medium">발음 표기:</label>
              <input
                type="text"
                value={pronunciation}
                onChange={(e) => setPronunciation(e.target.value)}
                placeholder="예: 워 / 니 / 뚜이"
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-lg p-1.5"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-medium">대상어 표기 (Target):</label>
            <input
              type="text"
              value={targetWord}
              onChange={(e) => setTargetWord(e.target.value)}
              placeholder="예: cố gắng / 我 / gracias"
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-lg p-1.5 font-bold text-amber-300"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 font-medium">한국어 뜻 (Meaning):</label>
            <input
              type="text"
              value={koreanMeaning}
              onChange={(e) => setKoreanMeaning(e.target.value)}
              placeholder="예: 노력하다, 애쓰다"
              className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-lg p-1.5"
            />
          </div>

          <button
            onClick={handleSaveUnit}
            disabled={!targetWord || !koreanMeaning}
            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold rounded-lg shadow-md transition-colors"
          >
            ✓ 유닛 완성 및 추가 ({Object.keys(segments).length}개 구간 저장됨)
          </button>
        </div>
      </div>

      {/* Created Units & JSON Export */}
      <div className="bg-slate-850 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200">
            생성된 유닛 목록 ({unitsList.length}개)
          </h3>

          <button
            onClick={handleExportJson}
            disabled={unitsList.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? '복사됨!' : 'JSON 복사'}</span>
          </button>
        </div>

        {unitsList.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-4">아직 생성된 유닛이 없습니다.</p>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-xs">
            {unitsList.map((u, idx) => (
              <div
                key={u.unitId}
                className="bg-slate-900 border border-slate-800 p-2 rounded-lg flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-amber-400 font-bold">#{idx + 1}</span>
                  <span className="font-bold text-slate-200">{u.target}</span>
                  <span className="text-slate-400">({u.korean})</span>
                </div>
                <span className="text-[10px] text-slate-500">
                  구간 {Object.keys(u.segments).length}개
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
