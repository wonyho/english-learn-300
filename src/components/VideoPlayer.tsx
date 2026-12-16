import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Gauge,
  Sparkles,
  MoveHorizontal,
  Volume2,
  Settings,
  ListFilter,
  CheckCircle2,
  Bookmark,
  SkipBack,
  SkipForward,
  Edit3,
  Layers,
  Maximize2,
  Minimize2,
  Mic,
} from 'lucide-react';
import { Unit, UnitProgress, QueueItem } from '../types';
import { formatTime } from '../data/courses';
import { PronunciationPractice } from './PronunciationPractice';

declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
    YT: any;
    __appPauseVideo?: () => void;
    __appPlayVideo?: () => void;
  }
}

interface VideoPlayerProps {
  youtubeId: string;
  unit: Unit;
  totalUnits: number;
  progress?: UnitProgress;
  courseLang?: string;
  targetLang?: string;
  segmentGuide?: Record<string, string>;
  allowPronunciation?: boolean;
  isUniversalWordCourse?: boolean;
  realtimeTtsEnabled?: boolean;
  onToggleRealtimeTts?: () => void;
  isPlaying: boolean;
  onPlayPauseToggle: () => void;
  onSetPlaying?: (playing: boolean) => void;
  onTimeUpdate: (currentTime: number) => void;
  onSeekTo: (seconds: number) => void;
  onSkipNextSegment: () => void;
  onRestartSegment: () => void;
  onPrevUnit: () => void;
  onNextUnit: () => void;
  onProceedFromPractice?: () => void;
  activeQueueItem?: QueueItem;
  queueIndex: number;
  queueTotal: number;
  playbackRate: number;
  onChangePlaybackRate: (rate: number) => void;
  onSeekDelta: (deltaSeconds: number) => void;
  onToggleComplete: () => void;
  onToggleReview: () => void;
  onOpenSettings: () => void;
  onOpenUnitList: () => void;
  onOpenEditor: () => void;
  onSwitchMode?: (modeKey: 'sentence' | 'dialogue' | 'teach') => void;
  onSelectSentence?: (lineNum: number) => void;
  children?: React.ReactNode;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  youtubeId,
  unit,
  totalUnits,
  progress,
  courseLang = 'ko',
  targetLang = 'en',
  segmentGuide,
  allowPronunciation = true,
  isUniversalWordCourse = false,
  realtimeTtsEnabled = true,
  onToggleRealtimeTts,
  isPlaying,
  onPlayPauseToggle,
  onSetPlaying,
  onTimeUpdate,
  onSeekTo,
  onSkipNextSegment,
  onRestartSegment,
  onPrevUnit,
  onNextUnit,
  onProceedFromPractice,
  activeQueueItem,
  queueIndex,
  queueTotal,
  playbackRate,
  onChangePlaybackRate,
  onSeekDelta,
  onToggleComplete,
  onToggleReview,
  onOpenSettings,
  onOpenUnitList,
  onOpenEditor,
  onSwitchMode,
  onSelectSentence,
  children,
}) => {
  const [isPracticeModalOpen, setIsPracticeModalOpen] = useState(false);
  const playerRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Gesture State
  const [dragInfo, setDragInfo] = useState<{
    active: boolean;
    startX: number;
    startY: number;
    deltaX: number;
    deltaY: number;
    calculatedSeekTime?: number;
    speedChangeMsg?: string;
  }>({ active: false, startX: 0, startY: 0, deltaX: 0, deltaY: 0 });

  const [gestureFeedback, setGestureFeedback] = useState<string | null>(null);
  const touchTimerRef = useRef<any>(null);
  const holdTimerRef = useRef<any>(null);
  const tapCountRef = useRef<{ left: number; right: number }>({ left: 0, right: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const [showOverlayControls, setShowOverlayControls] = useState(true);
  const onSetPlayingRef = useRef(onSetPlaying);
  useEffect(() => {
    onSetPlayingRef.current = onSetPlaying;
  }, [onSetPlaying]);

  const isPlayingRef = useRef(isPlaying);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const isTtsOnlyRef = useRef<boolean>(Boolean(activeQueueItem?.ttsOnly));
  useEffect(() => {
    isTtsOnlyRef.current = Boolean(activeQueueItem?.ttsOnly);
  }, [activeQueueItem?.ttsOnly]);

  const overlayHideTimerRef = useRef<any>(null);

  const [playStatusFeedback, setPlayStatusFeedback] = useState<'play' | 'pause' | null>(null);
  const statusFeedbackTimerRef = useRef<any>(null);

  const handlePlayPauseWithFeedback = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const nextState = !isPlaying;

    // 즉시 플레이어 객체에 직접 명령을 하달하여 지연 없이 정지/재생
    try {
      const p = playerRef.current;
      if (p) {
        if (!nextState || isTtsOnlyRef.current) {
          // 정지 요청 또는 자국어 TTS 스텝인 경우 YouTube 음성이 겹치지 않도록 일시정지
          if (typeof p.pauseVideo === 'function') {
            p.pauseVideo();
          }
        } else {
          // 재생 요청
          if (typeof p.playVideo === 'function') {
            p.playVideo();
          }
        }
      }
    } catch (err) {
      console.warn('Direct play/pause invocation error:', err);
    }

    if (onSetPlaying) {
      onSetPlaying(nextState);
    } else {
      onPlayPauseToggle();
    }

    setPlayStatusFeedback(nextState ? 'play' : 'pause');
    if (statusFeedbackTimerRef.current) clearTimeout(statusFeedbackTimerRef.current);
    statusFeedbackTimerRef.current = setTimeout(() => {
      setPlayStatusFeedback(null);
    }, 900);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFS = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement
      );
      setIsNativeFullscreen(isFS);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }

    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }

    if (!containerRef.current) return;

    if (!isNativeFullscreen) {
      const elem = containerRef.current as any;
      let fsPromise: Promise<void> | null = null;

      try {
        if (elem.requestFullscreen) {
          fsPromise = elem.requestFullscreen();
        } else if (elem.webkitRequestFullscreen) {
          fsPromise = elem.webkitRequestFullscreen();
        } else if (elem.msRequestFullscreen) {
          fsPromise = elem.msRequestFullscreen();
        }
      } catch (err) {
        console.warn('Native fullscreen call error:', err);
      }

      if (fsPromise && typeof fsPromise.catch === 'function') {
        fsPromise.catch((err) => {
          console.warn('Native fullscreen request rejected, using pseudo fullscreen:', err);
          setIsPseudoFullscreen(true);
        });
      } else if (!fsPromise) {
        // Device or browser does not support HTML5 Fullscreen API (e.g. iOS Safari)
        setIsPseudoFullscreen(true);
      }
    } else {
      try {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        }
      } catch (err) {
        console.warn('Exit fullscreen error:', err);
      }
      setIsNativeFullscreen(false);
    }
  };

  const handleContainerActivity = () => {
    setShowOverlayControls(true);
    if (overlayHideTimerRef.current) clearTimeout(overlayHideTimerRef.current);
    if (isPlaying) {
      overlayHideTimerRef.current = setTimeout(() => {
        setShowOverlayControls(false);
      }, 3500);
    }
  };

  const isCompleted = progress?.status === 'completed';
  const isReviewNeeded = progress?.status === 'review';

  const effectiveVideoId = /^[A-Za-z0-9_-]{11}$/.test(youtubeId) ? youtubeId : '';

  // Initialize YouTube IFrame API safely with single instance & update
  useEffect(() => {
    let checkInterval: any;

    const createOrUpdatePlayer = () => {
      if (!effectiveVideoId) return;

      if (playerRef.current) {
        try {
          if (typeof playerRef.current.cueVideoById === 'function') {
            playerRef.current.cueVideoById(effectiveVideoId);
          }
        } catch (e) {
          console.warn('Error cueing video ID:', e);
        }
        return;
      }

      const container = document.getElementById('youtube-player-element');
      if (!container) return;

      try {
        playerRef.current = new window.YT.Player('youtube-player-element', {
          height: '100%',
          width: '100%',
          videoId: effectiveVideoId,
          playerVars: {
            autoplay: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            fs: 0,
          },
          events: {
            onReady: () => {
              setIsReady(true);
              if (playerRef.current && typeof playerRef.current.setPlaybackRate === 'function') {
                playerRef.current.setPlaybackRate(playbackRate);
              }
            },
            onStateChange: (event: any) => {
              // YouTube Player States:
              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
              if (event.data === 1) {
                if (isTtsOnlyRef.current && playerRef.current && typeof playerRef.current.pauseVideo === 'function') {
                  playerRef.current.pauseVideo();
                  return;
                }
                if (onSetPlayingRef.current) {
                  onSetPlayingRef.current(true);
                }
              } else if (event.data === 2 || event.data === 0) {
                // During a virtual learner TTS step, YouTube is intentionally paused — keep app playing!
                if (isTtsOnlyRef.current) return;
                if (onSetPlayingRef.current) {
                  onSetPlayingRef.current(false);
                }
              }
            },
            onError: (err: any) => {
              console.error('YouTube Player Error:', err);
            },
          },
        });
      } catch (err) {
        console.error('Failed to instantiate YT.Player:', err);
      }
    };

    if (!window.YT) {
      const existingTag = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existingTag) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
      }

      window.onYouTubeIframeAPIReady = () => {
        createOrUpdatePlayer();
      };

      checkInterval = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(checkInterval);
          createOrUpdatePlayer();
        }
      }, 200);
    } else {
      createOrUpdatePlayer();
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
    };
  }, [effectiveVideoId]);

  // Load new video ID if changed
  useEffect(() => {
    if (isReady && playerRef.current && typeof playerRef.current.cueVideoById === 'function') {
      playerRef.current.cueVideoById(effectiveVideoId);
    }
  }, [effectiveVideoId, isReady]);

  // Handle Play/Pause synchronization with state
  useEffect(() => {
    if (!isReady || !playerRef.current) return;
    try {
      const p = playerRef.current;
      if (isPlaying && !activeQueueItem?.ttsOnly) {
        if (typeof p.playVideo === 'function') {
          p.playVideo();
        }
      } else {
        // 일시정지 상태 또는 자국어 TTS 스텝: 무조건 pauseVideo 호출!
        if (typeof p.pauseVideo === 'function') {
          p.pauseVideo();
        }
      }
    } catch (err) {
      console.error('Playback synchronization error:', err);
    }
  }, [isPlaying, isReady, activeQueueItem?.ttsOnly]);

  // Sync Playback Rate
  useEffect(() => {
    if (isReady && playerRef.current && typeof playerRef.current.setPlaybackRate === 'function') {
      playerRef.current.setPlaybackRate(playbackRate);
    }
  }, [playbackRate, isReady]);

  const seekingTargetRef = useRef<number | null>(null);
  const seekingStartTimeRef = useRef<number>(0);
  const seekMuteTimerRef = useRef<any>(null);

  // High Frequency Polling (100ms) with Strict Seek Isolation
  useEffect(() => {
    if (!isReady) return;

    const interval = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        try {
          const sec = playerRef.current.getCurrentTime();
          if (typeof sec === 'number' && !isNaN(sec)) {
            setCurrentTime(sec);

              // Filter out stale timestamps while YouTube seekTo is in flight
              if (seekingTargetRef.current !== null) {
                const target = seekingTargetRef.current;
                const elapsed = Date.now() - seekingStartTimeRef.current;

                if (Math.abs(sec - target) > 1.2 && elapsed < 800) {
                  return; // Suppress stale timestamp while seek is resolving
                } else {
                  try {
                    if (typeof playerRef.current.unMute === 'function') {
                      playerRef.current.unMute();
                    }
                  } catch (e) {}
                  seekingTargetRef.current = null;
                }
              }

              onTimeUpdate(sec);
            }
          } catch (e) {
            // ignore transient iframe access errors
          }
        }
      }, 100);

      return () => clearInterval(interval);
    }, [isReady, onTimeUpdate]);

  // Global Seek Function exposed to parent
  const seekTo = useCallback(
    (seconds: number) => {
      if (isReady && playerRef.current && typeof playerRef.current.seekTo === 'function') {
        const p = playerRef.current;
        seekingTargetRef.current = seconds;
        seekingStartTimeRef.current = Date.now();

        // Mute during seeks (> 0.5s) to avoid playing trailing audio from previous position while buffering
        const currentPos = typeof p.getCurrentTime === 'function' ? p.getCurrentTime() : seconds;
        const isSignificantJump = Math.abs(currentPos - seconds) > 0.5;

        if (isSignificantJump) {
          try {
            if (typeof p.mute === 'function') p.mute();
          } catch (e) {}
        }

        p.seekTo(seconds, true);
        if (!isPlaying || isTtsOnlyRef.current) {
          try {
            if (typeof p.pauseVideo === 'function') p.pauseVideo();
          } catch (e) {}
        } else if (typeof p.playVideo === 'function') {
          p.playVideo();
        }
        setCurrentTime(seconds);

        if (seekMuteTimerRef.current) clearTimeout(seekMuteTimerRef.current);
        seekMuteTimerRef.current = setTimeout(() => {
          try {
            if (playerRef.current && typeof playerRef.current.unMute === 'function') {
              playerRef.current.unMute();
            }
          } catch (e) {}
          seekingTargetRef.current = null;
        }, isSignificantJump ? 350 : 150);
      }
    },
    [isReady, isPlaying]
  );

  useEffect(() => {
    (window as any).__appSeekTo = seekTo;
    (window as any).__appPauseVideo = () => {
      if (playerRef.current && typeof playerRef.current.pauseVideo === 'function') {
        playerRef.current.pauseVideo();
      }
    };
    (window as any).__appPlayVideo = () => {
      if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
        playerRef.current.playVideo();
      }
    };
  }, [seekTo]);

  // Temporary Feedback Flash
  const showFeedback = (msg: string) => {
    setGestureFeedback(msg);
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => {
      setGestureFeedback(null);
    }, 1200);
  };

  // --- Gesture Control Handlers ---
  const handlePointerDown = (side: 'left' | 'right', e: React.PointerEvent) => {
    const startX = e.clientX;
    const startY = e.clientY;

    setDragInfo({ active: true, startX, startY, deltaX: 0, deltaY: 0 });

    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    holdTimerRef.current = setTimeout(() => {
      if (side === 'left') {
        onChangePlaybackRate(0.7);
        showFeedback('🐢 0.7x 배속 적용');
      } else {
        onChangePlaybackRate(1.5);
        showFeedback('⚡ 1.5x 배속 적용');
      }
    }, 450);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfo.active) return;
    const deltaX = e.clientX - dragInfo.startX;
    const deltaY = e.clientY - dragInfo.startY;

    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    }

    let calculatedSeekTime: number | undefined = undefined;
    let speedChangeMsg: string | undefined = undefined;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 15) {
      const secondsChange = Math.round((deltaX / 60) * 5 * 10) / 10;
      calculatedSeekTime = Math.max(0, currentTime + secondsChange);
    } else if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 20) {
      if (deltaY < -20) {
        speedChangeMsg = '▲ 속도 증가';
      } else if (deltaY > 20) {
        speedChangeMsg = '▼ 속도 감소';
      }
    }

    setDragInfo((prev) => ({
      ...prev,
      deltaX,
      deltaY,
      calculatedSeekTime,
      speedChangeMsg,
    }));
  };

  const handlePointerUp = (side: 'left' | 'right') => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    const { deltaX, deltaY, calculatedSeekTime, speedChangeMsg } = dragInfo;

    setDragInfo({ active: false, startX: 0, startY: 0, deltaX: 0, deltaY: 0 });

    if (calculatedSeekTime !== undefined && Math.abs(deltaX) > 20) {
      const diffSecs = Math.round((calculatedSeekTime - currentTime) * 10) / 10;
      onSeekTo(calculatedSeekTime);
      showFeedback(`${diffSecs >= 0 ? '▶' : '◀'} ${Math.abs(diffSecs)}초 이동 (${formatTime(calculatedSeekTime)})`);
      return;
    }

    if (speedChangeMsg) {
      if (deltaY < -20) {
        const rates = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
        const nextIdx = Math.min(rates.length - 1, rates.indexOf(playbackRate) + 1);
        const newRate = rates[nextIdx] || 1.25;
        onChangePlaybackRate(newRate);
        showFeedback(`⚡ 배속: ${newRate}x`);
      } else if (deltaY > 20) {
        const rates = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
        const prevIdx = Math.max(0, rates.indexOf(playbackRate) - 1);
        const newRate = rates[prevIdx] || 0.75;
        onChangePlaybackRate(newRate);
        showFeedback(`🐢 배속: ${newRate}x`);
      }
      return;
    }

    if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
      if (side === 'left') {
        tapCountRef.current.left += 1;
        if (tapCountRef.current.left === 1) {
          setTimeout(() => {
            if (tapCountRef.current.left === 1) {
              onSeekDelta(-3);
              showFeedback('◀ 3초 뒤로');
            } else if (tapCountRef.current.left >= 2) {
              onRestartSegment();
              showFeedback('⏮ 현재 구간 처음으로');
            }
            tapCountRef.current.left = 0;
          }, 250);
        }
      } else {
        tapCountRef.current.right += 1;
        if (tapCountRef.current.right === 1) {
          setTimeout(() => {
            if (tapCountRef.current.right === 1) {
              onSeekDelta(3);
              showFeedback('▶ 3초 앞으로');
            } else if (tapCountRef.current.right >= 2) {
              onSkipNextSegment();
              showFeedback('⏭ 다음 구성요소로 이동');
            }
            tapCountRef.current.right = 0;
          }, 250);
        }
      }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-3">
      {/* 1. TOP OVERLAY TOOLBAR (Floating over cinema stage) */}
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-lg flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-white">
        {/* Left: Unit Indicator & Active Segment Pill */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="bg-amber-500/20 text-amber-300 font-mono font-bold text-xs px-2.5 py-1 rounded-lg border border-amber-500/30">
            Unit {String(unit.wordId).padStart(3, '0')} / {totalUnits}
          </span>

          {activeQueueItem && (
            <span className="inline-flex items-center gap-1.5 bg-slate-800 text-amber-300 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-700 shadow-xs">
              <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
              <span>{activeQueueItem.label}</span>
              <span className="text-amber-400 font-mono text-[11px]">
                ({activeQueueItem.repeatIndex}/{activeQueueItem.repeatTotal}회)
              </span>
            </span>
          )}

          <button
            onClick={onToggleComplete}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1 ${
              isCompleted
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? '완료됨' : '완료'}</span>
          </button>

          <button
            onClick={onToggleReview}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors flex items-center gap-1 ${
              isReviewNeeded
                ? 'bg-rose-500 text-white border-rose-400'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isReviewNeeded ? '복습필요' : '복습'}</span>
          </button>
        </div>

        {/* Right: Overlay Trigger Modals & Fullscreen Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onOpenUnitList}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors shadow-sm"
          >
            <ListFilter className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden xs:inline">📋 유닛 목록</span>
          </button>

          {allowPronunciation && (
          <button
            onClick={() => {
              setIsPracticeModalOpen(true);
              if (isPlaying) onPlayPauseToggle();
            }}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold rounded-xl border border-slate-700 transition-colors shadow-sm"
            title="발음 연습 및 실시간 채점"
          >
            <Mic className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden xs:inline">🎙️ 발음</span>
          </button>
          )}

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">⚙️ 반복 설정</span>
          </button>

          <button
            onClick={onOpenEditor}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors"
            title="콘텐츠 편집기"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => toggleFullscreen(e)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 rounded-xl border border-slate-700 transition-colors"
            title={isFullscreen ? '전체화면 종료' : '전체화면'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. MAIN CINEMA STAGE & VIDEO PLAYER (Full prominence, floating controls & fullscreen support) */}
      <div
        ref={containerRef}
        onPointerMove={handleContainerActivity}
        onClick={handleContainerActivity}
        className={`relative w-full bg-black overflow-hidden shadow-2xl border border-slate-800 group select-none transition-all duration-300 ${
          isFullscreen
            ? 'fixed inset-0 z-[9999] w-screen h-screen rounded-none border-none'
            : 'aspect-video rounded-3xl'
        }`}
      >
        <div id="youtube-player-element" className="w-full h-full pointer-events-auto" />
        {!effectiveVideoId && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-6 text-center">
            <div className="max-w-md">
              <p className="text-sm font-bold text-slate-100">이 과정의 영상은 아직 YouTube에 연결되지 않았습니다.</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                문장과 반복 구간은 이 학습자 국가의 영어 과정에 맞춰 두었습니다. 합본 영상의 주소를 넣으면 이 자리에서 재생됩니다.
              </p>
            </div>
          </div>
        )}

        {/* Screen Tap Overlay to Toggle Play/Pause (leaves bottom area free for YouTube controls) */}
        <div
          onClick={handlePlayPauseWithFeedback}
          className="absolute inset-x-0 top-0 bottom-12 z-10 cursor-pointer"
          title="화면 터치하여 재생 / 일시정지"
        />

        {/* Top Overlay Controls Bar (Visible in Video Player / Fullscreen) */}
        <div
          className={`absolute top-0 left-0 right-0 p-2 sm:p-3 bg-gradient-to-b from-black/85 via-black/40 to-transparent flex items-center justify-between gap-2 z-20 transition-opacity duration-300 ${
            showOverlayControls || !isPlaying || isFullscreen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span className="bg-amber-500/30 text-amber-300 font-mono font-bold text-xs px-2 py-0.5 rounded border border-amber-500/40">
              Unit {String(unit.wordId).padStart(3, '0')}
            </span>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleComplete();
              }}
              className={`px-2 py-1 rounded-lg text-xs font-bold border backdrop-blur-md transition-colors flex items-center gap-1 ${
                isCompleted
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-black/60 text-slate-200 border-slate-600 hover:bg-black/80'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? '완료됨' : '완료'}</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleReview();
              }}
              className={`px-2 py-1 rounded-lg text-xs font-bold border backdrop-blur-md transition-colors flex items-center gap-1 ${
                isReviewNeeded
                  ? 'bg-rose-500 text-white border-rose-400'
                  : 'bg-black/60 text-slate-200 border-slate-600 hover:bg-black/80'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{isReviewNeeded ? '복습필요' : '복습'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {allowPronunciation && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsPracticeModalOpen(true);
              }}
              className="px-2 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-lg text-xs flex items-center gap-1 border border-amber-500/40 transition-colors shadow-sm"
              title="원어민 발음 연습 및 채점"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>발음연습</span>
            </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenSettings();
              }}
              className="p-1.5 bg-black/60 hover:bg-black/80 text-amber-400 rounded-lg border border-slate-700 transition-colors"
              title="반복 설정"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={(e) => {
                toggleFullscreen(e);
              }}
              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 shadow-md transition-colors"
              title={isFullscreen ? '전체화면 종료' : '전체화면'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">축소</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">전체화면</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Floating Side Transport Controls (Previous Unit on Left, Next Unit on Right) */}
        <div
          className={`absolute inset-x-0 top-[32%] -translate-y-1/2 flex items-center justify-between px-2 sm:px-6 z-20 transition-opacity duration-300 pointer-events-none ${
            showOverlayControls || !isPlaying || isFullscreen ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {/* Previous Unit Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPrevUnit();
            }}
            className="p-2.5 sm:p-3.5 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-slate-700/80 text-amber-400 hover:text-amber-300 shadow-2xl backdrop-blur-md active:scale-90 transition-transform pointer-events-auto flex items-center justify-center"
            title="이전 유닛"
          >
            <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Next Unit Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNextUnit();
            }}
            className="p-2.5 sm:p-3.5 rounded-full bg-slate-950/80 hover:bg-slate-900 border border-slate-700/80 text-amber-400 hover:text-amber-300 shadow-2xl backdrop-blur-md active:scale-90 transition-transform pointer-events-auto flex items-center justify-center"
            title="다음 유닛"
          >
            <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Floating Play / Pause Status Feedback Icon Overlay */}
        {playStatusFeedback && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="bg-slate-950/85 border border-amber-500/40 text-amber-300 px-6 py-4 rounded-3xl shadow-2xl backdrop-blur-md flex flex-col items-center gap-2 animate-in fade-in zoom-in-75 duration-200">
              {playStatusFeedback === 'play' ? (
                <>
                  <Play className="w-10 h-10 sm:w-12 sm:h-12 fill-current text-emerald-400 animate-pulse" />
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-300">재생</span>
                </>
              ) : (
                <>
                  <Pause className="w-10 h-10 sm:w-12 sm:h-12 fill-current text-amber-400" />
                  <span className="text-xs sm:text-sm font-extrabold text-amber-300">일시정지</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Gesture Feedback Overlay Flash */}
        {gestureFeedback && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <div className="bg-slate-950/90 border border-amber-500/50 text-amber-300 font-bold px-5 py-2.5 rounded-full shadow-2xl text-sm flex items-center gap-2 animate-bounce">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {gestureFeedback}
            </div>
          </div>
        )}

        {/* Live Dragging Seek Preview Overlay */}
        {dragInfo.active && dragInfo.calculatedSeekTime !== undefined && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center pointer-events-none z-30">
            <div className="bg-slate-900 border border-slate-700 px-6 py-3 rounded-2xl text-center shadow-2xl">
              <div className="text-amber-400 font-bold text-lg flex items-center justify-center gap-2 mb-1">
                <MoveHorizontal className="w-5 h-5 animate-pulse" />
                {dragInfo.deltaX > 0 ? '+' : ''}
                {((dragInfo.deltaX / 60) * 5).toFixed(1)}초 이동
              </div>
              <div className="text-xs text-slate-300 font-mono">
                목표 시각:{' '}
                <span className="text-white font-bold">
                  {formatTime(dragInfo.calculatedSeekTime)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Pronunciation Practice Overlay */}
        {(activeQueueItem?.segmentKey === 'pronunciationPractice' || isPracticeModalOpen) && (
          <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md p-3 sm:p-5 flex flex-col justify-between overflow-y-auto animate-in fade-in duration-200">
            <PronunciationPractice
              unit={unit}
              lang={targetLang || 'en'}
              repeatIndex={activeQueueItem?.repeatIndex || 1}
              repeatTotal={activeQueueItem?.repeatTotal || 1}
              onProceedToNextStep={() => {
                if (isPracticeModalOpen && activeQueueItem?.segmentKey !== 'pronunciationPractice') {
                  setIsPracticeModalOpen(false);
                } else if (onProceedFromPractice) {
                  onProceedFromPractice();
                } else {
                  onSkipNextSegment();
                }
              }}
              onClose={() => {
                if (isPracticeModalOpen) {
                  setIsPracticeModalOpen(false);
                } else if (onProceedFromPractice) {
                  onProceedFromPractice();
                } else {
                  onSkipNextSegment();
                }
              }}
              isInlineOverlay={false}
            />
          </div>
        )}

        {/* Render overlay modals inside containerRef so they appear in Fullscreen */}
        {children}
      </div>

      {/* 2.4 TRAVEL COURSE QUICK MODE SWITCHER (1. 한 문장씩 반복, 2. 기본 대화 전체 재생, 3. 대화 설명 강의) */}
      {(unit.segments?.dialogue || unit.segments?.sentence) && unit.segments?.teach && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-1.5 flex items-center gap-1.5 shadow-md">
          <button
            onClick={() => onSwitchMode?.('sentence')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all ${
              activeQueueItem?.segmentKey === 'sentence'
                ? 'bg-emerald-500 text-slate-950 shadow-md ring-2 ring-emerald-400 font-extrabold'
                : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
            <span className="truncate">{segmentGuide?.sentence || '한 문장씩 반복'}</span>
          </button>
          <button
            onClick={() => onSwitchMode?.('dialogue')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all ${
              activeQueueItem?.segmentKey === 'dialogue' || (!activeQueueItem && !unit.segments?.sentence)
                ? 'bg-sky-500 text-slate-950 shadow-md ring-2 ring-sky-400 font-extrabold'
                : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{segmentGuide?.dialogue || '전체 대화 재생'}</span>
          </button>
          <button
            onClick={() => onSwitchMode?.('teach')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-bold transition-all ${
              activeQueueItem?.segmentKey === 'teach'
                ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400 font-extrabold'
                : 'text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800'
            }`}
          >
            <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
            <span className="truncate">{segmentGuide?.teach || '대화 해설 강의'}</span>
          </button>
        </div>
      )}

      {/* 2.5 ACTIVE CAPTION / SUBTITLE BAR (Generous & Clean Multi-Language Display) */}
      {activeQueueItem && (() => {
        const segKey = activeQueueItem.segmentKey;
        const activeExIdx = segKey.startsWith('example3') ? 2 : segKey.startsWith('example2') ? 1 : 0;
        const activeEx = unit.examples?.[activeExIdx];
        const targetEx =
          activeEx?.en ||
          unit.segments.exampleEn?.text ||
          unit.segments.exampleTarget?.text ||
          unit.segments.exampleTargetMan?.text ||
          '';
        const learnerEx =
          activeEx?.learner ||
          unit.segments.exampleL1?.text ||
          unit.segments.exampleKo?.text ||
          '';
        const learnerMeaning = unit.learner || unit.korean;
        const ipaText = unit.ipa ? `/${unit.ipa}/` : unit.pronunciation ? `[${unit.pronunciation}]` : '';

        let mainCaption = unit.target;
        let subCaption = ipaText ? `${ipaText} · ${learnerMeaning}` : learnerMeaning;

        if (segKey === 'sentence') {
          mainCaption = activeQueueItem.targetWord || activeQueueItem.text || unit.target;
          subCaption = activeQueueItem.pronunciation
            ? `[${activeQueueItem.pronunciation}] · ${activeQueueItem.koreanMeaning || learnerMeaning}`
            : activeQueueItem.koreanMeaning || learnerMeaning;
        } else if (segKey === 'dialogue') {
          mainCaption = `${unit.episodeId || ''} ${unit.episodeTitle || learnerMeaning}`.trim();
          subCaption = '🗣️ 에피소드 기본 대화 (원어민 자연속도)';
        } else if (segKey === 'teach') {
          mainCaption = `${unit.episodeId || ''} ${unit.episodeTitle || learnerMeaning}`.trim();
          subCaption = '🎓 기본 대화 문장별 해설 강의';
        } else if (segKey === 'wordL1' || segKey === 'wordKo') {
          mainCaption = activeQueueItem.text || learnerMeaning;
          subCaption = unit.target ? `${unit.target}${ipaText ? ` ${ipaText}` : ''}` : '';
        } else if (segKey === 'wordEn' || segKey === 'wordTarget') {
          mainCaption = activeQueueItem.text || unit.target;
          subCaption = ipaText ? `${ipaText} · ${learnerMeaning}` : learnerMeaning;
        } else if (segKey === 'exampleL1' || segKey === 'example2L1' || segKey === 'example3L1' || segKey === 'exampleKo') {
          mainCaption = activeQueueItem.text || learnerEx || learnerMeaning;
          subCaption = activeQueueItem.subText || targetEx || '';
        } else if (segKey === 'pronunciationPractice') {
          mainCaption = targetEx || activeQueueItem.text || unit.target;
          subCaption = `🎙️ 발음 연습 및 실시간 평가 (${learnerEx || activeQueueItem.subText || learnerMeaning})`;
        } else if (segKey.startsWith('example')) {
          mainCaption = activeQueueItem.text || targetEx || unit.target;
          subCaption = activeQueueItem.subText || learnerEx || learnerMeaning;
        }

        return (
          <div className="space-y-2">
            <div
              className={`border rounded-2xl px-4 py-3 flex flex-col gap-2 shadow-md transition-colors ${
                activeQueueItem.ttsOnly
                  ? 'bg-sky-950/40 border-sky-500/40'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <span className="bg-amber-500/15 px-2.5 py-0.5 rounded-md border border-amber-500/25 font-mono">
                    {unit.episodeId
                      ? activeQueueItem.lineIndex
                        ? `${unit.episodeId} - L0${activeQueueItem.lineIndex}`
                        : `${unit.episodeId}`
                      : unit.wordId
                      ? `#${String(unit.wordId).padStart(3, '0')}`
                      : ''}
                  </span>
                  {activeQueueItem.ttsOnly && (
                    <span className="bg-sky-500/20 text-sky-300 border border-sky-500/35 px-2 py-0.5 rounded-md text-[11px] font-bold">
                      {realtimeTtsEnabled ? '🔊 자국어 실시간 TTS' : '💬 자국어 자막'}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {(isUniversalWordCourse || activeQueueItem.ttsOnly) && onToggleRealtimeTts && (
                    <button
                      type="button"
                      onClick={onToggleRealtimeTts}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                        realtimeTtsEnabled
                          ? 'bg-sky-500/20 text-sky-200 border-sky-400/40 hover:bg-sky-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
                      }`}
                      title="자국어 뜻/번역 실시간 브라우저 음성 읽기 켜기/끄기"
                    >
                      {realtimeTtsEnabled ? '🔊 자국어 TTS ON' : '🔇 자국어 TTS OFF'}
                    </button>
                  )}
                  <div className="inline-flex items-center gap-1.5 text-xs text-amber-400/90 bg-slate-950 px-2.5 py-1 rounded-full border border-amber-500/20 shrink-0">
                    <Volume2 className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
                    <span>{activeQueueItem.label} ({activeQueueItem.repeatIndex}/{activeQueueItem.repeatTotal}회)</span>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-1 py-0.5">
                <div className="text-lg sm:text-xl font-extrabold text-amber-300 leading-snug break-words">
                  {mainCaption}
                </div>
                {subCaption && (
                  <div className="text-sm sm:text-base text-slate-200 font-medium leading-relaxed break-words">
                    {subCaption}
                  </div>
                )}
              </div>
            </div>

            {/* Universal Word300 3-Example Multilingual Study Card */}
            {unit.examples && unit.examples.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-md space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-sm sm:text-base font-extrabold text-white">
                      {unit.headword || unit.target}
                    </span>
                    {ipaText && (
                      <span className="text-xs font-mono text-sky-300">{ipaText}</span>
                    )}
                    <span className="text-xs sm:text-sm font-bold text-amber-300">
                      {learnerMeaning}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    영상 속 3개 예문 · 자국어 번역 & 어휘 힌트
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {unit.examples.map((ex, idx) => {
                    const isCurrentEx =
                      (segKey.startsWith('example') && activeExIdx === idx);
                    return (
                      <div
                        key={ex.id || idx}
                        className={`rounded-xl p-2.5 border transition-all space-y-1 ${
                          isCurrentEx
                            ? 'bg-amber-500/12 border-amber-400/50 ring-1 ring-amber-400/30'
                            : 'bg-slate-950/60 border-slate-800/90'
                        }`}
                      >
                        <div className="flex items-start gap-1.5">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 shrink-0 mt-0.5">
                            Ex{idx + 1}
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-slate-100 leading-snug break-words">
                            {ex.en}
                          </p>
                        </div>
                        <p className="text-xs text-sky-200/95 leading-snug pl-7 break-words">
                          {ex.learner}
                        </p>
                        {ex.vocabularyHintLines && ex.vocabularyHintLines.length > 0 && (
                          <div className="flex flex-wrap gap-1 pl-7 pt-0.5">
                            {ex.vocabularyHintLines.map((hint, hIdx) => (
                              <span
                                key={hIdx}
                                className="text-[10px] text-slate-300 bg-slate-800/80 border border-slate-700/70 px-1.5 py-0.5 rounded"
                              >
                                {hint}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* 3. PLAYBACK CONTROLS & GESTURE PAD (Under video) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2.5 sm:p-4 shadow-xl space-y-2.5">
        {/* Main Transport Buttons - Compressed strictly into 1 Row on Mobile */}
        <div className="flex flex-nowrap items-center justify-between sm:justify-center gap-1 sm:gap-3 w-full">
          {/* Prev Unit */}
          <button
            onClick={onPrevUnit}
            className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm shrink-0"
            title="이전 유닛"
          >
            <SkipBack className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="hidden sm:inline">이전 유닛</span>
          </button>

          {/* -3s Seek */}
          <button
            onClick={() => onSeekDelta(-3)}
            className="px-2.5 sm:px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center justify-center gap-1 shrink-0"
            title="-3초 뒤로"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>-3s</span>
          </button>

          {/* Play/Pause Button */}
          <button
            onClick={handlePlayPauseWithFeedback}
            className={`flex items-center justify-center gap-1.5 px-3.5 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-extrabold shadow-lg transition-all transform active:scale-95 shrink-0 ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                <span className="hidden xs:inline">일시정지</span>
                <span className="xs:hidden">정지</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current shrink-0" />
                <span className="hidden xs:inline">재생하기</span>
                <span className="xs:hidden">재생</span>
              </>
            )}
          </button>

          {/* +3s Seek */}
          <button
            onClick={() => onSeekDelta(3)}
            className="px-2.5 sm:px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 transition-colors flex items-center justify-center gap-1 shrink-0"
            title="+3초 앞으로"
          >
            <FastForward className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>+3s</span>
          </button>

          {/* Next Unit */}
          <button
            onClick={onNextUnit}
            className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 transition-colors shadow-sm shrink-0"
            title="다음 유닛"
          >
            <span className="hidden sm:inline">다음 유닛</span>
            <SkipForward className="w-4 h-4 text-amber-400 shrink-0" />
          </button>
        </div>

        {/* Left & Right Touch Gesture Pads */}
        <div className="grid grid-cols-2 gap-2 h-16 select-none pt-1">
          {/* Left Zone */}
          <div
            onPointerDown={(e) => handlePointerDown('left', e)}
            onPointerMove={handlePointerMove}
            onPointerUp={() => handlePointerUp('left')}
            className="group relative bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-2 flex flex-col justify-between cursor-pointer active:bg-slate-700/80 transition-colors touch-none"
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 group-hover:text-amber-400 transition-colors">
              <span>◀ 왼쪽 터치 패드</span>
              <RotateCcw className="w-3 h-3" />
            </div>
            <div className="text-[10px] text-slate-400 leading-tight">
              1번: <span className="text-slate-200">-3초</span> | 2번:{' '}
              <span className="text-slate-200">구간 처음</span> | 홀드:{' '}
              <span className="text-amber-300">0.7배속</span>
            </div>
          </div>

          {/* Right Zone */}
          <div
            onPointerDown={(e) => handlePointerDown('right', e)}
            onPointerMove={handlePointerMove}
            onPointerUp={() => handlePointerUp('right')}
            className="group relative bg-slate-850 hover:bg-slate-800 border border-slate-750 rounded-xl p-2 flex flex-col justify-between cursor-pointer active:bg-slate-700/80 transition-colors touch-none"
          >
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 group-hover:text-amber-400 transition-colors">
              <span>오른쪽 터치 패드 ▶</span>
              <FastForward className="w-3 h-3" />
            </div>
            <div className="text-[10px] text-slate-400 leading-tight text-right">
              1번: <span className="text-slate-200">+3초</span> | 2번:{' '}
              <span className="text-slate-200">다음 구성요소</span> | 홀드:{' '}
              <span className="text-amber-300">1.5배속</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. TRAVEL EPISODE COMPACT SENTENCE SELECTOR (Sleek 1-line switcher without duplicate translation text) */}
      {unit.lines && unit.lines.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 shadow-md flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-bold text-amber-400">
              {unit.episodeId} {unit.episodeTitle || unit.korean}
            </span>
            <span className="text-[11px] text-slate-400 hidden xs:inline">
              · 문장 바로듣기:
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {unit.lines.map((line, idx) => {
              const lineNum = line.lineNum || idx + 1;
              const isCurrentLine = activeQueueItem?.segmentKey === 'sentence'
                ? activeQueueItem?.lineIndex === lineNum
                : (unit.lineIndex ? unit.lineIndex === lineNum : false);

              return (
                <button
                  key={idx}
                  onClick={() => onSelectSentence?.(lineNum)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold transition-all flex items-center gap-1 ${
                    isCurrentLine
                      ? 'bg-amber-500 text-slate-950 shadow-md ring-2 ring-amber-400 scale-105'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:border-amber-400/50'
                  }`}
                  title={`${line.ko} (${line.target})`}
                >
                  <span>L0{lineNum}</span>
                  {isCurrentLine && <span className="text-[9px] bg-slate-950/80 text-amber-300 px-1 py-0.2 rounded font-bold">반복</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
