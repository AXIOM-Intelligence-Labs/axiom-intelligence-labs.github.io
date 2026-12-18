import ast

source = "def ship(zone, express=False): pass"
function = ast.parse(source).body[0]
note = "Confirm delivery windows locally."
guide = ["ship(zone)", note]
preview = guide.copy()
preview[0] = f"ship({ast.unparse(function.args)})"
print(*preview, sep="\n")
assert guide[0] == "ship(zone)"
