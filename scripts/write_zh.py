import json

# Chinese full course
zh_units_data = [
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
]

# We will load the full JSON file
