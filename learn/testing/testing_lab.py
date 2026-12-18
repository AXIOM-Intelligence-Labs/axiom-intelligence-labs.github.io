def refund(paid, fee=0):
    return paid + fee

for fee, expected in [(0, 900), (75, 825)]:
    actual = refund(900, fee)
    status = "PASS" if actual == expected else "FAIL"
    print(status, actual, expected)
