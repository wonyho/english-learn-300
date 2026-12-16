import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { VideoPlayer } from './components/VideoPlayer';
import { ProgressView } from './components/ProgressView';
import { ContentEditor } from './components/ContentEditor';
import { SettingsModal } from './components/SettingsModal';
import { UnitListModal } from './components/UnitListModal';
import { AuthModal } from './components/AuthModal';

import {
  getCurrentUser,
  loadUserProgress,
  saveUserProgress,
  getLastStudiedCourse,
  getLastStudiedUnitIndex,
  saveLastStudiedState,
  syncUserFromCloud,
} from './lib/auth';

import {
  COURSES_MAP,
  DEFAULT_COURSE_ID,
  getDefaultSegmentSettings,
  loadSegmentSettings,
  saveSegmentSettings,
  loadRealtimeTtsEnabled,
  saveRealtimeTtsEnabled,
} from './data/courses';
import { speakLearnerText, stopLearnerSpeech } from './lib/learnerScript';

import {
  Course,
  Unit,
  SegmentSettingsMap,
  PlaybackMode,
  ProgressMap,
  QueueItem,
  UnitProgress,
  UserProfile,
} from './types';

// Helper to generate play queue for a given unit and settings
export function getQueueForUnit(
  unit: Unit,
  course: Course,
  segmentSettings: SegmentSettingsMap
): QueueItem[] {
  if (!unit) return [];
  const queue: QueueItem[] = [];

  const calcSegmentTimestamps = (seg: any) => {
    // If absolute video timestamps are explicitly specified in the segment, use them directly!
    if (typeof seg.allVideoStart === 'number' && typeof seg.allVideoEnd === 'number') {
      return {
        absStart: Math.round(seg.allVideoStart * 1000) / 1000,
        absEnd: Math.round(seg.allVideoEnd * 1000) / 1000,
      };
    }

    let startOffset = typeof seg.start === 'number' ? seg.start : 0;
    let endOffset = typeof seg.end === 'number' ? seg.end : (seg.duration ? startOffset + seg.duration : startOffset + 3.0);

    // 실제 발화 구간(speech) 데이터가 있는 경우:
    // 1. 발화 시작은 첫 음절이 잘리지 않도록 안전 여유(0.12s)를 부여
    // 2. 발화 종료는 자연스러운 여운(0.35s)만 남기고 마감하여 다음 구간(남성 예문 등)의 첫 음절 침범을 원천 차단
    if (seg.speech && typeof seg.speech.end === 'number' && seg.speech.end > startOffset) {
      const speechStart = typeof seg.speech.start === 'number' ? seg.speech.start : startOffset;
      startOffset = Math.max(startOffset, speechStart - 0.12);

      const safeSpeechEnd = seg.speech.end + 0.35;
      const maxAllowedEnd = Math.max(startOffset + 0.5, endOffset - 0.35);
      endOffset = Math.min(safeSpeechEnd, maxAllowedEnd);
    }

    const absStart = Math.round((unit.allVideoStart + startOffset) * 1000) / 1000;
    const absEnd = Math.round((unit.allVideoStart + endOffset) * 1000) / 1000;
    return { absStart, absEnd };
  };

  const keysToProcess = [...course.segmentKeys];
  if (course.allowPronunciationPractice !== false && !keysToProcess.includes('pronunciationPractice')) {
    const manIdx = keysToProcess.indexOf('exampleEnMan') !== -1
      ? keysToProcess.indexOf('exampleEnMan')
      : keysToProcess.indexOf('exampleTargetMan');
    if (manIdx !== -1) {
      keysToProcess.splice(manIdx + 1, 0, 'pronunciationPractice');
    } else {
      keysToProcess.push('pronunciationPractice');
    }
  }

  keysToProcess.forEach((key) => {
    const st = segmentSettings[key];
    const seg = unit.segments[key];

    if (st && st.enabled) {
      const repeats = Math.max(1, st.repeatCount || 1);

      // Interactive Pronunciation Practice Mode
      if (key === 'pronunciationPractice') {
        const targetSentence =
          unit.segments?.exampleEn?.text ||
          unit.segments?.exampleEnMan?.text ||
          unit.segments?.exampleTarget?.text ||
          unit.segments?.exampleTargetMan?.text ||
          unit.segments?.wordEn?.text ||
          unit.segments?.wordTarget?.text ||
          unit.target;

        const koSentence =
          unit.segments?.exampleL1?.text ||
          unit.segments?.exampleKo?.text ||
          unit.segments?.wordL1?.text ||
          unit.segments?.wordKo?.text ||
          unit.korean;

        const targetExSeg =
          unit.segments?.exampleEnMan ||
          unit.segments?.exampleEn ||
          unit.segments?.exampleTargetMan ||
          unit.segments?.exampleTarget ||
          unit.segments?.wordEn ||
          unit.segments?.wordTarget;
        const { absStart, absEnd } = targetExSeg
          ? calcSegmentTimestamps(targetExSeg)
          : { absStart: unit.allVideoStart, absEnd: unit.allVideoEnd };

        for (let r = 1; r <= repeats; r++) {
          queue.push({
            segmentKey: 'pronunciationPractice',
            label: '🎙️ 발음 연습',
            text: targetSentence,
            subText: koSentence,
            pron: unit.pronunciation,
            pronunciation: unit.pronunciation,
            absStart,
            absEnd,
            repeatIndex: r,
            repeatTotal: repeats,
            unitId: unit.unitId,
            targetWord: unit.target,
            koreanMeaning: unit.korean,
          });
        }
      } else if (key === 'sentence' && unit.lines && unit.lines.length > 0) {
        unit.lines.forEach((line, lIdx) => {
          const lineNum = line.lineNum || lIdx + 1;
          for (let r = 1; r <= repeats; r++) {
            queue.push({
              segmentKey: 'sentence',
              lineIndex: lineNum,
              label: `문장 L0${lineNum} (${line.speaker === 'traveler' ? '여행자' : '상대방'})`,
              text: line.target,
              subText: line.ko,
              pron: line.pron,
              pronunciation: line.pron,
              absStart: line.start,
              absEnd: line.end,
              repeatIndex: r,
              repeatTotal: repeats,
              unitId: unit.unitId,
              targetWord: line.target,
              koreanMeaning: line.ko,
            });
          }
        });
      } else if (seg) {
        const { absStart, absEnd } = calcSegmentTimestamps(seg);
        for (let r = 1; r <= repeats; r++) {
          queue.push({
            segmentKey: key,
            label: seg.label || course.segmentGuide[key] || key,
            text: seg.text,
            subText: seg.subText,
            ttsOnly: Boolean(seg.ttsOnly),
            ttsLang: seg.ttsLang || course.ttsLang || course.lang,
            absStart,
            absEnd,
            repeatIndex: r,
            repeatTotal: repeats,
            unitId: unit.unitId,
            targetWord: unit.target,
            koreanMeaning: unit.korean,
            pronunciation: unit.pronunciation,
          });
        }
      }
    }
  });

  // Fallback: If nothing is selected / all checkboxes unchecked, default to playing full unit (or dialogue)
  if (queue.length === 0) {
    if (course.category === 'vocab' && typeof unit.allVideoStart === 'number' && typeof unit.allVideoEnd === 'number') {
      queue.push({
        segmentKey: 'all',
        label: '전체 유닛 재생 (단어·예문 전체)',
        text: unit.target,
        subText: unit.korean,
        absStart: Math.round(unit.allVideoStart * 1000) / 1000,
        absEnd: Math.round(unit.allVideoEnd * 1000) / 1000,
        repeatIndex: 1,
        repeatTotal: 1,
        unitId: unit.unitId,
        targetWord: unit.target,
        koreanMeaning: unit.korean,
        pronunciation: unit.pronunciation,
      });
    } else {
      // Prefer 'dialogue' for travel courses if available
      const targetKey = course.segmentKeys.includes('dialogue') ? 'dialogue' : course.segmentKeys[0];
      const seg = unit.segments[targetKey] || Object.values(unit.segments)[0];
      if (seg) {
        const { absStart, absEnd } = calcSegmentTimestamps(seg);
        queue.push({
          segmentKey: targetKey,
          label: seg.label || course.segmentGuide[targetKey] || targetKey,
          text: seg.text,
          absStart,
          absEnd,
          repeatIndex: 1,
          repeatTotal: 1,
          unitId: unit.unitId,
          targetWord: unit.target,
          koreanMeaning: unit.korean,
          pronunciation: unit.pronunciation,
        });
      }
    }
  }

  return queue;
}

export default function App() {
  // User Auth State
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getCurrentUser());
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);

  // 1. App Navigation State (Restores last studied course)
  const [currentCourseId, setCurrentCourseId] = useState<string>(() => {
    const user = getCurrentUser();
    return getLastStudiedCourse(user?.id);
  });
  const [activeTab, setActiveTab] = useState<'player' | 'progress' | 'editor'>('player');

  // Overlay Modals State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isUnitListOpen, setIsUnitListOpen] = useState<boolean>(false);

  // Custom units if user created/imported in Editor
  const [customCourse, setCustomCourse] = useState<Course | null>(null);

  // Current active course
  const course: Course = useMemo(() => {
    if (customCourse && customCourse.courseId === currentCourseId) {
      return customCourse;
    }
    return COURSES_MAP[currentCourseId] || COURSES_MAP[DEFAULT_COURSE_ID];
  }, [currentCourseId, customCourse]);

  // Unit State - Restores previously studied unit index
  const [currentUnitIndex, setCurrentUnitIndex] = useState<number>(() => {
    const user = getCurrentUser();
    const initCourseId = getLastStudiedCourse(user?.id);
    const targetCourse = COURSES_MAP[initCourseId] || COURSES_MAP[DEFAULT_COURSE_ID];
    const savedIdx = getLastStudiedUnitIndex(user?.id, targetCourse.courseId);
    return savedIdx < targetCourse.units.length ? savedIdx : 0;
  });
  const currentUnit: Unit = useMemo(() => {
    return course.units[currentUnitIndex] || course.units[0];
  }, [course, currentUnitIndex]);

  // Repetition Settings State (Persisted across languages & sessions)
  const [segmentSettings, setSegmentSettingsState] = useState<SegmentSettingsMap>(() =>
    loadSegmentSettings(course)
  );

  // Realtime Learner-Language Browser TTS Toggle (for Universal English Word300 courses)
  const [realtimeTtsEnabled, setRealtimeTtsEnabled] = useState<boolean>(() =>
    loadRealtimeTtsEnabled(course)
  );

  const handleToggleRealtimeTts = useCallback(() => {
    setRealtimeTtsEnabled((prev) => {
      const next = !prev;
      saveRealtimeTtsEnabled(course.courseId, next);
      if (!next) stopLearnerSpeech();
      return next;
    });
  }, [course.courseId]);

  const setSegmentSettings = useCallback((newSettings: SegmentSettingsMap | ((prev: SegmentSettingsMap) => SegmentSettingsMap)) => {
    setSegmentSettingsState((prev) => {
      const updated = typeof newSettings === 'function' ? newSettings(prev) : newSettings;
      saveSegmentSettings(updated, course.courseId);
      return updated;
    });
  }, [course.courseId]);

  // Playback Mode State (Default: 'auto1' - 1회 완료 후 자동 이동)
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>('auto1');
  const [autoNCount, setAutoNCount] = useState<number>(3);
  const [unitCycleCount, setUnitCycleCount] = useState<number>(0);

  // Advanced Filters
  const [excludeCompleted, setExcludeCompleted] = useState<boolean>(false);
  const [reviewOnlyMode, setReviewOnlyMode] = useState<boolean>(false);
  const [randomMode, setRandomMode] = useState<boolean>(false);

  // Player State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [queueIndex, setQueueIndex] = useState<number>(0);

  // Progress State per User
  const [progressMap, setProgressMap] = useState<ProgressMap>(() =>
    loadUserProgress(currentUser?.id, course.courseId)
  );

  // Seeking Guard Refs to prevent double-triggering or stutter during seeks
  const isSeekingRef = useRef<boolean>(false);
  const seekTargetRef = useRef<number>(0);
  const lastSeekTimestampRef = useRef<number>(0);

  // Update progress state and restore last studied position when course or user changes
  useEffect(() => {
    stopLearnerSpeech();
    setProgressMap(loadUserProgress(currentUser?.id, course.courseId));
    setSegmentSettingsState(loadSegmentSettings(course));
    setRealtimeTtsEnabled(loadRealtimeTtsEnabled(course));

    // Restore last studied unit index for this course (or 0 if first time)
    const savedIdx = getLastStudiedUnitIndex(currentUser?.id, course.courseId);
    const validIdx = savedIdx < course.units.length ? savedIdx : 0;
    setCurrentUnitIndex(validIdx);

    setQueueIndex(0);
    setUnitCycleCount(0);
    setIsPlaying(false);
  }, [currentCourseId, course.courseId, currentUser?.id]);

  // Persist current learning position whenever course or unit changes
  useEffect(() => {
    saveLastStudiedState(currentUser?.id, course.courseId, currentUnitIndex);
  }, [currentUser?.id, course.courseId, currentUnitIndex]);

  // Sync latest user state and progress from Firestore Cloud DB
  useEffect(() => {
    if (currentUser?.id && currentUser.id !== 'guest') {
      syncUserFromCloud(currentUser.id, ({ lastCourseId, lastUnitIndex, progressMap: cloudProgress }) => {
        if (cloudProgress) {
          setProgressMap((prev) => ({ ...prev, ...cloudProgress }));
        }
        if (lastCourseId && lastCourseId !== currentCourseId && COURSES_MAP[lastCourseId]) {
          setCurrentCourseId(lastCourseId);
        } else if (lastUnitIndex !== undefined && lastUnitIndex !== currentUnitIndex) {
          if (lastUnitIndex < course.units.length) {
            setCurrentUnitIndex(lastUnitIndex);
          }
        }
      });
    }
  }, [currentUser?.id]);

  // Save Progress to localStorage
  const updateUnitProgress = useCallback(
    (unitId: string, updater: (prev?: any) => any) => {
      setProgressMap((prev) => {
        const current = prev[unitId] || {
          unitId,
          status: 'unlearned',
          playCount: 0,
          studySeconds: 0,
        };
        const updated = updater(current);
        const newMap = { ...prev, [unitId]: updated };
        saveUserProgress(currentUser?.id, course.courseId, newMap);
        return newMap;
      });
    },
    [course.courseId, currentUser?.id]
  );

  // Generate Play Queue for current unit
  const queueItems: QueueItem[] = useMemo(() => {
    return getQueueForUnit(currentUnit, course, segmentSettings);
  }, [currentUnit, course, segmentSettings]);

  const activeQueueItem = queueItems[queueIndex] || queueItems[0];

  // Helper to seek via VideoPlayer with seek lock protection & force override
  const triggerSeekTo = useCallback((seconds: number, force = false) => {
    const now = Date.now();
    // Prevent duplicate calls to nearby timestamp unless force is requested
    if (!force && now - lastSeekTimestampRef.current < 600 && Math.abs(seekTargetRef.current - seconds) < 0.3) {
      return;
    }
    lastSeekTimestampRef.current = now;
    seekTargetRef.current = seconds;
    isSeekingRef.current = true;

    const globalSeek = (window as any).__appSeekTo;
    if (globalSeek) {
      globalSeek(seconds);
    }

    // Fallback timeout (2.5s) to release seeking lock
    setTimeout(() => {
      isSeekingRef.current = false;
    }, 2500);
  }, []);

  // Ensure queueIndex is within bounds when queueItems change
  useEffect(() => {
    if (queueIndex >= queueItems.length && queueItems.length > 0) {
      setQueueIndex(0);
    }
  }, [queueItems.length, queueIndex]);

  // Sync YouTube player seek on Unit or Course change (or when queueItems are reconfigured)
  const prevUnitIdRef = useRef<string>(currentUnit.unitId);
  const prevCourseIdRef = useRef<string>(course.courseId);
  const prevActiveAbsStartRef = useRef<number | null>(null);

  useEffect(() => {
    const isUnitChanged = prevUnitIdRef.current !== currentUnit.unitId;
    const isCourseChanged = prevCourseIdRef.current !== course.courseId;

    if (isUnitChanged || isCourseChanged) {
      prevUnitIdRef.current = currentUnit.unitId;
      prevCourseIdRef.current = course.courseId;
      setQueueIndex(0);
      setUnitCycleCount(0);
      const firstItem = queueItems[0];
      if (firstItem && typeof firstItem.absStart === 'number') {
        prevActiveAbsStartRef.current = firstItem.absStart;
        triggerSeekTo(firstItem.absStart, true);
      }
    }
  }, [currentUnit.unitId, course.courseId, queueItems, triggerSeekTo]);

  // Jump to specific Queue Index
  const jumpToQueueIndex = useCallback(
    (idx: number) => {
      if (queueItems[idx]) {
        setQueueIndex(idx);
        prevActiveAbsStartRef.current = queueItems[idx].absStart;
        triggerSeekTo(queueItems[idx].absStart, true);
      }
    },
    [queueItems, triggerSeekTo]
  );

  // Eligible Units List according to filters
  const getEligibleUnitIndices = useCallback(() => {
    return course.units
      .map((u, idx) => {
        const st = progressMap[u.unitId]?.status || 'unlearned';

        if (excludeCompleted && st === 'completed') return -1;
        if (reviewOnlyMode && st !== 'review') return -1;

        return idx;
      })
      .filter((i) => i !== -1);
  }, [course, progressMap, excludeCompleted, reviewOnlyMode]);

  // Navigate to Next Unit
  const goToNextUnit = useCallback(() => {
    const eligible = getEligibleUnitIndices();
    let nextIdx: number;

    if (eligible.length === 0) {
      nextIdx = (currentUnitIndex + 1) % course.units.length;
    } else if (randomMode) {
      nextIdx = eligible[Math.floor(Math.random() * eligible.length)];
    } else {
      const nextEligible = eligible.find((i) => i > currentUnitIndex);
      nextIdx = nextEligible !== undefined ? nextEligible : eligible[0];
    }

    setCurrentUnitIndex(nextIdx);
    setQueueIndex(0);
    setUnitCycleCount(0);

    const targetUnit = course.units[nextIdx];
    if (targetUnit) {
      const nextQueue = getQueueForUnit(targetUnit, course, segmentSettings);
      if (nextQueue[0]) {
        prevActiveAbsStartRef.current = nextQueue[0].absStart;
        triggerSeekTo(nextQueue[0].absStart, true);
      }
    }
  }, [getEligibleUnitIndices, currentUnitIndex, course, randomMode, triggerSeekTo, segmentSettings]);

  // Navigate to Previous Unit
  const goToPrevUnit = useCallback(() => {
    const eligible = getEligibleUnitIndices();
    let prevIdx: number;

    if (eligible.length === 0) {
      prevIdx = (currentUnitIndex - 1 + course.units.length) % course.units.length;
    } else {
      const prevEligible = [...eligible].reverse().find((i) => i < currentUnitIndex);
      prevIdx = prevEligible !== undefined ? prevEligible : eligible[eligible.length - 1];
    }

    setCurrentUnitIndex(prevIdx);
    setQueueIndex(0);
    setUnitCycleCount(0);

    const targetUnit = course.units[prevIdx];
    if (targetUnit) {
      const prevQueue = getQueueForUnit(targetUnit, course, segmentSettings);
      if (prevQueue[0]) {
        prevActiveAbsStartRef.current = prevQueue[0].absStart;
        triggerSeekTo(prevQueue[0].absStart, true);
      }
    }
  }, [getEligibleUnitIndices, currentUnitIndex, course, triggerSeekTo, segmentSettings]);

  // Time Monitor Callback with Smart Boundary & Seamless Natural Playback Transition
  const handleTimeUpdate = useCallback(
    (currentTime: number) => {
      (window as any).__lastPlayerTime = currentTime;

      if (!activeQueueItem || queueItems.length === 0 || !isPlaying) return;

      // Interactive Pronunciation Practice or virtual Learner TTS step: do not auto-advance by video time
      if (activeQueueItem.segmentKey === 'pronunciationPractice' || activeQueueItem.ttsOnly) {
        return;
      }

      const timeSinceSeek = Date.now() - lastSeekTimestampRef.current;
      const diffFromTarget = Math.abs(currentTime - seekTargetRef.current);

      // Lock out time updates during seek transition window (first 0.7s or until near target)
      if (isSeekingRef.current || timeSinceSeek < 700) {
        if (diffFromTarget <= 0.6 && timeSinceSeek > 200) {
          isSeekingRef.current = false;
        } else {
          return; // Ignore stale time updates while seekTo is resolving
        }
      }

      // Range validation guard: currentTime must be within valid range for active queue item
      if (currentTime < activeQueueItem.absStart - 1.2 || currentTime > activeQueueItem.absEnd + 2.5) {
        if (timeSinceSeek < 1800) return; // Ignore out-of-bounds time report right after seek
      }

      // Check segment boundary: Has playback reached or passed end timestamp?
      if (currentTime >= activeQueueItem.absEnd - 0.05) {
        const nextQIdx = queueIndex + 1;

        if (nextQIdx < queueItems.length) {
          const nextItem = queueItems[nextQIdx];
          setQueueIndex(nextQIdx);
          prevActiveAbsStartRef.current = nextItem.absStart;

          if (nextItem.segmentKey === 'pronunciationPractice') {
            setIsPlaying(false);
          } else if (nextItem.ttsOnly) {
            const globalPause = (window as any).__appPauseVideo;
            if (globalPause) globalPause();
          } else {
            // Check if contiguous: If next segment starts where video is currently playing (within 0.45s),
            // DO NOT CALL seekTo! Let the video play continuously without stuttering or audio clipping!
            const isContiguous = Math.abs(currentTime - nextItem.absStart) < 0.45;
            if (!isContiguous) {
              triggerSeekTo(nextItem.absStart, true);
            }
          }
        } else {
          // Reached the end of current unit queue
          if (playbackMode === 'infinite') {
            setQueueIndex(0);
            setUnitCycleCount((c) => c + 1);
            const firstItem = queueItems[0];
            if (firstItem) {
              prevActiveAbsStartRef.current = firstItem.absStart;
              triggerSeekTo(firstItem.absStart, true);
            }
          } else if (playbackMode === 'auto1') {
            goToNextUnit();
          } else if (playbackMode === 'autoN') {
            if (unitCycleCount < autoNCount - 1) {
              setUnitCycleCount((c) => c + 1);
              setQueueIndex(0);
              const firstItem = queueItems[0];
              if (firstItem) {
                prevActiveAbsStartRef.current = firstItem.absStart;
                triggerSeekTo(firstItem.absStart, true);
              }
            } else {
              setUnitCycleCount(0);
              goToNextUnit();
            }
          }
        }
        return;
      }

      // Snapback: If playback dropped far behind active segment start timestamp
      if (currentTime < activeQueueItem.absStart - 1.2 && timeSinceSeek > 2000) {
        triggerSeekTo(activeQueueItem.absStart, true);
      }
    },
    [
      activeQueueItem,
      queueItems,
      queueIndex,
      isPlaying,
      playbackMode,
      autoNCount,
      unitCycleCount,
      triggerSeekTo,
      goToNextUnit,
    ]
  );

  // Advance helper used when a virtual learner TTS / reading beat finishes
  const advanceAfterTtsStep = useCallback(() => {
    const nextQIdx = queueIndex + 1;
    if (nextQIdx < queueItems.length) {
      const nextItem = queueItems[nextQIdx];
      setQueueIndex(nextQIdx);
      prevActiveAbsStartRef.current = nextItem.absStart;
      if (nextItem.segmentKey === 'pronunciationPractice') {
        setIsPlaying(false);
      } else if (!nextItem.ttsOnly) {
        triggerSeekTo(nextItem.absStart, true);
        const globalPlay = (window as any).__appPlayVideo;
        if (globalPlay) globalPlay();
      }
    } else {
      if (playbackMode === 'infinite') {
        setQueueIndex(0);
        setUnitCycleCount((c) => c + 1);
        const firstItem = queueItems[0];
        if (firstItem && !firstItem.ttsOnly) {
          prevActiveAbsStartRef.current = firstItem.absStart;
          triggerSeekTo(firstItem.absStart, true);
          const globalPlay = (window as any).__appPlayVideo;
          if (globalPlay) globalPlay();
        }
      } else if (playbackMode === 'auto1') {
        goToNextUnit();
      } else if (playbackMode === 'autoN') {
        if (unitCycleCount < autoNCount - 1) {
          setUnitCycleCount((c) => c + 1);
          setQueueIndex(0);
        } else {
          setUnitCycleCount(0);
          goToNextUnit();
        }
      }
    }
  }, [queueIndex, queueItems, playbackMode, autoNCount, unitCycleCount, triggerSeekTo, goToNextUnit]);

  // Execute virtual learner-language step (browser real-time TTS or subtitle reading beat)
  useEffect(() => {
    if (!isPlaying) {
      stopLearnerSpeech();
      return;
    }
    if (!activeQueueItem?.ttsOnly) {
      stopLearnerSpeech();
      return;
    }

    // Show the word frame in YouTube while pausing video audio cleanly
    if (typeof activeQueueItem.absStart === 'number') {
      triggerSeekTo(activeQueueItem.absStart, true);
    }
    const globalPause = (window as any).__appPauseVideo;
    if (globalPause) globalPause();

    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    let speechHandle: { cancel: () => void } | null = null;

    const proceed = () => {
      if (cancelled) return;
      advanceAfterTtsStep();
    };

    const textToSpeak = (activeQueueItem.text || currentUnit.learner || currentUnit.korean || '').trim();
    const langCode = activeQueueItem.ttsLang || course.ttsLang || course.lang;

    if (realtimeTtsEnabled && textToSpeak) {
      const handle = speakLearnerText(textToSpeak, langCode, playbackRate, proceed);
      speechHandle = handle;
      if (handle.status === 'unsupported') {
        fallbackTimer = setTimeout(proceed, Math.round(2100 / Math.max(0.6, playbackRate)));
      }
    } else {
      fallbackTimer = setTimeout(proceed, Math.round(1900 / Math.max(0.6, playbackRate)));
    }

    return () => {
      cancelled = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (speechHandle) speechHandle.cancel();
      stopLearnerSpeech();
    };
  }, [
    isPlaying,
    activeQueueItem?.ttsOnly,
    activeQueueItem?.segmentKey,
    activeQueueItem?.repeatIndex,
    activeQueueItem?.unitId,
    activeQueueItem?.text,
    activeQueueItem?.ttsLang,
    activeQueueItem?.absStart,
    realtimeTtsEnabled,
    playbackRate,
    course.ttsLang,
    course.lang,
    currentUnit.learner,
    currentUnit.korean,
    triggerSeekTo,
    advanceAfterTtsStep,
  ]);

  // Auto-pause video when entering pronunciation practice
  useEffect(() => {
    if (activeQueueItem?.segmentKey === 'pronunciationPractice') {
      setIsPlaying(false);
      const globalPause = (window as any).__appPauseVideo;
      if (globalPause) globalPause();
    }
  }, [activeQueueItem?.segmentKey]);

  // Handler to proceed from pronunciation practice to next step or unit
  const handleProceedFromPractice = useCallback(() => {
    if (queueIndex + 1 < queueItems.length) {
      jumpToQueueIndex(queueIndex + 1);
      setIsPlaying(true);
    } else {
      goToNextUnit();
      setIsPlaying(true);
    }
  }, [queueIndex, queueItems.length, jumpToQueueIndex, goToNextUnit]);

  // Status Toggles
  const handleToggleComplete = useCallback(
    (unitId?: string) => {
      const targetId = unitId || currentUnit.unitId;
      updateUnitProgress(targetId, (prev) => {
        const isComp = prev?.status === 'completed';
        return {
          ...prev,
          status: isComp ? 'unlearned' : 'completed',
          completedAt: isComp ? undefined : new Date().toISOString(),
        };
      });
    },
    [currentUnit, updateUnitProgress]
  );

  const handleToggleReview = useCallback(
    (unitId?: string) => {
      const targetId = unitId || currentUnit.unitId;
      updateUnitProgress(targetId, (prev) => {
        const isRev = prev?.status === 'review';
        return {
          ...prev,
          status: isRev ? 'unlearned' : 'review',
        };
      });
    },
    [currentUnit, updateUnitProgress]
  );

  // Custom Course Apply from Editor
  const handleApplyCustomCourse = (units: Unit[], youtubeId: string) => {
    const customObj: Course = {
      courseId: 'custom_course',
      name: '사용자 지정 편집 코스',
      lang: 'custom' as any,
      youtubeId,
      unitCount: units.length,
      allVideoFile: '',
      allVideoDuration: 0,
      segmentKeys: ['wordKo', 'wordTarget', 'exampleKo', 'exampleTarget', 'exampleTargetMan'],
      segmentGuide: {
        wordKo: '한국어 단어',
        wordTarget: '대상어 단어',
        exampleKo: '한국어 예문(번역)',
        exampleTarget: '대상어 예문',
        exampleTargetMan: '대상어 예문(남)',
      },
      units,
    };

    setCustomCourse(customObj);
    setCurrentCourseId('custom_course');
    setActiveTab('player');
  };

  // Select Unit directly
  const handleSelectUnit = (u: Unit) => {
    const idx = course.units.findIndex((item) => item.unitId === u.unitId);
    if (idx !== -1) {
      setCurrentUnitIndex(idx);
      setQueueIndex(0);
      setActiveTab('player');
      setIsPlaying(true);
      const selQueue = getQueueForUnit(u, course, segmentSettings);
      setTimeout(() => {
        if (selQueue[0]) {
          triggerSeekTo(selQueue[0].absStart);
        } else {
          triggerSeekTo(u.allVideoStart);
        }
      }, 150);
    }
  };

  // Close settings modal & immediately apply changes + resume playback
  const handleCloseSettingsAndApply = useCallback(() => {
    setIsSettingsOpen(false);
    setIsPlaying(true);

    const updatedQueue = getQueueForUnit(currentUnit, course, segmentSettings);
    if (updatedQueue[0]) {
      const targetQueueIndex = Math.min(queueIndex, updatedQueue.length - 1);
      setQueueIndex(targetQueueIndex);
      triggerSeekTo(updatedQueue[targetQueueIndex].absStart, true);
    }
  }, [currentUnit, course, segmentSettings, queueIndex, triggerSeekTo]);

  // Completed Count
  const completedCount = useMemo(() => {
    return (Object.values(progressMap) as UnitProgress[]).filter((p) => p.status === 'completed').length;
  }, [progressMap]);

  const handleSwitchTravelMode = useCallback(
    (modeKey: 'sentence' | 'dialogue' | 'teach') => {
      const newSettings: SegmentSettingsMap = {
        ...segmentSettings,
        sentence: { enabled: modeKey === 'sentence', repeatCount: 3 },
        dialogue: { enabled: modeKey === 'dialogue', repeatCount: modeKey === 'dialogue' ? 3 : 1 },
        teach: { enabled: modeKey === 'teach', repeatCount: 1 },
      };
      setSegmentSettingsState(newSettings);
      saveSegmentSettings(newSettings, course.courseId);

      if (modeKey === 'sentence') {
        const firstLine = currentUnit.lines?.[0];
        if (firstLine && typeof firstLine.start === 'number') {
          setQueueIndex(0);
          triggerSeekTo(firstLine.start, true);
          setIsPlaying(true);
        }
      } else if (modeKey === 'teach') {
        const teachStart = currentUnit.segments?.teach?.allVideoStart;
        if (typeof teachStart === 'number') {
          setQueueIndex(0);
          triggerSeekTo(teachStart, true);
          setIsPlaying(true);
        }
      } else {
        // Mode: Dialogue (기본 대화 전체)
        const dialogueStart = currentUnit.segments?.dialogue?.allVideoStart;
        if (typeof dialogueStart === 'number') {
          setQueueIndex(0);
          triggerSeekTo(dialogueStart, true);
          setIsPlaying(true);
        }
      }
    },
    [segmentSettings, course.courseId, currentUnit, triggerSeekTo]
  );

  const handleSelectSentence = useCallback(
    (lineNum: number) => {
      // If not already in sentence mode, automatically activate sentence mode
      if (!segmentSettings.sentence?.enabled) {
        const newSettings: SegmentSettingsMap = {
          ...segmentSettings,
          sentence: { enabled: true, repeatCount: 3 },
          dialogue: { enabled: false, repeatCount: 1 },
          teach: { enabled: false, repeatCount: 1 },
        };
        setSegmentSettingsState(newSettings);
        saveSegmentSettings(newSettings, course.courseId);
      }

      const line = currentUnit.lines?.find((l) => (l.lineNum || 1) === lineNum);
      if (line && typeof line.start === 'number') {
        const newQueue = getQueueForUnit(currentUnit, course, {
          ...segmentSettings,
          sentence: { enabled: true, repeatCount: 3 },
          dialogue: { enabled: false, repeatCount: 1 },
          teach: { enabled: false, repeatCount: 1 },
        });
        const lineQIdx = newQueue.findIndex((q) => q.segmentKey === 'sentence' && q.lineIndex === lineNum);
        if (lineQIdx >= 0) {
          setQueueIndex(lineQIdx);
        }
        triggerSeekTo(line.start, true);
        setIsPlaying(true);
      }
    },
    [currentUnit, course, segmentSettings, triggerSeekTo]
  );

  const handleSeekToEpisodeSection = useCallback(
    (episode: any, sectionKey: 'sentence' | 'dialogue' | 'teach' | 'again' | 'intro' | 'listen' | 'challenge') => {
      const epUnitIndex = course.units.findIndex(
        (u) => u.episodeId === episode.episodeId
      );
      if (epUnitIndex >= 0) {
        setCurrentUnitIndex(epUnitIndex);
        setQueueIndex(0);
      }

      const targetUnit = course.units[epUnitIndex >= 0 ? epUnitIndex : 0];

      if (sectionKey === 'sentence') {
        const newSettings: SegmentSettingsMap = {
          ...segmentSettings,
          sentence: { enabled: true, repeatCount: 3 },
          dialogue: { enabled: false, repeatCount: 1 },
          teach: { enabled: false, repeatCount: 1 },
        };
        setSegmentSettingsState(newSettings);
        saveSegmentSettings(newSettings, course.courseId);
        const firstLine = targetUnit?.lines?.[0];
        if (firstLine && typeof firstLine.start === 'number') {
          triggerSeekTo(firstLine.start, true);
          setIsPlaying(true);
        }
      } else if (sectionKey === 'teach') {
        const newSettings: SegmentSettingsMap = {
          ...segmentSettings,
          sentence: { enabled: false, repeatCount: 1 },
          dialogue: { enabled: false, repeatCount: 1 },
          teach: { enabled: true, repeatCount: 1 },
        };
        setSegmentSettingsState(newSettings);
        saveSegmentSettings(newSettings, course.courseId);
        const teachStart = episode.sections?.teach?.allVideoStart;
        if (typeof teachStart === 'number') {
          triggerSeekTo(teachStart, true);
          setIsPlaying(true);
        }
      } else {
        // Mode 1: Dialogue (기본 대화 내용만 플레이 - again 자막 있는 구간)
        const newSettings: SegmentSettingsMap = {
          ...segmentSettings,
          sentence: { enabled: false, repeatCount: 1 },
          dialogue: { enabled: true, repeatCount: 3 },
          teach: { enabled: false, repeatCount: 1 },
        };
        setSegmentSettingsState(newSettings);
        saveSegmentSettings(newSettings, course.courseId);
        const rawStart = episode.sections?.again?.allVideoStart ?? episode.sections?.listen?.allVideoStart;
        const cleanStart = typeof rawStart === 'number' ? rawStart + 2.7 : undefined;
        if (typeof cleanStart === 'number') {
          triggerSeekTo(cleanStart, true);
          setIsPlaying(true);
        }
      }
    },
    [course.units, course.courseId, segmentSettings, triggerSeekTo]
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">

      {/* Header */}
      <Header
        currentCourseId={currentCourseId}
        onSelectCourse={(newCourseId) => {
          setCurrentCourseId(newCourseId);
          const savedUnitIdx = getLastStudiedUnitIndex(currentUser?.id, newCourseId);
          saveLastStudiedState(currentUser?.id, newCourseId, savedUnitIdx);
        }}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        completedCount={completedCount}
        totalCount={course.units.length}
        currentUser={currentUser}
        onOpenAuthModal={() => setIsAuthOpen(true)}
      />

      {/* Main Stage */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'player' && (
          <VideoPlayer
            youtubeId={course.youtubeId}
            unit={currentUnit}
            totalUnits={course.units.length}
            progress={progressMap[currentUnit.unitId]}
            courseLang={course.lang}
            targetLang={course.targetLang || 'en'}
            segmentGuide={course.segmentGuide}
            allowPronunciation={course.allowPronunciationPractice !== false}
            isUniversalWordCourse={Boolean(course.sharedUniversalEnglishVideo)}
            realtimeTtsEnabled={realtimeTtsEnabled}
            onToggleRealtimeTts={handleToggleRealtimeTts}
            isPlaying={isPlaying}
            onPlayPauseToggle={() => setIsPlaying(!isPlaying)}
            onSetPlaying={(playing) => setIsPlaying(playing)}
            onTimeUpdate={handleTimeUpdate}
            onSeekTo={triggerSeekTo}
            onSkipNextSegment={() => {
              if (queueIndex + 1 < queueItems.length) {
                jumpToQueueIndex(queueIndex + 1);
              } else {
                goToNextUnit();
              }
            }}
            onRestartSegment={() => {
              if (activeQueueItem) {
                triggerSeekTo(activeQueueItem.absStart);
              }
            }}
            onPrevUnit={goToPrevUnit}
            onNextUnit={goToNextUnit}
            onProceedFromPractice={handleProceedFromPractice}
            activeQueueItem={activeQueueItem}
            queueIndex={queueIndex}
            queueTotal={queueItems.length}
            playbackRate={playbackRate}
            onChangePlaybackRate={setPlaybackRate}
            onSeekDelta={(delta) => {
              const lastTime = (window as any).__lastPlayerTime || 0;
              triggerSeekTo(Math.max(0, lastTime + delta));
            }}
            onToggleComplete={() => handleToggleComplete()}
            onToggleReview={() => handleToggleReview()}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenUnitList={() => setIsUnitListOpen(true)}
            onOpenEditor={() => setActiveTab('editor')}
            onSwitchMode={handleSwitchTravelMode}
            onSelectSentence={handleSelectSentence}
          >
            {/* OVERLAY MODAL 1: Repetition & Playback Settings */}
            <SettingsModal
              isOpen={isSettingsOpen}
              onClose={handleCloseSettingsAndApply}
              course={course}
              settings={segmentSettings}
              onChangeSettings={setSegmentSettings}
              playbackMode={playbackMode}
              onChangePlaybackMode={setPlaybackMode}
              autoNCount={autoNCount}
              onChangeAutoNCount={setAutoNCount}
              excludeCompleted={excludeCompleted}
              onToggleExcludeCompleted={() => setExcludeCompleted(!excludeCompleted)}
              reviewOnlyMode={reviewOnlyMode}
              onToggleReviewOnlyMode={() => setReviewOnlyMode(!reviewOnlyMode)}
              randomMode={randomMode}
              onToggleRandomMode={() => setRandomMode(!randomMode)}
              playbackRate={playbackRate}
              onChangePlaybackRate={setPlaybackRate}
              realtimeTtsEnabled={realtimeTtsEnabled}
              onToggleRealtimeTts={handleToggleRealtimeTts}
            />

            {/* OVERLAY MODAL 2: Unit List & Search */}
            <UnitListModal
              isOpen={isUnitListOpen}
              onClose={() => setIsUnitListOpen(false)}
              course={course}
              progress={progressMap}
              currentUnitId={currentUnit.unitId}
              onSelectUnit={handleSelectUnit}
              onToggleComplete={handleToggleComplete}
              onToggleReview={handleToggleReview}
              onSeekToEpisodeSection={handleSeekToEpisodeSection}
              onResetAllProgress={() => {
                if (window.confirm('정말 이 코스의 모든 학습 진도를 초기화하시겠습니까?')) {
                  saveUserProgress(currentUser?.id, course.courseId, {});
                  setProgressMap({});
                }
              }}
            />
          </VideoPlayer>
        )}

        {/* Tab 2: Full Progress View */}
        {activeTab === 'progress' && (
          <ProgressView
            course={course}
            progress={progressMap}
            onSelectUnit={handleSelectUnit}
            onToggleComplete={handleToggleComplete}
            onToggleReview={handleToggleReview}
            onResetAllProgress={() => {
              if (window.confirm('정말 이 코스의 모든 학습 진도를 초기화하시겠습니까?')) {
                saveUserProgress(currentUser?.id, course.courseId, {});
                setProgressMap({});
              }
            }}
          />
        )}

        {/* Tab 3: Content Editor */}
        {activeTab === 'editor' && (
          <ContentEditor
            currentYoutubeId={course.youtubeId}
            onApplyCustomCourse={handleApplyCustomCourse}
          />
        )}
      </main>

      {/* OVERLAY MODAL 3: User Auth & Profile */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onUserChange={setCurrentUser}
        completedCount={completedCount}
        totalCount={course.units.length}
        currentCourseId={course.courseId}
        onImportProgress={(importedMap) => {
          setProgressMap(importedMap);
          saveUserProgress(currentUser?.id, course.courseId, importedMap);
        }}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-4 text-center text-xs text-slate-500">
        <p>어학 반복 학습 플레이어 &copy; 2026. YouTube IFrame Player API 연동.</p>
      </footer>
    </div>
  );
}
