import json
import os

# Chinese JSON snippet from prompt
zh_units_snippet = """[
  {
    "unitId": "zh_001",
    "wordId": 1,
    "target": "我 (wǒ)",
    "korean": "나/저",
    "pronunciation": "워",
    "videoFile": "word_001.mp4",
    "duration": 16.333,
    "allVideoStart": 0.0,
    "allVideoEnd": 16.333,
    "segments": {
      "wordKo": { "start": 0.0, "end": 3.08, "duration": 3.08, "text": "나/저", "label": "한국어 단어" },
      "wordTarget": { "start": 3.08, "end": 6.16, "duration": 3.08, "text": "我 (wǒ)", "label": "대상어 단어" },
      "exampleKo": { "start": 6.16, "end": 10.16, "duration": 4.0, "text": "나 방금 도착했어.", "label": "한국어 예문" },
      "exampleTarget": { "start": 10.16, "end": 13.24, "duration": 3.08, "text": "我刚到。", "label": "대상어 예문" },
      "exampleTargetMan": { "start": 13.24, "end": 16.333, "duration": 3.093, "text": "我刚到。", "label": "대상어 예문(남)" }
    }
  }
]"""

def create_course(courseId, name, lang, youtubeId, units):
    return {
        "courseId": courseId,
        "name": name,
        "lang": lang,
        "youtubeId": youtubeId,
        "unitCount": len(units),
        "segmentKeys": ["wordKo", "wordTarget", "exampleKo", "exampleTarget", "exampleTargetMan"],
        "segmentGuide": {
            "wordKo": "한국어 단어",
            "wordTarget": "대상어 단어",
            "exampleKo": "한국어 예문(번역)",
            "exampleTarget": "대상어 예문(여)",
            "exampleTargetMan": "대상어 예문(남)"
        },
        "units": units
    }

os.makedirs("src/data", exist_ok=True)

with open("src/data/zh_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(create_course("zh_ko_300", "중국어 300단어", "zh", "2U8vhCMPujc", json.loads(zh_units_snippet)), f, ensure_ascii=False, indent=2)

print("ZH generated.")
