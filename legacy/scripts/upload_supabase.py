import json
from supabase import create_client

URL = "https://YOUR_PROJECT_ID.supabase.co"
KEY = "YOUR_SERVICE_ROLE_KEY"

sb = create_client(URL, KEY)

for tbl, fn in [
    ("grammar_n1", "grammar_n1.json"),
    ("grammar_n1_quiz", "grammar_n1_quiz.json"),
    ("grammar_n1_reading", "grammar_n1_reading.json"),
]:
    data = json.load(open(fn, "r", encoding="utf-8"))
    sb.table(tbl).upsert(data).execute()
    print(f"Da day {len(data)} dong vao {tbl}")