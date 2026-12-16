import json
import os

os.makedirs("/src/data", exist_ok=True)

# Helper function to create course data
def build_course(course_id, name, lang, youtube_id, units_data):
    obj = {
        "courseId": course_id,
        "name": name,
        "lang": lang,
        "youtubeId": youtube_id,
        "unitCount": len(units_data),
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
        },
        "units": units_data
    }
    with open(f"/src/data/{course_id}.json", "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)
    print(f"Created /src/data/{course_id}.json with {len(units_data)} units.")

