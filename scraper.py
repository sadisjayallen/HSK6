import json
import requests
from bs4 import BeautifulSoup

URL = "https://mandarinbean.com/hsk-6-vocabulary-list/"

headers = {
    "User-Agent": "Mozilla/5.0"
}

response = requests.get(URL, headers=headers, timeout=20)
response.raise_for_status()

soup = BeautifulSoup(response.text, "lxml")

cards = []

for row in soup.select("table tr"):
    cells = [cell.get_text(" ", strip=True) for cell in row.find_all(["td", "th"])]

    if len(cells) < 4:
        continue

    # Expected columns are usually: No., Word, Pinyin, Translation
    if cells[0].lower() in ["no.", "no", "number"]:
        continue

    try:
        number = int(cells[0])
    except ValueError:
        continue

    cards.append({
        "number": number,
        "word": cells[1],
        "pinyin": cells[2],
        "translation": cells[3],
    })

with open("hsk6_vocab.json", "w", encoding="utf-8") as f:
    json.dump(cards, f, ensure_ascii=False, indent=2)

print(f"Saved {len(cards)} cards to hsk6_vocab.json")