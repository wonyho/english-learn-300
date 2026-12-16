"""Build all 5 EnglishLoop Word300 course JSONs (ko, vi, ja, es, zh) sharing ONE universal English video.

Timings are measured from the actual 7-turn English clips:
  1. wordEn        (woman)
  2. exampleEn     (ex1 woman)
  3. exampleEnMan  (ex1 man)
  4. example2En    (ex2 woman)
  5. example2EnMan (ex2 man)
  6. example3En    (ex3 woman)
  7. example3EnMan (ex3 man)

Learner-language steps (wordL1, exampleL1, example2L1, example3L1) are marked `ttsOnly: true`
so EnglishLoop displays the localized script and optionally speaks it via real-time browser TTS
without overlapping the YouTube English video.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

WORD300_ROOT = Path(r"D:\LectureVideo\Language\Word300")
sys.path.insert(0, str(WORD300_ROOT / "vocab" / "en_300"))
from en_300_shared_forms import card_headword, card_ipa  # noqa: E402

VOCAB_PATH = WORD300_ROOT / "vocab" / "en_300.json"
EXAMPLE_PARTS = [
    WORD300_ROOT / "vocab" / "en_300" / "examples" / "en_300_shared_examples_001_100.json",
    WORD300_ROOT / "vocab" / "en_300" / "examples" / "en_300_shared_examples_101_200.json",
    WORD300_ROOT / "vocab" / "en_300" / "examples" / "en_300_shared_examples_201_300.json",
]
GAPS_ROOT = WORD300_ROOT / "langs" / "en_es_300" / "output"
UNIV_VIDEOS_DIR = WORD300_ROOT / "assets" / "en_300" / "videos" / "en_universal"
FALLBACK_VIDEOS_DIR = WORD300_ROOT / "assets" / "en_300" / "videos" / "es"
MASTER_PATH = WORD300_ROOT / "langs" / "en_shared" / "output" / "en_300_universal_all.mp4"
OUT_DIR = Path(r"D:\LectureVideo\Language\EnglishLoop\src\data")

LEARNERS: dict[str, dict[str, Any]] = {
    "ko": {
        "name": "영어 300단어 (한국어)",
        "word_field": "korean",
        "pron_field": "pronunciation",
        "tts_lang": "ko-KR",
        "guide": {
            "wordL1": "한국어 뜻 (자막/TTS)",
            "wordEn": "영어 단어",
            "exampleL1": "예문 1 뜻 (자막/TTS)",
            "exampleEn": "예문 1 영어 (여)",
            "exampleEnMan": "예문 1 영어 (남)",
            "example2L1": "예문 2 뜻 (자막/TTS)",
            "example2En": "예문 2 영어 (여)",
            "example2EnMan": "예문 2 영어 (남)",
            "example3L1": "예문 3 뜻 (자막/TTS)",
            "example3En": "예문 3 영어 (여)",
            "example3EnMan": "예문 3 영어 (남)",
        },
    },
    "vi": {
        "name": "300 từ tiếng Anh (Việt Nam)",
        "word_field": "vietnamese",
        "pron_field": "pronunciation_vi",
        "tts_lang": "vi-VN",
        "guide": {
            "wordL1": "Nghĩa tiếng Việt (chữ/TTS)",
            "wordEn": "Từ tiếng Anh",
            "exampleL1": "Câu 1 tiếng Việt (chữ/TTS)",
            "exampleEn": "Câu 1 tiếng Anh (nữ)",
            "exampleEnMan": "Câu 1 tiếng Anh (nam)",
            "example2L1": "Câu 2 tiếng Việt (chữ/TTS)",
            "example2En": "Câu 2 tiếng Anh (nữ)",
            "example2EnMan": "Câu 2 tiếng Anh (nam)",
            "example3L1": "Câu 3 tiếng Việt (chữ/TTS)",
            "example3En": "Câu 3 tiếng Anh (nữ)",
            "example3EnMan": "Câu 3 tiếng Anh (nam)",
        },
    },
    "ja": {
        "name": "英語300単語（日本）",
        "word_field": "japanese",
        "pron_field": "pronunciation_ja",
        "tts_lang": "ja-JP",
        "guide": {
            "wordL1": "日本語の意味（字幕/TTS）",
            "wordEn": "英単語",
            "exampleL1": "例文1 日本語（字幕/TTS）",
            "exampleEn": "例文1 英語（女）",
            "exampleEnMan": "例文1 英語（男）",
            "example2L1": "例文2 日本語（字幕/TTS）",
            "example2En": "例文2 英語（女）",
            "example2EnMan": "例文2 英語（男）",
            "example3L1": "例文3 日本語（字幕/TTS）",
            "example3En": "例文3 英語（女）",
            "example3EnMan": "例文3 英語（男）",
        },
    },
    "es": {
        "name": "300 palabras en inglés (España)",
        "word_field": "spanish",
        "pron_field": "pronunciation_es",
        "tts_lang": "es-ES",
        "guide": {
            "wordL1": "Significado en español (texto/TTS)",
            "wordEn": "Palabra en inglés",
            "exampleL1": "Ejemplo 1 español (texto/TTS)",
            "exampleEn": "Ejemplo 1 inglés (mujer)",
            "exampleEnMan": "Ejemplo 1 inglés (hombre)",
            "example2L1": "Ejemplo 2 español (texto/TTS)",
            "example2En": "Ejemplo 2 inglés (mujer)",
            "example2EnMan": "Ejemplo 2 inglés (hombre)",
            "example3L1": "Ejemplo 3 español (texto/TTS)",
            "example3En": "Ejemplo 3 inglés (mujer)",
            "example3EnMan": "Ejemplo 3 inglés (hombre)",
        },
    },
    "zh": {
        "name": "英语300核心词（中国）",
        "word_field": "chinese",
        "pron_field": "ipa",
        "tts_lang": "zh-CN",
        "guide": {
            "wordL1": "中文释义（字幕/TTS）",
            "wordEn": "英语单词",
            "exampleL1": "例句1 中文（字幕/TTS）",
            "exampleEn": "例句1 英语（女）",
            "exampleEnMan": "例句1 英语（男）",
            "example2L1": "例句2 中文（字幕/TTS）",
            "example2En": "例句2 英语（女）",
            "example2EnMan": "例句2 英语（男）",
            "example3L1": "例句3 中文（字幕/TTS）",
            "example3En": "例句3 英语（女）",
            "example3EnMan": "例句3 英语（男）",
        },
    },
}

TURN_SPEAKERS = ["woman", "woman", "man", "woman", "man", "woman", "man"]
SEGMENT_KEYS = [
    "wordL1",
    "wordEn",
    "exampleL1",
    "exampleEn",
    "exampleEnMan",
    "example2L1",
    "example2En",
    "example2EnMan",
    "example3L1",
    "example3En",
    "example3EnMan",
]


def probe_duration(path: Path) -> tuple[str, float]:
    r = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=nw=1:nk=1",
            str(path),
        ],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    try:
        return str(path), float(r.stdout.strip())
    except ValueError:
        return str(path), 0.0


def load_shared_examples() -> dict[int, list[dict[str, Any]]]:
    merged: dict[int, list[dict[str, Any]]] = {}
    for p in EXAMPLE_PARTS:
        if p.is_file():
            data = json.loads(p.read_text(encoding="utf-8"))
            for k, rows in data.items():
                merged[int(k)] = list(rows)
    return merged


def load_existing_hints(learner: str) -> dict[int, list[list[str]]]:
    p = OUT_DIR / f"en_{learner}_300.json"
    if not p.is_file():
        return {}
    raw = json.loads(p.read_text(encoding="utf-8"))
    out: dict[int, list[list[str]]] = {}
    for u in raw.get("units") or []:
        wid = int(u.get("wordId") or 0)
        ex_list = u.get("examples") or []
        out[wid] = [
            [str(line).strip() for line in (ex.get("vocabularyHintLines") or []) if str(line).strip()]
            for ex in ex_list
        ]
    return out


def measure_all_clips() -> tuple[dict[int, float], dict[int, list[float]]]:
    vid_dir = UNIV_VIDEOS_DIR if len(list(UNIV_VIDEOS_DIR.glob("word_*.mp4"))) >= 300 else FALLBACK_VIDEOS_DIR
    print(f"Measuring 300 word clips from {vid_dir} + 2100 turn clips...", flush=True)

    word_paths = {wid: vid_dir / f"word_{wid:03d}.mp4" for wid in range(1, 301)}
    turn_paths: dict[tuple[int, int], Path] = {}
    for wid in range(1, 301):
        gdir = GAPS_ROOT / f"word_{wid:03d}" / "temp" / "compose" / "learner_gaps"
        for idx, sp in enumerate(TURN_SPEAKERS, start=1):
            turn_paths[(wid, idx)] = gdir / f"play_{idx:03d}_turn_{idx:03d}_{sp}_face_green.mp4"

    all_paths = list(word_paths.values()) + list(turn_paths.values())
    durs: dict[str, float] = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        for p_str, sec in pool.map(probe_duration, all_paths):
            durs[p_str] = sec

    word_durs: dict[int, float] = {}
    turn_durs: dict[int, list[float]] = {}
    for wid in range(1, 301):
        wd = durs[str(word_paths[wid])]
        td = [durs[str(turn_paths[(wid, i)])] for i in range(1, 8)]
        # Reconcile sub-frame container rounding into the final turn so segment sum == clip duration
        sum_td = sum(td)
        if wd > 0 and sum_td > 0:
            delta = wd - sum_td
            td[-1] = max(0.5, td[-1] + delta)
        elif sum_td > 0:
            wd = sum_td
        word_durs[wid] = wd
        turn_durs[wid] = td
    return word_durs, turn_durs


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--youtube-id", default="", help="Optional YouTube ID for the shared universal English master")
    args = ap.parse_args()

    raw_vocab = json.loads(VOCAB_PATH.read_text(encoding="utf-8"))
    words = {int(w["word_id"]): w for w in (raw_vocab["words"] if isinstance(raw_vocab, dict) else raw_vocab)}
    shared_examples = load_shared_examples()
    word_durs, turn_durs = measure_all_clips()

    # Cumulative offsets across 1..300
    offsets: dict[int, tuple[float, float]] = {}
    cursor = 0.0
    for wid in range(1, 301):
        d = word_durs[wid]
        offsets[wid] = (cursor, cursor + d)
        cursor += d
    total_dur = round(cursor, 3)

    if MASTER_PATH.is_file():
        _, master_dur = probe_duration(MASTER_PATH)
        print(f"Master file dur={master_dur:.3f}s vs cumulative sum={total_dur:.3f}s (diff={master_dur - total_dur:+.3f}s)", flush=True)
    else:
        print(f"Cumulative 300-word sum={total_dur:.3f}s ({total_dur/60:.1f} min)", flush=True)

    # Preserve existing youtubeId if caller didn't pass one
    yt_id = args.youtube_id.strip()
    if not yt_id:
        existing_ko = OUT_DIR / "en_ko_300.json"
        if existing_ko.is_file():
            yt_id = str(json.loads(existing_ko.read_text(encoding="utf-8")).get("youtubeId") or "").strip()

    for learner, cfg in LEARNERS.items():
        hints_by_word = load_existing_hints(learner)
        guide = cfg["guide"]
        units: list[dict[str, Any]] = []

        for wid in range(1, 301):
            w = words[wid]
            en_head = card_headword(wid, str(w.get("english") or w.get("target") or "").strip())
            en_clean = str(w.get("english") or w.get("target") or "").strip()
            l1_word = str(w.get(cfg["word_field"]) or w.get("korean") or "").strip()
            ipa = card_ipa(wid, str(w.get("ipa") or ""))
            pron = str(w.get(cfg["pron_field"]) or ipa).strip()

            u_start, u_end = offsets[wid]
            td = turn_durs[wid]
            # Local boundaries for the 7 English turns
            t_bounds: list[tuple[float, float]] = []
            loc = 0.0
            for seg_d in td:
                t_bounds.append((round(loc, 3), round(loc + seg_d, 3)))
                loc += seg_d

            ex_rows = (shared_examples.get(wid) or [])[:3]
            word_hints = hints_by_word.get(wid) or []
            examples_out: list[dict[str, Any]] = []
            for idx, row in enumerate(ex_rows):
                ex_en = str(row.get("en") or "").strip()
                ex_l1 = str(row.get(learner) or row.get("ko") or "").strip()
                examples_out.append({
                    "id": idx + 1,
                    "en": ex_en,
                    "learner": ex_l1,
                    "grammar": row.get("grammar") or [],
                    "covers": row.get("covers") or [],
                    "vocabularyHintLines": word_hints[idx] if idx < len(word_hints) else [],
                    "inVideo": True,
                })

            while len(examples_out) < 3:
                examples_out.append({
                    "id": len(examples_out) + 1,
                    "en": en_clean,
                    "learner": l1_word,
                    "grammar": [],
                    "covers": [],
                    "vocabularyHintLines": [],
                    "inVideo": True,
                })

            def en_seg(turn_idx: int, text_en: str, text_l1: str, key: str) -> dict[str, Any]:
                st, en = t_bounds[turn_idx]
                return {
                    "start": st,
                    "end": en,
                    "duration": round(en - st, 3),
                    "allVideoStart": round(u_start + st, 3),
                    "allVideoEnd": round(u_start + en, 3),
                    "ttsLang": "en",
                    "ttsOnly": False,
                    "text": text_en,
                    "subText": text_l1,
                    "label": guide[key],
                }

            def l1_seg(anchor_turn_idx: int, text_l1: str, text_en: str, key: str) -> dict[str, Any]:
                st, _ = t_bounds[anchor_turn_idx]
                return {
                    "start": st,
                    "end": st,
                    "duration": 0.0,
                    "allVideoStart": round(u_start + st, 3),
                    "allVideoEnd": round(u_start + st, 3),
                    "ttsLang": learner,
                    "ttsOnly": True,
                    "text": text_l1,
                    "subText": text_en,
                    "label": guide[key],
                }

            ex1, ex2, ex3 = examples_out[0], examples_out[1], examples_out[2]
            segments = {
                "wordL1": l1_seg(0, l1_word, en_clean, "wordL1"),
                "wordEn": en_seg(0, en_clean, l1_word, "wordEn"),
                "exampleL1": l1_seg(1, ex1["learner"], ex1["en"], "exampleL1"),
                "exampleEn": en_seg(1, ex1["en"], ex1["learner"], "exampleEn"),
                "exampleEnMan": en_seg(2, ex1["en"], ex1["learner"], "exampleEnMan"),
                "example2L1": l1_seg(3, ex2["learner"], ex2["en"], "example2L1"),
                "example2En": en_seg(3, ex2["en"], ex2["learner"], "example2En"),
                "example2EnMan": en_seg(4, ex2["en"], ex2["learner"], "example2EnMan"),
                "example3L1": l1_seg(5, ex3["learner"], ex3["en"], "example3L1"),
                "example3En": en_seg(5, ex3["en"], ex3["learner"], "example3En"),
                "example3EnMan": en_seg(6, ex3["en"], ex3["learner"], "example3EnMan"),
            }

            units.append({
                "unitId": f"en{learner}_{wid:03d}",
                "wordId": wid,
                "target": en_clean,
                "headword": en_head,
                "learner": l1_word,
                "korean": l1_word,
                "ipa": ipa,
                "pronunciation": pron,
                "videoFile": f"word_{wid:03d}.mp4",
                "duration": round(word_durs[wid], 3),
                "allVideoStart": round(u_start, 3),
                "allVideoEnd": round(u_end, 3),
                "examples": examples_out,
                "segments": segments,
            })

        course_obj = {
            "courseId": f"en_{learner}_300",
            "name": cfg["name"],
            "category": "vocab",
            "lang": learner,
            "learnerLang": learner,
            "targetLang": "en",
            "ttsLang": cfg["tts_lang"],
            "youtubeId": yt_id,
            "videoStatus": "ready" if yt_id else "universal_master_ready_pending_youtube",
            "sharedUniversalEnglishVideo": True,
            "allVideoFile": "en_300_universal_all.mp4",
            "allVideoDuration": total_dur,
            "unitCount": len(units),
            "segmentKeys": SEGMENT_KEYS,
            "segmentGuide": guide,
            "allowPronunciationPractice": True,
            "units": units,
        }
        out_path = OUT_DIR / f"en_{learner}_300.json"
        out_path.write_text(json.dumps(course_obj, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Wrote {out_path.name} ({len(units)} units, dur={total_dur:.1f}s)", flush=True)


if __name__ == "__main__":
    main()
