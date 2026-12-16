import json
import os

os.makedirs('/src/data', exist_ok=True)

# Helper to save json
def save_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

print("Generator ready")
