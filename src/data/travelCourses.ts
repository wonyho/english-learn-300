import { Course, Unit } from '../types';
import { buildViTravelUnits, viTravelInfo, viTravelEpisodes, viTravelVocab } from './viTravel300Builder';
import { buildJaTravelUnits, jaTravelInfo, jaTravelEpisodes, jaTravelVocab } from './jaTravel300Builder';
import { buildEsTravelUnits, esTravelInfo, esTravelEpisodes, esTravelVocab } from './esTravel300Builder';
import { buildZhTravelUnits, zhTravelInfo, zhTravelEpisodes, zhTravelVocab } from './zhTravel300Builder';

export const travelSegmentKeys = ['sentence', 'dialogue', 'teach', 'pronunciationPractice'];
export const travelSegmentGuide: Record<string, string> = {
  sentence: '🗣️ 문장별 반복 듣기 (a a b b c c... 패턴)',
  dialogue: '💬 전체 대화 연속 재생 (a b c d e 통짜)',
  teach: '🎓 대화 설명/해설 강의 (전체 해설)',
  pronunciationPractice: '발음 연습',
};

// Legacy 4-step segment fallback for other languages
export const legacyTravelSegmentKeys = ['situationKo', 'targetFemale', 'targetMale', 'targetSlow', 'pronunciationPractice'];

// Helper to create a Travel Unit for other languages
function makeTravelUnit(
  unitId: string,
  wordId: number,
  korean: string,
  target: string,
  pronunciation: string,
  allVideoStart: number,
  situText: string,
  slowPron: string
): Unit {
  return {
    unitId,
    wordId,
    target,
    korean,
    pronunciation,
    duration: 18.0,
    allVideoStart,
    allVideoEnd: allVideoStart + 18.0,
    segments: {
      situationKo: {
        start: 0,
        end: 4.5,
        duration: 4.5,
        ttsLang: 'ko',
        text: situText,
        label: '상황 및 한국어 뜻',
        speech: { start: 0.1, end: 4.2 },
      },
      targetFemale: {
        start: 4.5,
        end: 9.0,
        duration: 4.5,
        ttsLang: unitId.startsWith('vi') ? 'vi' : unitId.startsWith('ja') ? 'ja' : unitId.startsWith('es') ? 'es' : 'zh',
        text: target,
        label: '원어민 회화 (여)',
        speech: { start: 4.6, end: 8.8 },
      },
      targetMale: {
        start: 9.0,
        end: 13.5,
        duration: 4.5,
        ttsLang: unitId.startsWith('vi') ? 'vi' : unitId.startsWith('ja') ? 'ja' : unitId.startsWith('es') ? 'es' : 'zh',
        text: target,
        label: '원어민 회화 (남)',
        speech: { start: 9.1, end: 13.3 },
      },
      targetSlow: {
        start: 13.5,
        end: 18.0,
        duration: 4.5,
        ttsLang: 'ko',
        text: `${pronunciation} (${slowPron})`,
        label: '핵심 발음 / 따라하기',
        speech: { start: 13.6, end: 17.8 },
      },
    },
  };
}

// 1. Southern Vietnamese Travel 300 Course (30 Episodes, 120 Dialogues, 300 Key Vocabulary)
const viTravelUnits = buildViTravelUnits();

// 2. Japanese Travel 300 Course (30 Episodes, 120 Dialogues, 300 Key Vocabulary)
const jaTravelUnits = buildJaTravelUnits();

// 3. Spanish Travel 300 Course (30 Episodes, 120 Dialogues, 300 Key Vocabulary)
const esTravelUnits = buildEsTravelUnits();

// 4. Chinese Travel 300 Course (30 Episodes, 120 Dialogues, 300 Key Vocabulary)
const zhTravelUnits = buildZhTravelUnits();

export const TRAVEL_COURSES: Record<string, Course> = {
  vi_travel: {
    courseId: viTravelInfo.courseId || 'vi_travel',
    name: viTravelInfo.name || '남부베트남어 여행회화 300 (30 에피소드)',
    category: 'travel',
    lang: 'vi',
    youtubeId: viTravelInfo.youtubeId || 'hiERqFBEAL4',
    unitCount: viTravelUnits.length,
    segmentKeys: travelSegmentKeys,
    segmentGuide: travelSegmentGuide,
    episodes: viTravelEpisodes as any,
    coreVocabulary: viTravelVocab as any,
    units: viTravelUnits,
  },
  ja_travel: {
    courseId: jaTravelInfo.courseId || 'ja_travel',
    name: jaTravelInfo.name || '일본어 여행회화 300',
    category: 'travel',
    lang: 'ja',
    youtubeId: jaTravelInfo.youtubeId || '749zrvkXIgM',
    unitCount: jaTravelUnits.length,
    segmentKeys: travelSegmentKeys,
    segmentGuide: travelSegmentGuide,
    episodes: jaTravelEpisodes as any,
    coreVocabulary: jaTravelVocab as any,
    units: jaTravelUnits,
  },
  es_travel: {
    courseId: esTravelInfo.courseId || 'es_travel',
    name: esTravelInfo.name || '스페인어 여행회화 300',
    category: 'travel',
    lang: 'es',
    youtubeId: esTravelInfo.youtubeId || 'p3kJCMzRnL0',
    unitCount: esTravelUnits.length,
    segmentKeys: travelSegmentKeys,
    segmentGuide: travelSegmentGuide,
    episodes: esTravelEpisodes as any,
    coreVocabulary: esTravelVocab as any,
    units: esTravelUnits,
  },
  zh_travel: {
    courseId: zhTravelInfo.courseId || 'zh_travel',
    name: zhTravelInfo.name || '중국어 여행회화 300',
    category: 'travel',
    lang: 'zh',
    youtubeId: zhTravelInfo.youtubeId || 'JP3GTpbigr0',
    unitCount: zhTravelUnits.length,
    segmentKeys: travelSegmentKeys,
    segmentGuide: travelSegmentGuide,
    episodes: zhTravelEpisodes as any,
    coreVocabulary: zhTravelVocab as any,
    units: zhTravelUnits,
  },
};
