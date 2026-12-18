proposals = [
    ("CSV", 90, 60, True),
    ("Binary", 60, 90, True),
    ("Raw", 99, 99, False),
]
scores = {}
for name, clarity, speed, allowed in proposals:
    if allowed:
        scores[name] = (2 * clarity + speed) / 3
winner = max(scores, key=scores.get)
print(winner, scores[winner])
