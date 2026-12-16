import json
import os

vi_raw = """
[
  {
    "unitId": "vi_001",
    "wordId": 1,
    "target": "tui",
    "korean": "나/저",
    "pronunciation": "뚜이",
    "videoFile": "word_001.mp4",
    "duration": 16.333,
    "allVideoStart": 0.0,
    "allVideoEnd": 16.333,
    "segments": {
      "wordKo": { "start": 0.0, "end": 3.08, "duration": 3.08, "text": "나/저", "label": "한국어 단어" },
      "wordTarget": { "start": 3.08, "end": 6.16, "duration": 3.08, "text": "tui", "label": "대상어 단어" },
      "exampleKo": { "start": 6.16, "end": 10.16, "duration": 4.0, "text": "나 방금 도착했어.", "label": "한국어 예문" },
      "exampleTarget": { "start": 10.16, "end": 13.24, "duration": 3.08, "text": "Tui mới tới nè.", "label": "대상어 예문" },
      "exampleTargetMan": { "start": 13.24, "end": 16.333, "duration": 3.093, "text": "Tui mới tới nè.", "label": "대상어 예문(남)" }
    }
  }
]
"""

# Let's write the course JSON
vi_units = json.loads(vi_raw)

# Let's save vi_ko_300.json
course_obj = {
    "courseId": "vi_ko_300",
    "name": "남부 베트남어 300단어",
    "lang": "vi",
    "youtubeId": "CI4IifjQJbk",
    "unitCount": 300,
    "segmentKeys": ["wordKo", "wordTarget", "exampleKo", "exampleTarget", "exampleTargetMan"],
    "segmentGuide": {
        "wordKo": "한국어 단어",
        "wordTarget": "대상어 단어",
        "exampleKo": "한국어 예문(번역)",
        "exampleTarget": "대상어 예문(여)",
        "exampleTargetMan": "대상어 예문(남)"
    },
    "units": vi_units
}

os.makedirs("/src/data", exist_ok=True)
with open("/src/data/vi_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(course_obj, f, ensure_ascii=False, indent=2)

print("Vietnamese course JSON created successfully.")
