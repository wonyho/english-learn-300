"""Build five English-travel courses from the rendered episode timelines."""
from __future__ import annotations

import json
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(r"D:\LectureVideo\Language\Travel300\episodes")
OUT = Path(r"D:\LectureVideo\Language\EnglishLoop\src\data\enTravelCourses.json")

LEARNERS = ("ko", "vi", "ja", "es", "zh")
GUIDE = {
    "ko": {
        "dialogue": "영어 대화 전체",
        "sentence": "영어 문장씩 반복",
        "teach": "한국어·영어·단어 설명",
    },
    "vi": {
        "dialogue": "Hội thoại tiếng Anh",
        "sentence": "Từng câu tiếng Anh",
        "teach": "Giải thích tiếng Việt, tiếng Anh và từ vựng",
    },
    "ja": {
        "dialogue": "英語の会話全体",
        "sentence": "英語を一文ずつ",
        "teach": "日本語・英語・単語の説明",
    },
    "es": {
        "dialogue": "Diálogo completo en inglés",
        "sentence": "Inglés frase por frase",
        "teach": "Explicación en español, inglés y vocabulario",
    },
    "zh": {
        "dialogue": "完整英语对话",
        "sentence": "英语逐句重复",
        "teach": "中文、英语和单词讲解",
    },
}
NAMES = {
    "ko": "영어 여행회화 (한국)",
    "vi": "Hội thoại du lịch tiếng Anh (Việt Nam)",
    "ja": "英語旅行会話（日本）",
    "es": "Inglés de viaje (España)",
    "zh": "英语旅行会话（中国）",
}


def probe(path: Path) -> tuple[str, float]:
    proc = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=nw=1:nk=1",
            str(path),
        ],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    try:
        return str(path), float(proc.stdout.strip())
    except ValueError:
        return str(path), 0.0


def clips_of(episode: Path) -> list[Path]:
    work = episode / "motion" / "_work"
    files = [
        p for p in work.glob("*.mp4")
        if not p.stem.endswith("_bg")
    ]
    return sorted(files, key=lambda p: p.name)


def main() -> None:
    jobs: list[Path] = []
    for learner in LEARNERS:
        for n in range(1, 31):
            jobs.extend(clips_of(ROOT / f"en_{learner}" / f"E{n:02d}"))
    print(f"probing {len(jobs)} clips", flush=True)
    durations: dict[str, float] = {}
    with ThreadPoolExecutor(max_workers=8) as pool:
        for path, seconds in pool.map(probe, jobs):
            durations[path] = seconds

    courses = []
    for learner in LEARNERS:
        units = []
        episodes = []
        cursor = 0.0
        for n in range(1, 31):
            ep_id = f"E{n:02d}"
            folder = ROOT / f"en_{learner}" / ep_id
            script = json.loads((folder / "script.json").read_text(encoding="utf-8"))
            files = clips_of(folder)
            spans: list[tuple[str, float, float]] = []
            local = 0.0
            for clip in files:
                tag = clip.stem.split("_", 1)[1]
                length = durations[str(clip)]
                spans.append((tag, cursor + local, cursor + local + length))
                local += length
            by_tag = {tag: (a, b) for tag, a, b in spans}

            def line_span(line_id: str, suffix: str) -> tuple[float, float]:
                return by_tag[f"{line_id}_{suffix}"]

            dialogue_bits = [by_tag[f"{line['line_id']}_listen"] for line in script["dialogue"]]
            teach_bits = [by_tag["teach"]]
            for line in script["dialogue"]:
                lid = line["line_id"]
                teach_bits.extend(by_tag[f"{lid}_{suffix}"] for suffix in ("l1", "en", "words", "rep", "pause"))
            lines = []
            for line in script["dialogue"]:
                start, end = line_span(line["line_id"], "en")
                lines.append({
                    "lineNum": int(line["line_id"][-2:]),
                    "speaker": line.get("speaker") or "traveler",
                    "target": line["target"],
                    "ko": line["l1"],
                    "pron": "",
                    "start": round(start, 3),
                    "end": round(end, 3),
                })
            ep_start = cursor
            ep_end = cursor + local
            dialogue_start = dialogue_bits[0][0]
            dialogue_end = dialogue_bits[-1][1]
            teach_start = teach_bits[0][0]
            teach_end = teach_bits[-1][1]
            title_l1 = script.get("title_l1") or ep_id
            title_en = script.get("title_en") or ""
            units.append({
                "unitId": f"en{learner}_{ep_id}",
                "wordId": n,
                "episodeId": ep_id,
                "episodeNum": n,
                "episodeTitle": title_l1,
                "episodeLocation": script.get("location_l1") or "",
                "learningObjective": script.get("learning_objective_l1") or "",
                "target": title_en,
                "korean": title_l1,
                "pronunciation": "",
                "videoFile": f"{ep_id}_16x9.mp4",
                "duration": round(local, 3),
                "allVideoStart": round(ep_start, 3),
                "allVideoEnd": round(ep_end, 3),
                "episodeStart": round(ep_start, 3),
                "episodeEnd": round(ep_end, 3),
                "lines": lines,
                "segments": {
                    "dialogue": {
                        "start": 0,
                        "end": round(dialogue_end - dialogue_start, 3),
                        "duration": round(dialogue_end - dialogue_start, 3),
                        "ttsLang": "en",
                        "text": title_en,
                        "label": GUIDE[learner]["dialogue"],
                        "allVideoStart": round(dialogue_start, 3),
                        "allVideoEnd": round(dialogue_end, 3),
                    },
                    "sentence": {
                        "start": 0,
                        "end": round(ep_end - ep_start, 3),
                        "duration": round(ep_end - ep_start, 3),
                        "ttsLang": "en",
                        "text": title_en,
                        "label": GUIDE[learner]["sentence"],
                        "allVideoStart": round(ep_start, 3),
                        "allVideoEnd": round(ep_end, 3),
                    },
                    "teach": {
                        "start": 0,
                        "end": round(teach_end - teach_start, 3),
                        "duration": round(teach_end - teach_start, 3),
                        "ttsLang": learner,
                        "text": title_l1,
                        "label": GUIDE[learner]["teach"],
                        "allVideoStart": round(teach_start, 3),
                        "allVideoEnd": round(teach_end, 3),
                    },
                },
            })
            episodes.append({
                "episodeId": ep_id,
                "titleKo": f"{title_l1} — {title_en}",
                "locationKo": script.get("location_l1") or "",
                "learningObjectiveKo": script.get("learning_objective_l1") or "",
                "allVideoStart": round(ep_start, 3),
                "allVideoEnd": round(ep_end, 3),
            })
            cursor = ep_end
        courses.append({
            "courseId": f"en_{learner}_travel",
            "name": NAMES[learner],
            "category": "travel",
            "lang": learner,
            "learnerLang": learner,
            "targetLang": "en",
            "youtubeId": "",
            "videoStatus": "rendered_locally_youtube_not_linked",
            "unitCount": len(units),
            "allVideoDuration": round(cursor, 3),
            "segmentKeys": ["dialogue", "sentence", "teach"],
            "segmentGuide": GUIDE[learner],
            "allowPronunciationPractice": False,
            "episodes": episodes,
            "units": units,
        })
        print(learner, "episodes", len(units), "seconds", round(cursor, 1), flush=True)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(courses, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", OUT, flush=True)


if __name__ == "__main__":
    main()
