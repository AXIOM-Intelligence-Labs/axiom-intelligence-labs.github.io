from statistics import mean, median

train = [5, 6, 28]
later = [5, 7]
for rule in (mean, median):
    guess = rule(train)
    errors = [abs(x - guess) for x in later]
    print(rule.__name__, mean(errors))
