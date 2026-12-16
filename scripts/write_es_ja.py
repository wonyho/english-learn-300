import json
import os

es_units = [
  {
    "unitId": "es_001",
    "wordId": 1,
    "target": "yo",
    "korean": "나/저",
    "pronunciation": "요",
    "duration": 16.75,
    "allVideoStart": 0.0,
    "allVideoEnd": 16.75,
    "segments": {
      "wordKo": { "start": 0.0, "end": 3.08, "duration": 3.08, "text": "나/저", "label": "한국어 단어" },
      "wordTarget": { "start": 3.08, "end": 6.16, "duration": 3.08, "text": "yo", "label": "대상어 단어" },
      "exampleKo": { "start": 6.16, "end": 10.16, "duration": 4.0, "text": "나 방금 도착했어.", "label": "한국어 예문" },
      "exampleTarget": { "start": 10.16, "end": 13.44, "duration": 3.28, "text": "Yo acabo de llegar.", "label": "대상어 예문" },
      "exampleTargetMan": { "start": 13.44, "end": 16.75, "duration": 3.31, "text": "Yo acabo de llegar.", "label": "대상어 예문(남)" }
    }
  }
]

ja_units = [
  {
    "unitId": "ja_001",
    "wordId": 1,
    "target": "私 / 僕 / 俺",
    "korean": "나/저",
    "pronunciation": "와타시 / 보쿠 / 오레",
    "duration": 19.112,
    "allVideoStart": 0.0,
    "allVideoEnd": 19.112,
    "segments": {
      "wordKo": { "start": 0.0, "end": 3.08, "duration": 3.08, "text": "나/저", "label": "한국어 단어" },
      "wordTarget": { "start": 3.08, "end": 7.08, "duration": 4.0, "text": "私 / 僕 / 俺", "label": "대상어 단어" },
      "exampleKo": { "start": 7.08, "end": 11.08, "duration": 4.0, "text": "나 방금 도착했어.", "label": "한국어 예문" },
      "exampleTarget": { "start": 11.08, "end": 15.08, "duration": 4.0, "text": "僕はさっき到着したよ。", "label": "대상어 예문" },
      "exampleTargetMan": { "start": 15.08, "end": 19.112, "duration": 4.032, "text": "僕はさっき到着したよ。", "label": "대상어 예문(남)" }
    }
  }
]

def make_obj(courseId, name, lang, youtubeId, units):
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

with open("src/data/es_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(make_obj("es_ko_300", "스페인어 300단어", "es", "fcC2vDupBZk", es_units), f, ensure_ascii=False, indent=2)

with open("src/data/ja_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(make_obj("ja_ko_300", "일본어 300단어", "ja", "21becC3mV8E", ja_units), f, ensure_ascii=False, indent=2)

print("ES and JA created cleanly")
