from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/shared/ui/EntityFiles.tsx")
text = path.read_text(encoding="utf-8")

text = text.replace(
    "      <Group>Изображения</Group>\n",
    "      {only !== 'documents' ? (\n        <>\n          <Group>Изображения</Group>\n",
    1,
)
text = text.replace(
    "\n      <Group>Документы</Group>\n",
    "\n        </>\n      ) : null}\n\n      {only !== 'images' ? (\n        <>\n          <Group>Документы</Group>\n",
    1,
)
text = text.replace(
    "      )}\n\n      <Modal\n        open={imageIndex !== null}",
    "      )}\n        </>\n      ) : null}\n\n      <Modal\n        open={imageIndex !== null}",
    1,
)
path.write_text(text, encoding="utf-8")
print("ok")
