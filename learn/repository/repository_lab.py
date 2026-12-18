import ast

screens = {
    "pickup.py": "from shipping import quote",
    "returns.py": "from stock import reserve",
}
for name, source in screens.items():
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.ImportFrom):
            if node.module == "shipping":
                print(name)
