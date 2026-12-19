import json

with open(r'C:\Users\amrin\.gemini\antigravity-ide\brain\6ff17a98-8848-416d-9502-70f158494bf1\.system_generated\logs\transcript_full.jsonl', 'r', encoding='utf-8') as f:
    for i, line in enumerate(f):
        if 'Okta Workflows is the secure' in line:
            item = json.loads(line)
            t = item.get('type')
            print(f'Match in line {i}, type={t}')
            # Let's see if we can extract the JSON array from this line
            content = str(item)
            pos = content.find('[{')
            if pos != -1:
                end = content.find('==Start of PDF==', pos)
                if end != -1:
                    raw = content[pos:end].strip()
                    # It might be in an object
                    print(f'Length of raw snippet: {len(raw)}')
