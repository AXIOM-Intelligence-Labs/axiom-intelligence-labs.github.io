rows = [("A", 90), ("B", -4),
        ("A", 80), ("C", None)]
seen = set()
for i, (parcel, grams) in enumerate(rows, 1):
    if parcel in seen:
        print(i, "duplicate")
    if grams is None:
        print(i, "missing")
    elif grams < 0:
        print(i, "negative")
    seen.add(parcel)
