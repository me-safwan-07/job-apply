import urllib.request
import json

endpoints = [
    'http://localhost:3000',
    'http://localhost:3000/dashboard',
    'http://localhost:3000/jobs',
    'http://localhost:3000/applications',
    'http://localhost:3000/emails',
    'http://localhost:3000/resume',
    'http://localhost:3000/profile',
    'http://localhost:3000/imports',
    'http://localhost:3000/analytics',
    'http://localhost:3000/admin',
    'http://localhost:3000/api/dashboard',
    'http://localhost:3000/api/jobs?limit=5',
    'http://localhost:3000/api/jobs/4452224060',
    'http://localhost:3000/api/admin/metrics'
]

print("Verifying JobPilot AI HTTP Endpoints:\n")
for ep in endpoints:
    try:
        req = urllib.request.urlopen(ep, timeout=10)
        print(f"  [200 OK] {ep}")
    except Exception as e:
        print(f"  [ERROR]  {ep} -> {e}")

# Check specific job payload
try:
    res = urllib.request.urlopen('http://localhost:3000/api/jobs/4452224060')
    data = json.loads(res.read().decode('utf-8'))
    j = data.get('job', {})
    print(f"\nTarget Verification: {j.get('title')} at {j.get('companyName')} (ID: {j.get('id')})")
    print(f"Preserved rawData keys: {list(j.get('rawData', {}).keys())[:8]}... (total {len(j.get('rawData', {}))} keys)")
except Exception as e:
    print(f"Detail error: {e}")
