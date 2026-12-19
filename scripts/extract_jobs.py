import json
import os

transcript_path = r'C:\Users\amrin\.gemini\antigravity-ide\brain\6ff17a98-8848-416d-9502-70f158494bf1\.system_generated\logs\transcript_full.jsonl'
os.makedirs('data', exist_ok=True)

with open(transcript_path, 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        data = json.loads(line)
        content = str(data.get('content', ''))
        if '4452224060' in content:
            print(f"Match found in line {i}")
            pos = content.find('4452224060')
            start = content.rfind('[', 0, pos)
            end = content.find('==Start of PDF==', pos)
            if end == -1:
                end = content.rfind(']') + 1
            raw = content[start:end].strip()
            # If raw ends with characters before ], trim to last ]
            last_bracket = raw.rfind(']')
            if last_bracket != -1:
                raw = raw[:last_bracket+1]
            parsed = json.loads(raw)
            print(f"Successfully parsed {len(parsed)} jobs!")
            with open('data/linkedin_scraped_jobs.json', 'w', encoding='utf-8') as out:
                json.dump(parsed, out, indent=2, ensure_ascii=False)
            print("Successfully written to data/linkedin_scraped_jobs.json")
            break
