/**
 * Pronunciation Evaluation and Speech Recognition Utility
 * Supports all language courses (Vietnamese, Japanese, Spanish, Chinese, English, Korean)
 */

export const LANG_SPEECH_MAP: Record<string, string> = {
  vi: 'vi-VN',
  ja: 'ja-JP',
  es: 'es-ES',
  zh: 'zh-CN',
  en: 'en-US',
  ko: 'ko-KR',
};

export const LANG_DISPLAY_MAP: Record<string, { name: string; flag: string }> = {
  vi: { name: '베트남어', flag: '🇻🇳' },
  ja: { name: '일본어', flag: '🇯🇵' },
  es: { name: '스페인어', flag: '🇪🇸' },
  zh: { name: '중국어', flag: '🇨🇳' },
  en: { name: '영어', flag: '🇺🇸' },
  ko: { name: '한국어', flag: '🇰🇷' },
};

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
}

/**
 * Detects if the app is currently running inside an iframe (e.g. AI Studio preview)
 */
export function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

/**
 * Tries getUserMedia audio permission if supported by browser.
 */
export async function requestMicrophonePermission(): Promise<{ granted: boolean; error?: string }> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return { granted: false, error: 'mediaDevices not supported' };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return { granted: true };
  } catch (err: any) {
    return { granted: false, error: err.name || err.message || 'not-allowed' };
  }
}

/**
 * Queries current permission state if supported by browser
 */
export async function checkMicrophonePermissionState(): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> {
  if (typeof navigator === 'undefined' || !navigator.permissions?.query) {
    return 'unsupported';
  }
  try {
    const status = await navigator.permissions.query({ name: 'microphone' as PermissionName });
    return status.state;
  } catch {
    return 'unsupported';
  }
}

/**
 * Clean text for comparison:
 * Removes standard & CJK punctuation, normalizes spaces, converts to lowercase
 */
export function normalizeText(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'<>@+—…·「」『』、。！？]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Standard Levenshtein Distance Calculation
 */
export function calculateLevenshtein(a: string, b: string): number {
  const matrix: number[][] = [];
  const aLen = a.length;
  const bLen = b.length;

  if (aLen === 0) return bLen;
  if (bLen === 0) return aLen;

  for (let i = 0; i <= bLen; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= aLen; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= bLen; i++) {
    for (let j = 1; j <= aLen; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[bLen][aLen];
}

export interface PronunciationToken {
  word: string;
  status: 'correct' | 'partial' | 'missing';
}

export interface PronunciationScoreResult {
  score: number;
  accuracyGrade: 'perfect' | 'great' | 'good' | 'retry';
  feedbackMessage: string;
  recognizedText: string;
  targetText: string;
  tokens: PronunciationToken[];
}

/**
 * Evaluates spoken transcript against target sentence
 */
export function evaluatePronunciation(
  targetText: string,
  spokenText: string,
  lang: string
): PronunciationScoreResult {
  const normTarget = normalizeText(targetText);
  const normSpoken = normalizeText(spokenText);

  if (!normSpoken) {
    return {
      score: 0,
      accuracyGrade: 'retry',
      feedbackMessage: '음성이 감지되지 않았습니다. 마이크를 켜고 말씀해 보세요.',
      recognizedText: '',
      targetText,
      tokens: (targetText.match(/\S+/g) || []).map((w) => ({ word: w, status: 'missing' as const })),
    };
  }

  // Exact match shortcut
  if (normTarget === normSpoken) {
    return {
      score: 100,
      accuracyGrade: 'perfect',
      feedbackMessage: '🏆 완벽한 발음입니다! 원어민 수준이에요!',
      recognizedText: spokenText,
      targetText,
      tokens: (targetText.match(/\S+/g) || []).map((w) => ({ word: w, status: 'correct' as const })),
    };
  }

  const isCJK = lang === 'ja' || lang === 'zh';
  const targetWords = isCJK
    ? Array.from(normTarget)
    : normTarget.split(/\s+/).filter(Boolean);
  const spokenWords = isCJK
    ? Array.from(normSpoken)
    : normSpoken.split(/\s+/).filter(Boolean);

  let matchPoints = 0;
  const tokenStatuses: PronunciationToken[] = [];

  // Match each target token with spoken tokens
  targetWords.forEach((targetWord) => {
    let bestSimilarity = 0;

    spokenWords.forEach((spokenWord) => {
      if (targetWord === spokenWord) {
        bestSimilarity = 1.0;
        return;
      }
      const maxLen = Math.max(targetWord.length, spokenWord.length);
      if (maxLen === 0) return;
      const dist = calculateLevenshtein(targetWord, spokenWord);
      const sim = Math.max(0, 1 - dist / maxLen);
      if (sim > bestSimilarity) {
        bestSimilarity = sim;
      }
    });

    if (bestSimilarity >= 0.85) {
      matchPoints += 1.0;
      tokenStatuses.push({ word: targetWord, status: 'correct' });
    } else if (bestSimilarity >= 0.55) {
      matchPoints += 0.6;
      tokenStatuses.push({ word: targetWord, status: 'partial' });
    } else {
      tokenStatuses.push({ word: targetWord, status: 'missing' });
    }
  });

  // Calculate full-sentence Levenshtein similarity
  const maxSentenceLen = Math.max(normTarget.length, normSpoken.length);
  const sentenceDist = calculateLevenshtein(normTarget, normSpoken);
  const sentenceRatio = maxSentenceLen > 0 ? Math.max(0, 1 - sentenceDist / maxSentenceLen) : 0;

  // Weighted score: 65% token coverage + 35% global string similarity
  const tokenRatio = targetWords.length > 0 ? matchPoints / targetWords.length : 0;
  let finalScore = Math.round((tokenRatio * 0.65 + sentenceRatio * 0.35) * 100);

  // Bonus: If sentence similarity is very high, avoid giving low score
  if (sentenceRatio > 0.8 && finalScore < 80) {
    finalScore = Math.round(sentenceRatio * 100);
  }

  finalScore = Math.max(0, Math.min(100, finalScore));

  let accuracyGrade: 'perfect' | 'great' | 'good' | 'retry' = 'retry';
  let feedbackMessage = '💪 괜찮아요! 원어민 음성을 다시 듣고 천천히 따라해보세요.';

  if (finalScore >= 90) {
    accuracyGrade = 'perfect';
    feedbackMessage = '🎉 완벽한 발음입니다! 원어민 발음과 일치합니다!';
  } else if (finalScore >= 75) {
    accuracyGrade = 'great';
    feedbackMessage = '👏 아주 훌륭합니다! 억양과 표현이 정확해요.';
  } else if (finalScore >= 55) {
    accuracyGrade = 'good';
    feedbackMessage = '👍 좋은 시도예요! 단어의 끝소리를 조금 더 또렷하게 해보세요.';
  }

  return {
    score: finalScore,
    accuracyGrade,
    feedbackMessage,
    recognizedText: spokenText,
    targetText,
    tokens: tokenStatuses,
  };
}

/**
 * Native Text-To-Speech Playback
 */
export function playNativeAudio(text: string, langCode: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const speechLang = LANG_SPEECH_MAP[langCode] || langCode;
    utterance.lang = speechLang;
    utterance.rate = 0.9; // Slightly natural slow pace for language learners
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.startsWith(langCode) || v.lang === speechLang);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
}
