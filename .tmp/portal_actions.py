from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/pages/people/ui/PersonEditor.tsx")
text = path.read_text(encoding="utf-8")
start = text.index("      <Actions>")
end = text.index("</Actions>", start) + len("</Actions>")
actions = text[start:end]
indented = "\n".join("            " + line.strip() for line in actions.splitlines())
portal = (
    "      {footerNode\n"
    "        ? createPortal(\n"
    f"{indented},\n"
    "            footerNode,\n"
    "          )\n"
    "        : null}"
)
path.write_text(text[:start] + portal + text[end:], encoding="utf-8")
print("portal")
