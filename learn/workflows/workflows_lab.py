recipes = {
    1: ["build", "review"],
    2: ["build", "review", "export"],
}
history = [1, 2]
history.append(1)
print("history", history)
print("active", *recipes[history[-1]])
