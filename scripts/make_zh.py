import json

raw_zh = """{
  "courseId": "zh_ko_300",
  "name": "중국어 300단어",
  "lang": "zh",
  "youtubeId": "2U8vhCMPujc",
  "unitCount": 300,
  "allVideoFile": "MobileZhKo300_all.mp4",
  "allVideoDuration": 5670.102,
  "segmentKeys": [
    "wordKo",
    "wordTarget",
    "exampleKo",
    "exampleTarget",
    "exampleTargetMan"
  ],
  "segmentGuide": {
    "wordKo": "한국어 단어",
    "wordTarget": "대상어 단어",
    "exampleKo": "한국어 예문(번역)",
    "exampleTarget": "대상어 예문(여)",
    "exampleTargetMan": "대상어 예문(남)"
  }
}"""

# We will fill units from prompt
data = json.loads(raw_zh)
# Write zh_ko_300.json
with open("/src/data/zh_ko_300.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("ZH course json initialized")
