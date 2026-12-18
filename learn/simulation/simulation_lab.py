service = 12
for arrival in [6, 9]:
    if arrival >= service:
        print("No steady state")
        continue
    hours = arrival / (service * (service - arrival))
    print(arrival, "jobs/h", 60 * hours, "min")
