spans = [
    ("checkout", "failed", 80),
    ("checkout", "ok", 20),
]
total = failed = 0
for parent, status, ms in spans:
    if parent == "checkout":
        total += ms
        if status == "failed":
            failed += ms
print(failed, "of", total, "ms")
