lines = [
    "Rotate logs weekly",
    "Rotate key monthly",
    "Confirm key owner",
]
query = {"rotate", "key"}
def matches(line):
    return len(query & set(line.lower().split()))

index = max(range(len(lines)),
            key=lambda i: matches(lines[i]))
print(index + 1, lines[index])
