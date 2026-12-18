records = [
    ("doi:10.0000/CELL", "abstract"),
    ("10.0000/cell", "abstract"),
    ("10.0000/lab", "blocked"),
]
sources, readable = set(), set()
for raw, access in records:
    key = raw.lower().removeprefix("doi:")
    sources.add(key)
    if access in {"abstract", "full text"}:
        readable.add(key)
print(len(sources), "sources")
print(len(readable), "readable")
