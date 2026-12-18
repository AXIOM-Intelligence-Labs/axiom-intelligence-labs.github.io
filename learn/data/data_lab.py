import csv

rows = csv.reader(["night,4", "day,9",
                   "night,", "night,3"])
seen, gaps = {}, 0
for i, (shift, hours) in enumerate(rows, 1):
    if shift == "night":
        if hours:
            seen[i] = int(hours)
        else:
            gaps += 1
print(list(seen), sum(seen.values()), "hours")
print(gaps, "missing")
