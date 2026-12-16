import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  RotateCcw,
  ArrowRight,
  Award,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Keyboard,
  X,
  Lock,
  ExternalLink,
  ShieldAlert,
  RefreshCw,
} from 'lucide-react';
import { Unit } from '../types';
import {
  LANG_SPEECH_MAP,
  LANG_DISPLAY_MAP,
  isSpeechRecognitionSupported,
  isRunningInIframe,
  evaluatePronunciation,
  playNativeAudio,
  PronunciationScoreResult,
} from '../utils/pronunciation';

interface PronunciationPracticeProps {
  unit: Unit;
  lang: string;
  repeatIndex?: number;
  repeatTotal?: number;
  onProceedToNextStep: () => void;
  onClose?: () => void;
  isInlineOverlay?: boolean;
}

export const PronunciationPractice: React.FC<PronunciationPracticeProps> = ({
  unit,
  lang,
  repeatIndex = 1,
  repeatTotal = 1,
  onProceedToNextStep,
  onClose,
  isInlineOverlay = false,
}) => {
  // Target sentence & translation - handles both vocab courses and travel courses cleanly
  const targetSentence =
    unit.segments?.exampleTargetMan?.text ||
    unit.segments?.exampleTarget?.text ||
    unit.segments?.teachTarget?.text ||
    unit.segments?.repeat?.text ||
    unit.segments?.slow?.text ||
    unit.segments?.wordTarget?.text ||
    unit.target;

  const koreanSentence =
    unit.segments?.exampleKo?.text ||
    unit.segments?.teachKo?.text ||
    unit.segments?.wordKo?.text ||
    unit.korean;

  const phoneticGuide = unit.pronunciation || '';

  // Language info
  const langInfo = LANG_DISPLAY_MAP[lang] || { name: '대상어', flag: '🌐' };
  const speechLang = LANG_SPEECH_MAP[lang] || 'vi-VN';

  // State
  const [isListening, setIsListening] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<PronunciationScoreResult | null>(null);
  const [bestScore, setBestScore] = useState<number>(0);
  const [attemptCount, setAttemptCount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualText, setManualText] = useState('');

  // Microphone state: default to 'ready' (prompt) - DO NOT pre-lock on mount!
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [showPermissionGuide, setShowPermissionGuide] = useState(false);

  const recognitionRef = useRef<any>(null);
  const latestTranscriptRef = useRef<string>('');
  const hasEvaluatedRef = useRef<boolean>(false);
  const silenceTimerRef = useRef<any>(null);
  const isSupported = isSpeechRecognitionSupported();
  const inIframe = typeof window !== 'undefined' ? isRunningInIframe() : false;

  // Reset or initialize state when unit changes
  useEffect(() => {
    setTranscript('');
    latestTranscriptRef.current = '';
    hasEvaluatedRef.current = false;
    setResult(null);
    setErrorMessage(null);
    setAttemptCount(0);
    setBestScore(0);
    setManualText('');
  }, [unit.unitId]);

  // Clean up recognition on unmount
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Evaluate speech immediately with scoring algorithm
  const handleEvaluate = (spokenText: string) => {
    const trimmed = (spokenText || '').trim();
    if (!trimmed) {
      setErrorMessage('발음된 내용이 없습니다. 마이크 버튼을 누르고 말씀해 주세요.');
      return;
    }

    hasEvaluatedRef.current = true;
    const evalResult = evaluatePronunciation(targetSentence, trimmed, lang);
    setResult(evalResult);
    setAttemptCount((prev) => prev + 1);
    setBestScore((prev) => Math.max(prev, evalResult.score));
    setErrorMessage(null);
  };

  // Listen / Record speech - direct native SpeechRecognition without blocking getUserMedia
  const startListening = () => {
    setErrorMessage(null);
    hasEvaluatedRef.current = false;
    latestTranscriptRef.current = '';
    setTranscript('');
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    if (!isSupported) {
      setShowManualInput(true);
      setShowPermissionGuide(true);
      setErrorMessage('현재 브라우저 환경에서는 Web Speech API가 지원되지 않아 텍스트 입력 모드로 전환합니다.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setShowManualInput(true);
      setShowPermissionGuide(true);
      setErrorMessage('음성 인식을 지원하지 않는 브라우저입니다.');
      return;
    }

    try {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = speechLang;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
        latestTranscriptRef.current = '';
        hasEvaluatedRef.current = false;
        setPermissionStatus('granted');
        setShowPermissionGuide(false);
        setErrorMessage(null);
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        let isFinal = false;

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          if (res && res[0]) {
            fullTranscript += res[0].transcript;
            if (res.isFinal) {
              isFinal = true;
            }
          }
        }

        const trimmed = fullTranscript.trim();
        setTranscript(trimmed);
        latestTranscriptRef.current = trimmed;

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Auto-evaluate if speech marked as final
        if (isFinal && trimmed && !hasEvaluatedRef.current) {
          handleEvaluate(trimmed);
        } else if (trimmed) {
          // If the user pauses for 1.3 seconds, auto-evaluate the recognized sentence!
          silenceTimerRef.current = setTimeout(() => {
            const currentSpoken = latestTranscriptRef.current.trim();
            if (currentSpoken && !hasEvaluatedRef.current) {
              handleEvaluate(currentSpoken);
              try {
                recognition.stop();
              } catch {
                // ignore
              }
            }
          }, 1300);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        // If we already received speech words before the error, grade them immediately!
        const textToScore = latestTranscriptRef.current.trim();
        if (textToScore && !hasEvaluatedRef.current) {
          handleEvaluate(textToScore);
          return;
        }

        if (event.error === 'not-allowed') {
          setPermissionStatus('denied');
          setShowPermissionGuide(true);
          if (inIframe) {
            setErrorMessage('브라우저 보안 정책(iframe 권한 격리)으로 마이크가 차단되었습니다. [새 탭에서 열기]를 누르시면 마이크가 바로 정상 작동합니다.');
          } else {
            setErrorMessage('마이크 사용 권한이 차단되어 있습니다. 주소창 자물쇠(🔒)에서 허용으로 변경해 주세요.');
          }
          setShowManualInput(true);
        } else if (event.error === 'no-speech') {
          setErrorMessage('음성이 감지되지 않았습니다. 마이크 버튼을 다시 누르고 조금 더 크게 말씀해 보세요.');
        } else if (event.error === 'network') {
          setErrorMessage('음성 인식 통신 상태가 원활하지 않습니다. 네트워크 연결을 확인하거나 아래 버튼으로 채점해 보세요.');
        } else {
          setErrorMessage(`음성 인식 알림 (${event.error}). 다시 시도해 주세요.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        // Grade on recognition completion if not already evaluated
        const textToEvaluate = latestTranscriptRef.current.trim();
        if (textToEvaluate && !hasEvaluatedRef.current) {
          handleEvaluate(textToEvaluate);
        }
      };

      recognition.start();
    } catch (e: any) {
      console.error('Failed to start speech recognition:', e);
      setIsListening(false);
      if (e?.name === 'NotAllowedError' || String(e).includes('not-allowed')) {
        setPermissionStatus('denied');
        setShowPermissionGuide(true);
        if (inIframe) {
          setErrorMessage('브라우저 보안 정책(iframe 권한 격리)으로 마이크가 차단되었습니다. [새 탭에서 열기]를 누르시면 마이크가 바로 정상 작동합니다.');
        } else {
          setErrorMessage('마이크 사용 권한이 차단되어 있습니다. 주소창에서 권한을 허용해 주세요.');
        }
      } else {
        setErrorMessage('음성 인식을 시작할 수 없습니다. 다시 시도해 주세요.');
      }
    }
  };

  const stopListening = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    const textToEvaluate = latestTranscriptRef.current.trim();
    if (textToEvaluate && !hasEvaluatedRef.current) {
      handleEvaluate(textToEvaluate);
    }
  };

  // Play Reference Audio
  const handlePlayAudio = async () => {
    if (isPlayingAudio) return;
    setIsPlayingAudio(true);
    try {
      await playNativeAudio(targetSentence, lang);
    } finally {
      setIsPlayingAudio(false);
    }
  };

  // Score display coloring
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10';
    if (score >= 75) return 'text-sky-400 border-sky-500/50 bg-sky-500/10';
    if (score >= 55) return 'text-amber-400 border-amber-500/50 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/50 bg-rose-500/10';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-500 text-slate-950';
    if (score >= 75) return 'bg-sky-500 text-slate-950';
    if (score >= 55) return 'bg-amber-500 text-slate-950';
    return 'bg-rose-500 text-white';
  };

  return (
    <div
      className={`w-full flex flex-col justify-between ${
        isInlineOverlay
          ? 'absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md p-4 sm:p-6 overflow-y-auto'
          : 'bg-slate-900 border border-slate-700/80 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5'
      }`}
    >
      {/* 1. Header Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">
                {langInfo.flag} {langInfo.name} 발음 연습
              </span>
              <span className="text-xs font-mono text-slate-400">
                Unit {String(unit.wordId).padStart(3, '0')}
              </span>
              {repeatTotal > 1 && (
                <span className="text-[11px] font-bold text-amber-300 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                  {repeatIndex}/{repeatTotal}회차
                </span>
              )}
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white mt-0.5">
              원어민 예문을 듣고 따라 말해보세요
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {inIframe && (
            <a
              href={window.location.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 hover:text-white rounded-xl text-xs font-bold transition-colors"
              title="브라우저 독립 탭에서 열어 마이크 제약 없이 사용하기"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>새 탭에서 열기</span>
            </a>
          )}
          {bestScore > 0 && (
            <div className="hidden xs:flex items-center gap-1.5 px-3 py-1 bg-amber-500/15 border border-amber-500/30 rounded-xl text-xs font-bold text-amber-300">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>최고 점수: {bestScore}점</span>
            </div>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 transition-colors"
              title="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Target Sentence Card (What the user needs to pronounce) */}
      <div className="bg-slate-850 border border-slate-750 rounded-2xl p-4 sm:p-5 text-center relative shadow-inner my-2">
        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-center gap-1.5">
          <span>대상어 예문 (Target Sentence)</span>
        </div>

        {/* Large Target Sentence */}
        <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-amber-300 tracking-wide my-2 leading-snug">
          {targetSentence}
        </div>

        {/* Phonetics & Korean Translation */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-slate-300 mt-1">
          {phoneticGuide && (
            <span className="font-mono text-amber-400/90 bg-slate-900 px-2.5 py-0.5 rounded-md border border-slate-700">
              [{phoneticGuide}]
            </span>
          )}
          <span className="font-medium text-slate-200">
            {koreanSentence}
          </span>
        </div>

        {/* Native Audio Playback Button */}
        <div className="mt-3 flex items-center justify-center">
          <button
            onClick={handlePlayAudio}
            disabled={isPlayingAudio}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-amber-300 rounded-xl text-xs font-bold border border-slate-700 transition-all shadow-sm active:scale-95"
          >
            <Volume2 className={`w-4 h-4 text-amber-400 ${isPlayingAudio ? 'animate-bounce' : ''}`} />
            <span>{isPlayingAudio ? '원어민 소리 재생 중...' : '🔊 원어민 소리 다시 듣기'}</span>
          </button>
        </div>
      </div>

      {/* 3. Interactive Practice & Speech Recognition Section */}
      <div className="space-y-4">
        {/* Microphone Permission Guide Card (Shows when blocked or when requested) */}
        {showPermissionGuide && (
          <div className="bg-slate-900 border-2 border-amber-500/60 rounded-2xl p-4 sm:p-5 text-left space-y-3.5 shadow-2xl animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30 shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-1.5">
                    <span>마이크 권한 및 브라우저 환경 안내</span>
                    <span className="text-[11px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                      필수 확인
                    </span>
                  </h4>
                  <p className="text-xs text-amber-200/90 mt-0.5 leading-relaxed">
                    {inIframe ? (
                      <>
                        현재 화면은 <strong>AI Studio 미리보기(iframe)</strong> 내부입니다. 최신 브라우저(크롬 120+)는 보안상 <strong>iframe 내부의 마이크 접근을 엄격히 차단</strong>하므로, 주소창 자물쇠 설정과 무관하게 마이크가 차단됩니다.
                      </>
                    ) : (
                      <>
                        브라우저에서 마이크 접근이 제한되었습니다. 주소창 왼쪽 자물쇠(🔒)에서 마이크를 '허용'해 주세요.
                      </>
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowPermissionGuide(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                title="가이드 닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick 2-Way Resolution */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-sky-950/40 border border-sky-500/40 rounded-xl p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-sky-400 font-bold mb-1">
                    <ExternalLink className="w-4 h-4" />
                    <span>방법 1. 독립 탭에서 열기 (마이크 100% 정상 작동)</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    iframe 보안 제한이 없는 <strong>독립 브라우저 탭</strong>으로 열면 크롬 마이크 허용 팝업이 바로 뜨고 음성 인식이 정상 작동합니다.
                  </p>
                </div>
                <div className="mt-2.5">
                  <a
                    href={window.location.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold rounded-lg text-xs shadow-md transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>🚀 새 탭(독립 창)에서 열기</span>
                  </a>
                </div>
              </div>

              <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-amber-400 font-bold mb-1">
                    <Sparkles className="w-4 h-4" />
                    <span>방법 2. 마이크 없이 점수 평가 바로 테스트</span>
                  </div>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    원문 정답 예문이나 직접 입력한 텍스트로 <strong>발음 정확도 채점 알고리즘, 반복 횟수, 다음 단계 진행</strong>을 즉시 테스트할 수 있습니다.
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={() => handleEvaluate(targetSentence)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-lg text-xs shadow-md transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>🎯 정답 예문으로 즉시 채점</span>
                  </button>
                  <button
                    onClick={() => setShowManualInput(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700"
                  >
                    <Keyboard className="w-3.5 h-3.5 text-amber-300" />
                    <span>직접 입력</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800 text-xs">
              <button
                onClick={startListening}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl border border-slate-700 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>🎙️ 마이크 다시 시도하기</span>
              </button>
              <button
                onClick={() => setShowPermissionGuide(false)}
                className="text-slate-400 hover:text-white px-3 py-1 text-xs"
              >
                가이드 닫기
              </button>
            </div>
          </div>
        )}

        {/* Recording Visualizer & Big Mic Button */}
        <div className="flex flex-col items-center justify-center py-2">
          <button
            onClick={isListening ? stopListening : startListening}
            className={`relative p-5 sm:p-6 rounded-full border-2 transition-all transform active:scale-95 shadow-xl flex items-center justify-center ${
              isListening
                ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-300 ring-8 ring-rose-500/30 animate-pulse'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 shadow-amber-500/25 hover:scale-105'
            }`}
            title={isListening ? '말씀을 마친 후 클릭하면 채점됩니다' : '클릭하여 발음 녹음 시작'}
          >
            {isListening ? (
              <MicOff className="w-8 h-8 sm:w-10 sm:h-10" />
            ) : (
              <Mic className="w-8 h-8 sm:w-10 sm:h-10" />
            )}
          </button>

          <div className="mt-2 text-center">
            <span className="text-xs sm:text-sm font-bold text-slate-200">
              {isListening ? (
                <span className="text-rose-400 animate-pulse flex items-center gap-1.5 justify-center">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  듣고 있습니다... 문장을 소리 내어 말해보세요! (말이 끝나면 자동 채점)
                </span>
              ) : result ? (
                <span className="text-slate-300">
                  마이크 버튼을 눌러 <span className="text-amber-400 font-extrabold">다시 말하고 채점</span>할 수 있습니다.
                </span>
              ) : (
                <span className="text-slate-300">
                  마이크 버튼을 누르고 <span className="text-amber-400 font-bold">대상어 예문</span>을 소리 내어 읽어보세요.
                </span>
              )}
            </span>
          </div>

          {/* Quick test buttons under mic */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
            <button
              onClick={() => handleEvaluate(targetSentence)}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 rounded-lg text-[11px] font-bold border border-amber-500/30 transition-colors active:scale-95"
              title="원문 예문으로 채점 결과 즉시 확인하기"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>🎯 정답 예문으로 즉시 채점 테스트</span>
            </button>
            {inIframe && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 rounded-lg text-[11px] font-bold border border-sky-500/30 transition-colors"
                title="마이크를 제약 없이 사용하려면 새 창에서 엽니다"
              >
                <ExternalLink className="w-3 h-3" />
                <span>새 탭에서 열기</span>
              </a>
            )}
          </div>

          {/* Error Message if permission denied or no speech */}
          {errorMessage && (
            <div className="mt-2.5 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 max-w-lg w-full">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setShowPermissionGuide(true)}
                  className="px-2 py-0.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded font-bold text-[11px] border border-amber-500/30"
                >
                  해결 가이드
                </button>
                <button
                  onClick={startListening}
                  className="px-2 py-0.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 rounded font-bold text-[11px] border border-rose-500/30"
                >
                  재시도
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Spoken Transcript & Immediate Evaluation Trigger */}
        {transcript && (
          <div className="bg-slate-800/90 border border-slate-750 rounded-xl p-3.5 text-center animate-in fade-in space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <Volume2 className="w-3.5 h-3.5" />
                {isListening ? '실시간 인식 중인 음성:' : '인식 완료된 음성:'}
              </span>
              <button
                onClick={() => handleEvaluate(transcript)}
                className="flex items-center gap-1 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg font-extrabold text-xs shadow-md transition-all active:scale-95"
              >
                <Sparkles className="w-3 h-3" />
                <span>⚡ 지금 채점하기</span>
              </button>
            </div>
            <div className="text-base sm:text-lg font-bold text-amber-300 bg-slate-900/80 p-2.5 rounded-lg border border-slate-700 select-all">
              "{transcript}"
            </div>
          </div>
        )}

        {/* 4. Score & Evaluation Result Card ("점수는 계속 반복하여 확인할 수 있도록") */}
        {result && (
          <div className="bg-slate-850 border border-slate-750 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg animate-in zoom-in-95 duration-200">
            {/* Score Banner */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div
                  className={`px-4 py-2 rounded-2xl border-2 font-mono font-black text-2xl sm:text-3xl flex items-center gap-1.5 shadow-md ${getScoreColor(
                    result.score
                  )}`}
                >
                  <span>{result.score}</span>
                  <span className="text-sm font-bold">점</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${getScoreBadgeColor(
                        result.score
                      )}`}
                    >
                      {result.score >= 90
                        ? 'EXCELLENT'
                        : result.score >= 75
                        ? 'GREAT'
                        : result.score >= 55
                        ? 'GOOD'
                        : 'KEEP TRYING'}
                    </span>
                    <span className="text-xs text-slate-400">시도 횟수: {attemptCount}회</span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-100 mt-1">
                    {result.feedbackMessage}
                  </p>
                </div>
              </div>

              {/* Retry Button */}
              <button
                onClick={startListening}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-amber-300 rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm active:scale-95 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>다시 발음하기</span>
              </button>
            </div>

            {/* Comparison Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-bold shrink-0 min-w-[75px]">인식된 발음:</span>
                <span className="font-semibold text-amber-300">{result.recognizedText || '(인식 내용 없음)'}</span>
              </div>

              <div className="flex items-start gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                <span className="text-slate-400 font-bold shrink-0 min-w-[75px]">목표 예문:</span>
                <span className="font-medium text-slate-200">{targetSentence}</span>
              </div>

              {/* Word-by-word Match Highlighting */}
              <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 font-bold mb-1">단어별 발음 일치도:</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.tokens.map((tok, idx) => {
                    const isCorrect = tok.status === 'correct';
                    const isPartial = tok.status === 'partial';

                    return (
                      <span
                        key={idx}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          isCorrect
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                            : isPartial
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                            : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        ) : isPartial ? (
                          <Sparkles className="w-3 h-3 text-amber-400" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-rose-400" />
                        )}
                        <span>{tok.word}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Manual Keyboard Input Option (Fallback / Simulator) */}
        {showManualInput && (
          <div className="bg-slate-850 border border-slate-750 rounded-xl p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300 font-bold">
              <span className="flex items-center gap-1.5 text-amber-400">
                <Keyboard className="w-3.5 h-3.5" />
                직접 텍스트로 발음 테스트하기
              </span>
              <button
                onClick={() => setManualText(targetSentence)}
                className="text-[11px] text-slate-400 hover:text-amber-300 underline"
              >
                정답 예문 채우기
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder="발음한 텍스트를 입력해 점수를 테스트하세요"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-amber-400 text-xs"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEvaluate(manualText);
                }}
              />
              <button
                onClick={() => handleEvaluate(manualText)}
                className="px-3 py-1.5 bg-amber-500 text-slate-950 font-bold rounded-lg hover:bg-amber-400 transition-colors"
              >
                점수 평가
              </button>
            </div>
          </div>
        )}

        {/* Toggle Manual Input Button */}
        {!showManualInput && (
          <div className="text-center">
            <button
              onClick={() => setShowManualInput(true)}
              className="text-[11px] text-slate-400 hover:text-slate-200 inline-flex items-center gap-1 transition-colors"
            >
              <Keyboard className="w-3 h-3" />
              <span>마이크 연결이 안 되나요? 텍스트로 테스트하기</span>
            </button>
          </div>
        )}
      </div>

      {/* 5. Navigation / Next Step Action Button ("다음단계로 넘어가고 싶을 때는 넘어가는 버튼이 나오도록") */}
      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
        <div className="text-xs text-slate-400">
          {attemptCount > 0 ? (
            <span>
              총 <strong className="text-amber-400">{attemptCount}회</strong> 발음 확인 완료
            </span>
          ) : (
            <span>원할 때 언제든 다음 단계로 넘어갈 수 있습니다.</span>
          )}
        </div>

        <button
          onClick={onProceedToNextStep}
          className="flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs sm:text-sm font-extrabold shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
        >
          <span>다음 단계로 넘어가기</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
