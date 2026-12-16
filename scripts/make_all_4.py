import json
import os

# We will write the complete units for each language
courses_meta = [
    {
        "courseId": "vi_ko_300",
        "name": "남부 베트남어 300단어",
        "lang": "vi",
        "youtubeId": "CI4IifjQJbk",
        "file": "/src/data/vi_ko_300.json"
    },
    {
        "courseId": "ja_ko_300",
        "name": "일본어 300단어",
        "lang": "ja",
        "youtubeId": "21becC3mV8E",
        "file": "/src/data/ja_ko_300.json"
    },
    {
        "courseId": "es_ko_300",
        "name": "스페인어 300단어",
        "lang": "es",
        "youtubeId": "fcC2vDupBZk",
        "file": "/src/data/es_ko_300.json"
    },
    {
        "courseId": "zh_ko_300",
        "name": "중국어 300단어",
        "lang": "zh",
        "youtubeId": "2U8vhCMPujc",
        "file": "/src/data/zh_ko_300.json"
    }
]

print("Meta defined")
