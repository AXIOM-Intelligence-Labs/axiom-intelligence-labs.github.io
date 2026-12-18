links = {
    "sku": [("daily", "observed")],
    "daily": [("Sales", "observed"),
              ("Margin", "inferred")],
}
for table, first in links["sku"]:
    for report, last in links[table]:
        print(report, first, last)
