import { Course, Unit } from '../types';
import { rawZhData } from './raw_zh';
import { rawJaData } from './raw_ja';
import { rawEsData } from './raw_es';
import { rawViData } from './raw_vi';

// Map language keys to raw 300-item vocabulary lists
const VOCAB_DATA_MAP: Record<string, any[]> = {
  zh: rawZhData,
  ja: rawJaData,
  es: rawEsData,
  vi: rawViData,
};

// Language specific default durations (in seconds) for entire 300-word videos
const COURSE_DURATIONS: Record<string, number> = {
  vi: 5825.116, // ~97 mins
  ja: 5400,     // ~90 mins
  es: 5400,     // ~90 mins
  zh: 5400,     // ~90 mins
};

export function ensure300Units(course: Course): Course {
  const targetCount = 300;
  const langKey = course.lang || 'vi';
  const rawList = VOCAB_DATA_MAP[langKey] || rawViData;
  const existingUnits = course.units || [];

  const totalDuration = course.allVideoDuration || COURSE_DURATIONS[langKey] || 5400;
  const avgUnitDuration = Math.round((totalDuration / targetCount) * 1000) / 1000;

  const updatedUnits: Unit[] = [];

  let lastEndSec = 0;

  for (let i = 0; i < targetCount; i++) {
    const wordId = i + 1;
    const unitId = `${langKey}_${String(wordId).padStart(3, '0')}`;
    const rawItem = rawList[i] || rawList[i % rawList.length];

    // Target word & korean
    const targetWord = rawItem.vietnamese || rawItem.japanese || rawItem.spanish || rawItem.chinese || rawItem.target || `Word ${wordId}`;
    const koreanMeaning = rawItem.korean || `뜻 ${wordId}`;
    const pronunciation = rawItem.pronunciation || '';
    
    // Example sentence
    let exampleTarget = '';
    let exampleKo = '';
    if (rawItem.examples && rawItem.examples.length > 0) {
      const ex = rawItem.examples[0];
      exampleTarget = ex.vi || ex.ja || ex.jp || ex.es || ex.zh || ex.cn || ex.target || '';
      exampleKo = ex.kr || ex.ko || '';
    } else {
      exampleTarget = rawItem.exampleTarget || targetWord;
      exampleKo = rawItem.exampleKo || koreanMeaning;
    }

    // Check if we have exact existing timing from JSON file
    const existing = existingUnits[i];

    let startSec: number;
    let endSec: number;
    let dur: number;

    if (existing && typeof existing.allVideoStart === 'number' && typeof existing.allVideoEnd === 'number' && existing.allVideoEnd > existing.allVideoStart) {
      startSec = existing.allVideoStart;
      endSec = existing.allVideoEnd;
      dur = existing.duration || Math.round((endSec - startSec) * 1000) / 1000;
      lastEndSec = endSec;
    } else {
      // Calculate remaining duration evenly to ensure continuous timeline with NO gaps
      const remDur = (totalDuration - lastEndSec) / (targetCount - i);
      startSec = Math.round(lastEndSec * 1000) / 1000;
      endSec = Math.round((startSec + remDur) * 1000) / 1000;
      dur = Math.round((endSec - startSec) * 1000) / 1000;
      lastEndSec = endSec;
    }

    // Calculate segment durations based on real audio narration pacing:
    // 1. wordKo (한국어 단어): ~1.25s (e.g. "16번. 모두" - 4:29.98 to 4:31.23)
    // 2. wordTarget (대상어 단어): ~2.60s (e.g. "hết trơn" - 4:31.23 to 4:33.83)
    // 3. exampleKo (한국어 예문): ~4:33.83 to ~4:37.0s
    // 4. exampleTarget (여성 예문): ~4:37.0s to ~4:39.8s
    // 5. exampleTargetMan (남성 예문): ~4:39.8s to unit end (4:42.0s)
    const seg1Dur = 1.25;
    const seg2Dur = 2.60;
    const remDur = Math.max(1.0, dur - seg1Dur - seg2Dur);
    const seg3Dur = Math.round((remDur * 0.38) * 1000) / 1000;
    const seg4Dur = Math.round((remDur * 0.35) * 1000) / 1000;
    const seg5Dur = Math.round((remDur - seg3Dur - seg4Dur) * 1000) / 1000;

    // Build segments: if json provided exact segments, strictly respect them!
    const segs = existing?.segments || {};

    const wordKoSeg = segs.wordKo ? {
      ...segs.wordKo,
      start: segs.wordKo.start ?? 0,
      end: segs.wordKo.end,
      duration: segs.wordKo.duration ?? (segs.wordKo.end - (segs.wordKo.start || 0)),
      text: segs.wordKo.text || koreanMeaning,
      label: segs.wordKo.label || '한국어 단어'
    } : {
      start: 0,
      end: seg1Dur,
      duration: seg1Dur,
      text: koreanMeaning,
      label: '한국어 단어'
    };

    const wordTargetSeg = segs.wordTarget ? {
      ...segs.wordTarget,
      start: segs.wordTarget.start,
      end: segs.wordTarget.end,
      duration: segs.wordTarget.duration ?? (segs.wordTarget.end - segs.wordTarget.start),
      text: segs.wordTarget.text || targetWord,
      label: segs.wordTarget.label || '대상어 단어'
    } : {
      start: seg1Dur,
      end: seg1Dur + seg2Dur,
      duration: seg2Dur,
      text: targetWord,
      label: '대상어 단어'
    };

    const exampleKoSeg = segs.exampleKo ? {
      ...segs.exampleKo,
      start: segs.exampleKo.start,
      end: segs.exampleKo.end,
      duration: segs.exampleKo.duration ?? (segs.exampleKo.end - segs.exampleKo.start),
      text: segs.exampleKo.text || exampleKo,
      label: segs.exampleKo.label || '한국어 예문'
    } : {
      start: wordTargetSeg.end,
      end: wordTargetSeg.end + seg3Dur,
      duration: seg3Dur,
      text: exampleKo,
      label: '한국어 예문'
    };

    const exampleTargetSeg = segs.exampleTarget ? {
      ...segs.exampleTarget,
      start: segs.exampleTarget.start,
      end: segs.exampleTarget.end,
      duration: segs.exampleTarget.duration ?? (segs.exampleTarget.end - segs.exampleTarget.start),
      text: segs.exampleTarget.text || exampleTarget,
      label: segs.exampleTarget.label || '대상어 예문'
    } : {
      start: exampleKoSeg.end,
      end: exampleKoSeg.end + seg4Dur,
      duration: seg4Dur,
      text: exampleTarget,
      label: '대상어 예문'
    };

    const exampleTargetManSeg = segs.exampleTargetMan ? {
      ...segs.exampleTargetMan,
      start: segs.exampleTargetMan.start,
      end: segs.exampleTargetMan.end,
      duration: segs.exampleTargetMan.duration ?? (segs.exampleTargetMan.end - segs.exampleTargetMan.start),
      text: segs.exampleTargetMan.text || exampleTarget,
      label: segs.exampleTargetMan.label || '대상어 예문(남)'
    } : {
      start: exampleTargetSeg.end,
      end: dur,
      duration: seg5Dur,
      text: exampleTarget,
      label: '대상어 예문(남)'
    };

    updatedUnits.push({
      unitId,
      wordId,
      target: existing?.target || targetWord,
      korean: existing?.korean || koreanMeaning,
      pronunciation: existing?.pronunciation || pronunciation,
      duration: dur,
      allVideoStart: startSec,
      allVideoEnd: endSec,
      segments: {
        wordKo: wordKoSeg,
        wordTarget: wordTargetSeg,
        exampleKo: exampleKoSeg,
        exampleTarget: exampleTargetSeg,
        exampleTargetMan: exampleTargetManSeg,
      },
    });
  }

  return {
    ...course,
    unitCount: 300,
    units: updatedUnits,
  };
}
