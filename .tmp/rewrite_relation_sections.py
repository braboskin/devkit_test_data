from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/pages/people/ui/PersonEditor.tsx")
text = path.read_text(encoding="utf-8")
title = text.index("<SectionTitle>Связи</SectionTitle>")
start = text.rfind("<Section>", 0, title)
end = text.index("</Section>", title) + len("</Section>")

block = '''        <Section>
          <SectionTitle>События</SectionTitle>
          {(relations.events ?? []).length === 0 ? (
            <Empty>Нет событий.</Empty>
          ) : (
            <ReadList>
              {relations.events.map((item) => {
                const date = eventDate(item.start_at);
                return (
                  <ReadItem key={`e-${item.id}`}>
                    <ReadDate>
                      <b>{date.day}</b>
                      <small>{date.month}</small>
                    </ReadDate>
                    <ReadBody>
                      <b>{item.title}</b>
                      <span>
                        {formatDateTime(item.start_at)}
                        {item.role ? ` · ${item.role}` : ''}
                      </span>
                    </ReadBody>
                  </ReadItem>
                );
              })}
            </ReadList>
          )}
        </Section>

        <Section>
          <SectionTitle>Задачи</SectionTitle>
          {(relations.tasks ?? []).length === 0 ? (
            <Empty>Нет задач.</Empty>
          ) : (
            <ReadList>
              {relations.tasks.map((item) => {
                const status = TASK_STATUS[item.status] ?? {
                  label: item.status,
                  tone: 'neutral' as Tone,
                };
                return (
                  <ReadItem key={`t-${item.id}`}>
                    <ReadBody>
                      <b>{item.title}</b>
                      {item.role ? <span>{item.role}</span> : null}
                    </ReadBody>
                    <Badge label={status.label} tone={status.tone} />
                  </ReadItem>
                );
              })}
            </ReadList>
          )}
        </Section>'''

path.write_text(text[:start] + block + text[end:], encoding="utf-8")
print("sections replaced")
