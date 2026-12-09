"""Generate 100 fictional DEMO reviews for previewing the review browser.

These are design placeholders only. They are shown solely inside the Shopify
theme editor (request.design_mode), are badged DEMO, use "Demo reviewer #n"
instead of names, and are never published to customers or structured data.
Never import them into a reviews app.

Usage: python3 tools/generate_demo_reviews.py > shopify-theme/assets/demo-reviews.json
"""
import json
import random
from datetime import date, timedelta

random.seed(20261209)  # reproducible

# Rating mix for the demo (sums to 100)
MIX = {5: 61, 4: 22, 3: 9, 2: 5, 1: 3}

TEXT = {
    5: [
        ("Exactly as previewed", "The engraving came out just like the preview. Clean lettering, centred, and the polished disc catches the light."),
        ("A gift that landed", "Bought this for my sister's birthday with her initials on the front. She has not taken it off."),
        ("Lovely everyday piece", "Small enough to wear every day, and the mirror finish looks far more expensive than it was."),
        ("Perfect date engraving", "We engraved our wedding date on the back. Crisp numbers and easy to read."),
        ("Beautiful finish", "The gold tone is warm and even. Chain feels sturdy and the clasp is easy to use."),
        ("Worth the wait", "Took a few weeks to arrive, but it is clearly made to order and the result is lovely."),
    ],
    4: [
        ("Really pretty", "Love the necklace. The engraving is slightly smaller than I imagined, but it reads clearly."),
        ("Nice quality", "Great finish and a good chain. Delivery took a little longer than I hoped."),
        ("Happy with it", "The script lettering looks elegant. Would have liked a gift box included."),
        ("Good gift", "Looks lovely on. The polished surface does show fingerprints, so I keep a cloth handy."),
    ],
    3: [
        ("Nice but small", "Pretty necklace, but the pendant is smaller than I expected. Check the 20 mm size first."),
        ("Okay overall", "The engraving is fine but lighter than in the photos. Still a nice everyday piece."),
        ("Slow delivery", "The necklace itself is good. It took nearly four weeks to arrive."),
    ],
    2: [
        ("Not quite what I hoped", "The lettering style was different from what I chose in the preview."),
        ("Light engraving", "The engraving is quite faint and hard to read in some light."),
    ],
    1: [
        ("Arrived late", "Missed the birthday it was meant for. The necklace is fine but it came too late."),
        ("Disappointed", "Chain tangled badly in transit and the clasp was stiff."),
    ],
}
FINISHES = ["Silver", "Gold", "Rose gold"]
START = date(2026, 6, 1)
END = date(2026, 12, 8)

ratings = [r for r, n in MIX.items() for _ in range(n)]
random.shuffle(ratings)
span = (END - START).days

reviews = []
for i, rating in enumerate(ratings, start=1):
    title, body = random.choice(TEXT[rating])
    reviews.append({
        "id": i,
        "demo": True,
        "author": f"Demo reviewer #{i}",
        "rating": rating,
        "title": title,
        "body": body,
        "finish": random.choice(FINISHES),
        "date": (START + timedelta(days=random.randint(0, span))).isoformat(),
    })

print(json.dumps({"notice": "FICTIONAL DEMO REVIEWS - preview only, never shown to customers", "reviews": reviews}, ensure_ascii=False, indent=1))
