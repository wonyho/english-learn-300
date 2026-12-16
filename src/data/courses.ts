import { Course, CourseCategory, LanguageCode, SegmentSettingsMap, UnitProgress } from '../types';

import koWords from './en_ko_300.json';
import viWords from './en_vi_300.json';
import jaWords from './en_ja_300.json';
import esWords from './en_es_300.json';
import zhWords from './en_zh_300.json';
import travelData from './enTravelCourses.json';

export interface LearnerCountry {
  code: LanguageCode;
  name: string;
  native: string;
  flag: string;
}

export const LEARNER_COUNTRIES: LearnerCountry[] = [
  { code: 'ko', name: '한국', native: '한국어', flag: '🇰🇷' },
  { code: 'vi', name: '베트남', native: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'ja', name: '일본', native: '日本語', flag: '🇯🇵' },
  { code: 'es', name: '스페인', native: 'Español', flag: '🇪🇸' },
  { code: 'zh', name: '중국', native: '中文', flag: '🇨🇳' },
];

function asWordCourse(raw: Course, learner: LanguageCode): Course {
  return {
    ...raw,
    courseId: raw.courseId,
    category: 'vocab',
    lang: learner,
    learnerLang: learner,
    targetLang: raw.targetLang || 'en',
    youtubeId: raw.youtubeId || '',
    videoStatus: raw.videoStatus || 'universal_master_ready_pending_youtube',
    segmentKeys:
      raw.segmentKeys && raw.segmentKeys.length > 0
        ? raw.segmentKeys
        : ['wordL1', 'wordEn', 'exampleL1', 'exampleEn', 'exampleEnMan'],
    segmentGuide: raw.segmentGuide || {},
    allowPronunciationPractice: raw.allowPronunciationPractice !== false,
    unitCount: raw.units.length,
  } as Course;
}

const travelList = travelData as unknown as Course[];

export const COURSES_MAP: Record<string, Course> = {
  en_ko_300: asWordCourse(koWords as unknown as Course, 'ko'),
  en_vi_300: asWordCourse(viWords as unknown as Course, 'vi'),
  en_ja_300: asWordCourse(jaWords as unknown as Course, 'ja'),
  en_es_300: asWordCourse(esWords as unknown as Course, 'es'),
  en_zh_300: asWordCourse(zhWords as unknown as Course, 'zh'),
  ...Object.fromEntries(travelList.map((course) => [course.courseId, course])),
};

export const DEFAULT_COURSE_ID = 'en_ko_300';

export interface CourseListItem {
  id: string;
  name: string;
  category: CourseCategory;
  categoryName: string;
  lang: LanguageCode;
  langName: string;
  youtubeId: string;
  flag: string;
  unitCount: number;
  unitLabel: string;
  ready: boolean;
}

export function getCourseList(): CourseListItem[] {
  return Object.values(COURSES_MAP).map((course) => {
    const country = LEARNER_COUNTRIES.find((item) => item.code === course.lang);
    const travel = course.category === 'travel';
    return {
      id: course.courseId,
      name: course.name,
      category: travel ? 'travel' : 'vocab',
      categoryName: travel ? '영어 여행회화' : '영어 300단어',
      lang: course.lang,
      langName: country ? `${country.name} · ${country.native}` : course.lang,
      youtubeId: course.youtubeId || '',
      flag: country?.flag || '',
      unitCount: course.units.length,
      unitLabel: travel ? '상황' : '단어',
      ready: /^[A-Za-z0-9_-]{11}$/.test(course.youtubeId || ''),
    };
  });
}

export function coursesForCountry(lang: LanguageCode): CourseListItem[] {
  return getCourseList().filter((course) => course.lang === lang);
}

export function loadSegmentSettings(course: Course): SegmentSettingsMap {
  try {
    const raw = localStorage.getItem(`en_segment_settings_${course.courseId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      const merged = getDefaultSegmentSettings(course);
      Object.keys(parsed).forEach((key) => {
        if (parsed[key] && typeof parsed[key].enabled === 'boolean') {
          merged[key] = parsed[key];
        }
      });
      return merged;
    }
  } catch (e) {
    console.error('Error loading segment settings:', e);
  }
  return getDefaultSegmentSettings(course);
}

export function saveSegmentSettings(settings: SegmentSettingsMap, courseId?: string) {
  try {
    if (courseId) {
      localStorage.setItem(`en_segment_settings_${courseId}`, JSON.stringify(settings));
    }
  } catch (e) {
    console.error('Error saving segment settings:', e);
  }
}

export function getDefaultSegmentSettings(course: Course): SegmentSettingsMap {
  const defaults: SegmentSettingsMap = {};
  course.segmentKeys.forEach((key) => {
    if (key === 'wordL1') defaults[key] = { enabled: true, repeatCount: 1 };
    else if (key === 'wordEn') defaults[key] = { enabled: true, repeatCount: 2 };
    else if (key === 'exampleL1') defaults[key] = { enabled: true, repeatCount: 1 };
    else if (key === 'exampleEn') defaults[key] = { enabled: true, repeatCount: 2 };
    else if (key === 'exampleEnMan') defaults[key] = { enabled: true, repeatCount: 1 };
    else if (
      key === 'example2L1' ||
      key === 'example2En' ||
      key === 'example2EnMan' ||
      key === 'example3L1' ||
      key === 'example3En' ||
      key === 'example3EnMan'
    ) {
      defaults[key] = { enabled: false, repeatCount: 1 };
    } else if (key === 'dialogue') defaults[key] = { enabled: true, repeatCount: 3 };
    else if (key === 'sentence') defaults[key] = { enabled: false, repeatCount: 3 };
    else if (key === 'teach') defaults[key] = { enabled: false, repeatCount: 1 };
    else defaults[key] = { enabled: true, repeatCount: 1 };
  });
  return defaults;
}

export function loadRealtimeTtsEnabled(course: Course): boolean {
  const defaultVal = Boolean(course.sharedUniversalEnglishVideo || course.category === 'vocab');
  try {
    const raw = localStorage.getItem(`en_realtime_tts_${course.courseId}`);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
  } catch (e) {
    console.error('Error loading realtime TTS setting:', e);
  }
  return defaultVal;
}

export function saveRealtimeTtsEnabled(courseId: string, enabled: boolean): void {
  try {
    localStorage.setItem(`en_realtime_tts_${courseId}`, enabled ? 'true' : 'false');
  } catch (e) {
    console.error('Error saving realtime TTS setting:', e);
  }
}

export function loadProgress(courseId: string): Record<string, UnitProgress> {
  try {
    const raw = localStorage.getItem(`en_progress_${courseId}`);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading progress:', e);
  }
  return {};
}

export function saveProgress(courseId: string, progress: Record<string, UnitProgress>) {
  try {
    localStorage.setItem(`en_progress_${courseId}`, JSON.stringify(progress));
  } catch (e) {
    console.error('Error saving progress:', e);
  }
}

export function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1);
  const padSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
  const padMins = mins < 10 ? `0${mins}` : `${mins}`;
  return `${padMins}:${padSecs}`;
}
