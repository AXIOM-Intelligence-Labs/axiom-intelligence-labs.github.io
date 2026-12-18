revisions = [
    (1, 30, True, {"support"}),
    (2, 60, False, {"support"}),
]
visible = [(v, days) for v, days, ok, roles
           in revisions if ok and "support" in roles]
if visible:
    print(max(visible)[1], "days")
else:
    print("No visible policy")
