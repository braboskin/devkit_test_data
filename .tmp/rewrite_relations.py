from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/pages/people/ui/PersonEditor.tsx")
text = path.read_text(encoding="utf-8")
title = text.index("          <SectionTitle>Связи</SectionTitle>")
start = text.rfind("        <Section>", 0, title)
end = text.index("</Section>", title) + len("</Section>")

block = '''        <Section>
          <SectionTitle>Связи</SectionTitle>
          <SubTitle>Только просмотр</SubTitle>
          {relations ? (
            <>
              <div>
                <SubTitle>События</SubTitle>
                {(relations.events ?? []).length === 0 ? (
                  <Empty>Нет событий.</Empty>
                ) : (
                  <ReadList>
                    {relations.events.map((item) => (
                      <ReadItem key={`e-${item.id}`}>
                        <b>{item.title}</b>
                        <span>
                          {formatDateTime(item.start_at)}
                          {item.role ? ` · ${item.role}` : ''}
                        </span>
                      </ReadItem>
                    ))}
                  </ReadList>
                )}
              </div>
              <div>
                <SubTitle>Задачи</SubTitle>
                {(relations.tasks ?? []).length === 0 ? (
                  <Empty>Нет задач.</Empty>
                ) : (
                  <ReadList>
                    {relations.tasks.map((item) => (
                      <ReadItem key={`t-${item.id}`}>
                        <b>{item.title}</b>
                        <span>
                          {item.status}
                          {item.role ? ` · ${item.role}` : ''}
                        </span>
                      </ReadItem>
                    ))}
                  </ReadList>
                )}
              </div>
            </>
          ) : (
            <Empty>Загрузка связей…</Empty>
          )}
        </Section>'''

path.write_text(text[:start] + block + text[end:], encoding="utf-8")
print("replaced")
