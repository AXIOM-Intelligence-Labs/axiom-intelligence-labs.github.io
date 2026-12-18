steps = ["scan", "reconcile", "report"]
done = {"scan"}
for step in steps:
    if step not in done:
        print("resume", step)
        done.add(step)
print("remaining", len(set(steps) - done))
