import json
import os

# Helper to load and save
def save_course(course_id, name, lang, youtube_id, units):
    course_obj = {
        "courseId": course_id,
        "name": name,
        "lang": lang,
        "youtubeId": youtube_id,
        "unitCount": len(units),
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
        "units": units
    }
    path = f"/src/data/{course_id}.json"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(course_obj, f, ensure_ascii=False, indent=2)
    print(f"Saved {path} with {len(units)} units.")

