export type LanguageCode = 'ko' | 'vi' | 'ja' | 'es' | 'zh';
export type CourseCategory = 'vocab' | 'travel';

export interface SegmentInfo {
  start: number;
  end: number;
  duration: number;
  ttsLang?: string;
  ttsOnly?: boolean;
  text?: string;
  subText?: string;
  label: string;
  allVideoStart?: number;
  allVideoEnd?: number;
  speech?: {
    start: number;
    end: number;
  };
}

export interface WordExampleItem {
  id: number;
  en: string;
  learner: string;
  grammar?: string[];
  covers?: string[];
  vocabularyHintLines?: string[];
  inVideo?: boolean;
}

export interface Unit {
  unitId: string;
  wordId: number;
  lineId?: string;
  episodeId?: string;
  episodeTitle?: string;
  episodeLocation?: string;
  learningObjective?: string;
  lineIndex?: number;
  speaker?: string;
  target: string;
  headword?: string;
  learner?: string;
  korean: string;
  ipa?: string;
  pronunciation: string;
  videoFile?: string;
  videoPath?: string;
  duration: number;
  allVideoStart: number;
  allVideoEnd: number;
  episodeStart?: number;
  episodeEnd?: number;
  examples?: WordExampleItem[];
  segments: {
    wordKo?: SegmentInfo;
    wordTarget?: SegmentInfo;
    exampleKo?: SegmentInfo;
    exampleTarget?: SegmentInfo;
    exampleTargetMan?: SegmentInfo;
    koreanExplanation?: SegmentInfo;
    example?: SegmentInfo;
    exampleExplanation?: SegmentInfo;
    teach?: SegmentInfo;
    dialogue?: SegmentInfo;
    fullLine?: SegmentInfo;
    teachKo?: SegmentInfo;
    teachTarget?: SegmentInfo;
    words?: SegmentInfo;
    slow?: SegmentInfo;
    repeat?: SegmentInfo;
    situationKo?: SegmentInfo;
    targetFemale?: SegmentInfo;
    targetMale?: SegmentInfo;
    targetSlow?: SegmentInfo;
    [key: string]: SegmentInfo | undefined;
  };
  listen?: {
    start: number;
    end: number;
    duration: number;
    allVideoStart?: number;
    allVideoEnd?: number;
    episodeStart?: number;
    episodeEnd?: number;
  };
  challenge?: {
    start: number;
    end: number;
    duration: number;
    allVideoStart?: number;
    allVideoEnd?: number;
    episodeStart?: number;
    episodeEnd?: number;
  };
  again?: {
    start: number;
    end: number;
    duration: number;
    allVideoStart?: number;
    allVideoEnd?: number;
    episodeStart?: number;
    episodeEnd?: number;
  };
  vocabularyHints?: Record<string, string>;
  lines?: Array<{
    lineNum: number;
    speaker: string;
    ko: string;
    target: string;
    pron: string;
    start: number;
    end: number;
  }>;
  coreVocabularyMatches?: Array<{
    word_id: number;
    ko: string;
    target: string;
    pronunciation: string;
  }>;
}

export interface EpisodeInfo {
  episodeId: string;
  titleKo: string;
  locationKo: string;
  learningObjectiveKo?: string;
  label?: string;
  duration?: number;
  allVideoStart?: number;
  allVideoEnd?: number;
  sections?: Record<string, {
    label: string;
    start: number;
    end: number;
    duration: number;
    allVideoStart: number;
    allVideoEnd: number;
  }>;
  lines?: Array<{
    unitId: string;
    lineId: string;
    speaker: string;
    korean: string;
    target: string;
    allVideoStart: number;
    allVideoEnd: number;
  }>;
}

export interface CoreVocabularyItem {
  word_id: number;
  korean: string;
  vietnamese: string;
  pronunciation: string;
  category_id: number;
  examples?: Array<{ vn: string; kr: string }>;
  vocabulary_hint?: Record<string, string>;
}

export interface Course {
  courseId: string;
  name: string;
  category?: CourseCategory;
  lang: LanguageCode;
  learnerLang?: LanguageCode;
  targetLang?: string;
  ttsLang?: string;
  sharedUniversalEnglishVideo?: boolean;
  youtubeId: string;
  unitCount: number;
  episodeCount?: number;
  allVideoFile?: string;
  allVideoDuration?: number;
  segmentKeys: string[];
  segmentGuide: Record<string, string>;
  allowPronunciationPractice?: boolean;
  videoStatus?: string;
  sectionKeys?: string[];
  sectionGuide?: Record<string, string>;
  episodes?: EpisodeInfo[];
  coreVocabulary?: CoreVocabularyItem[];
  units: Unit[];
}

export interface SegmentSetting {
  enabled: boolean;
  repeatCount: number;
}

export type SegmentSettingsMap = Record<string, SegmentSetting>;

export type PlaybackMode = 'infinite' | 'auto1' | 'autoN';

export type UnitStatus = 'unlearned' | 'learning' | 'completed' | 'review';

export interface UnitProgress {
  unitId: string;
  status: UnitStatus;
  completedAt?: string;
  playCount: number;
  studySeconds: number;
  lastPosition?: number;
}

export type ProgressMap = Record<string, UnitProgress>;

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
  provider?: 'email' | 'google' | 'kakao' | 'guest';
  lastCourseId?: string;
  lastUnitIndexMap?: Record<string, number>;
}

export interface AuthState {
  user: UserProfile | null;
  isLoggedIn: boolean;
}

export interface QueueItem {
  segmentKey: string;
  lineIndex?: number;
  label: string;
  text?: string;
  subText?: string;
  pron?: string;
  pronunciation?: string;
  ttsOnly?: boolean;
  ttsLang?: string;
  absStart: number;
  absEnd: number;
  repeatIndex: number;
  repeatTotal: number;
  unitId: string;
  targetWord: string;
  koreanMeaning: string;
}
