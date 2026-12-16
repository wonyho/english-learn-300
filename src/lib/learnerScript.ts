import { QueueItem, Unit } from '../types';
import { LANG_SPEECH_MAP } from '../utils/pronunciation';

export function isLearnerSegment(segmentKey: string): boolean {
  return (
    segmentKey === 'wordL1' ||
    segmentKey === 'exampleL1' ||
    segmentKey === 'example2L1' ||
    segmentKey === 'example3L1' ||
    segmentKey === 'teach' ||
    segmentKey === 'sentence'
  );
}

export function getActiveExampleIndex(segmentKey?: string): number {
  if (!segmentKey) return 0;
  if (segmentKey.startsWith('example3')) return 2;
  if (segmentKey.startsWith('example2')) return 1;
  return 0;
}

export function scriptForStep(unit: Unit, item?: QueueItem): { learner: string; english: string; speakLearner: boolean } {
  const key = item?.segmentKey || '';
  const exIdx = getActiveExampleIndex(key);
  const exObj = unit.examples?.[exIdx];
  const exampleLearner =
    exObj?.learner ||
    unit.segments.exampleL1?.text ||
    unit.segments.exampleKo?.text ||
    '';
  const exampleEnglish =
    exObj?.en ||
    unit.segments.exampleEn?.text ||
    unit.segments.exampleTarget?.text ||
    unit.segments.exampleTargetMan?.text ||
    '';

  if (key === 'wordL1' || key === 'wordKo') {
    return { learner: item?.text || unit.learner || unit.korean, english: unit.target, speakLearner: true };
  }
  if (key === 'wordEn' || key === 'wordTarget') {
    return { learner: unit.learner || unit.korean, english: item?.text || unit.target, speakLearner: false };
  }
  if (key === 'exampleL1' || key === 'example2L1' || key === 'example3L1' || key === 'exampleKo') {
    return { learner: item?.text || exampleLearner, english: item?.subText || exampleEnglish, speakLearner: true };
  }
  if (
    key === 'exampleEn' ||
    key === 'exampleEnMan' ||
    key === 'example2En' ||
    key === 'example2EnMan' ||
    key === 'example3En' ||
    key === 'example3EnMan' ||
    key === 'exampleTarget' ||
    key === 'exampleTargetMan'
  ) {
    return {
      learner: item?.subText || exampleLearner || unit.korean,
      english: item?.text || exampleEnglish || unit.target,
      speakLearner: false,
    };
  }
  if (key === 'sentence') {
    return {
      learner: item?.subText || item?.koreanMeaning || '',
      english: item?.text || item?.targetWord || '',
      speakLearner: true,
    };
  }
  if (key === 'teach') {
    const lines = unit.lines || [];
    return {
      learner: lines.map((line) => line.ko).filter(Boolean).join('\n') || unit.korean,
      english: lines.map((line) => line.target).filter(Boolean).join('\n') || unit.target,
      speakLearner: true,
    };
  }
  if (key === 'dialogue') {
    const lines = unit.lines || [];
    return {
      learner: lines.map((line) => line.ko).filter(Boolean).join('\n') || unit.korean,
      english: lines.map((line) => line.target).filter(Boolean).join('\n') || unit.target,
      speakLearner: false,
    };
  }
  return {
    learner: item?.koreanMeaning || unit.korean,
    english: item?.text || unit.target,
    speakLearner: false,
  };
}

function normalizeBcp47(langCode: string): string {
  const clean = (langCode || 'ko').trim();
  const base = clean.split('-')[0].toLowerCase();
  if (clean.includes('-')) return clean;
  return LANG_SPEECH_MAP[base] || clean;
}

function voiceFor(langCode: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const bcp47 = normalizeBcp47(langCode).toLowerCase();
  const prefix = bcp47.split('-')[0];
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === bcp47) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`) || v.lang.toLowerCase() === prefix) ||
    null
  );
}

export interface SpeechHandle {
  status: 'spoken' | 'unsupported';
  cancel: () => void;
}

/**
 * Speaks learner-language text via browser speechSynthesis and calls onDone reliably
 * (protected by onend, onerror, and a safety timeout so auto-advance never hangs).
 */
export function speakLearnerText(
  text: string,
  langCode: string,
  rate = 0.95,
  onDone?: () => void
): SpeechHandle {
  const line = (text || '').trim();
  if (!line || typeof window === 'undefined' || !window.speechSynthesis) {
    return { status: 'unsupported', cancel: () => {} };
  }

  let finished = false;
  let safetyTimer: ReturnType<typeof setTimeout> | null = null;

  const finish = () => {
    if (finished) return;
    finished = true;
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
    onDone?.();
  };

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(line);
    const bcp47 = normalizeBcp47(langCode);
    const voice = voiceFor(bcp47);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = bcp47;
    }
    utterance.rate = Math.min(1.4, Math.max(0.65, rate));
    utterance.onend = () => {
      // Short natural pause (280ms) after learner TTS before English video resumes
      safetyTimer = setTimeout(finish, 280);
    };
    utterance.onerror = () => {
      finish();
    };

    // Safety timeout in case the browser never fires onend
    const maxMs = Math.max(4500, Math.round((line.length * 240 + 2500) / Math.max(0.65, rate)));
    safetyTimer = setTimeout(finish, maxMs);

    window.speechSynthesis.speak(utterance);
  } catch {
    finish();
  }

  return {
    status: 'spoken',
    cancel: () => {
      finished = true;
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    },
  };
}

export function stopLearnerSpeech(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
