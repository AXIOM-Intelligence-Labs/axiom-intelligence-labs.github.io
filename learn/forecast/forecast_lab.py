from statistics import mean

tickets = [12, 18, 15, 15, 21, 15]
last, rolling = [], []
for i in range(3, len(tickets)):
    past = tickets[i-3:i]
    actual = tickets[i]
    last.append(abs(actual - past[-1]))
    rolling.append(abs(actual - mean(past)))
print(round(mean(last), 2), round(mean(rolling), 2))
