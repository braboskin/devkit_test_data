from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/pages/people/ui/People.tsx")
text = path.read_text(encoding="utf-8")
start = text.index("      <Stack>\n", text.index("  return (\n    <PageFrame>"))
end = text.index("      </Stack>\n", start) + len("      </Stack>")

block = '''      <Stack>
        <PeopleSummary>
          {list.length} человек · дней рождения на этой неделе: {birthdays} · с
          заметками: {notesCount}
        </PeopleSummary>
        <PeopleToolbar>
          <Chips>
            <Chip
              $active={relationFilter === null}
              onClick={() => setRelationFilter(null)}
            >
              Все {list.length}
            </Chip>
            {relationOptions.map(([relation, count]) => (
              <Chip
                key={relation}
                $active={relationFilter === relation}
                onClick={() => setRelationFilter(relation)}
              >
                {relation} {count}
              </Chip>
            ))}
          </Chips>
          <SearchForm onSubmit={(event) => void search(event)}>
            <Search size={15} aria-hidden="true" />
            <SearchInput
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Найти человека..."
              aria-label="Найти человека"
              maxLength={200}
            />
          </SearchForm>
        </PeopleToolbar>

        {people.loading && people.data === null ? <Loading /> : null}
        {!people.loading && visible.length === 0 ? (
          <Empty>
            Никого не найдено. Измените запрос или добавьте человека.
          </Empty>
        ) : null}
        {visible.length > 0 ? (
          <PeopleGrid>
            {visible.map((person) => (
              <li key={person.id}>
                <PersonCardLink to={`/people/${person.id}`}>
                  <PersonCover style={{ background: coverBackground(person.id) }}>
                    {birthdayThisWeek(person.birth_date, today) ? (
                      <BirthdayDot aria-label="День рождения на этой неделе" />
                    ) : null}
                  </PersonCover>
                  <PersonBody>
                    <PersonRole>
                      {person.relation ?? person.tags[0] ?? 'контакт'}
                    </PersonRole>
                    <PersonName>{person.name}</PersonName>
                    <PersonMeta>
                      <span>{formatBirthShort(person.birth_date)}</span>
                      <span>
                        {Object.keys(person.contacts ?? {}).length} контактов
                      </span>
                    </PersonMeta>
                  </PersonBody>
                </PersonCardLink>
              </li>
            ))}
          </PeopleGrid>
        ) : null}
      </Stack>'''

path.write_text(text[:start] + block + text[end:], encoding="utf-8")
print("replaced", start, end)
