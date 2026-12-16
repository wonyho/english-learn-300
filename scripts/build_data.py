import json

# Chinese units
zh_units = [
  {
    "unitId": "zh_001",
    "wordId": 1,
    "target": "我 (wǒ)",
    "korean": "나/저",
    "pronunciation": "워",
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
  },
  {
    "unitId": "zh_002",
    "wordId": 2,
    "target": "你 (nǐ) / 您 (nín)",
    "korean": "너/당신",
    "pronunciation": "니 / 닌",
    "duration": 15.417,
    "allVideoStart": 16.333,
    "allVideoEnd": 31.75,
    "segments": {
      "wordKo": { "start": 0.0, "end": 3.08, "duration": 3.08, "text": "너/당신", "label": "한국어 단어" },
      "wordTarget": { "start": 3.08, "end": 6.16, "duration": 3.08, "text": "你 (nǐ) / 您 (nín)", "label": "대상어 단어" },
      "exampleKo": { "start": 6.16, "end": 9.24, "duration": 3.08, "text": "너 어디 가?", "label": "한국어 예문" },
      "exampleTarget": { "start": 9.24, "end": 12.32, "duration": 3.08, "text": "你去哪儿？", "label": "대상어 예문" },
      "exampleTargetMan": { "start": 12.32, "end": 15.417, "duration": 3.097, "text": "你去哪儿？", "label": "대상어 예문(남)" }
    }
  }
]

def make_course(courseId, name, lang, youtubeId, units):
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

with open("/src/data/zh_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(make_course("zh_ko_300", "중국어 300단어", "zh", "2U8vhCMPujc", zh_units), f, ensure_ascii=False, indent=2)

print("ZH created")
