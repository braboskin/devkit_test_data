from pathlib import Path

path = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/src/pages/people/ui/PersonEditor.tsx")
text = path.read_text(encoding="utf-8")
start = text.index('      <form id="person-edit-form"')
end = text.index("</form>", start) + len("</form>")

form = '''      <form id="person-edit-form" onSubmit={(event) => void save(event)}>
        <Section>
          <SectionTitle>Информация</SectionTitle>
          <InfoColumns>
            <EditPhotoColumn>
              <Avatar
                name={person.name}
                src={
                  person.photo_ref
                    ? personPhotoSrc(person.id, person.photo_ref)
                    : null
                }
                size="lg"
              />
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={(file) => {
                  if (!file.type.startsWith('image/')) {
                    action.setError('Фото должно быть изображением.');
                    return false;
                  }
                  if (file.size > PHOTO_MAX_BYTES) {
                    action.setError('Фото больше 10 МБ.');
                    return false;
                  }
                  void uploadPhoto(file);
                  return false;
                }}
              >
                <Button variant="secondary">Загрузить фото</Button>
              </Upload>
              <TextField
                label="Имя"
                id="person-edit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={200}
              />
              <TextField
                label="Роль"
                id="person-edit-relation"
                value={relation}
                onChange={(event) => setRelation(event.target.value)}
                maxLength={64}
              />
            </EditPhotoColumn>

            <EditFieldsColumn>
              <TextAreaField
                label="Контакты (ключ: значение, по одному в строке)"
                id="person-edit-contacts"
                value={contactsText}
                onChange={(event) => setContactsText(event.target.value)}
                rows={4}
                maxLength={2000}
              />
              <TextField
                label="Интересы через запятую"
                id="person-edit-tags"
                value={tagsText}
                onChange={(event) => setTagsText(event.target.value)}
                maxLength={200}
              />
              <TextField
                label="Важные даты"
                id="person-edit-birth"
                type="date"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
              />
              <Field>
                <FieldLabel>Сферы</FieldLabel>
                <Select<number[]>
                  mode="multiple"
                  allowClear
                  maxTagCount="responsive"
                  placeholder="Выберите сферы"
                  value={sphereIds}
                  onChange={(values) => setSphereIds(values)}
                  options={spheres.map((sphere) => ({
                    value: sphere.id,
                    label: sphere.name,
                  }))}
                />
              </Field>
              <Field>
                <FieldLabel>Проекты</FieldLabel>
                <Select<number[]>
                  mode="multiple"
                  allowClear
                  maxTagCount="responsive"
                  placeholder="Выберите проекты"
                  value={projectIds}
                  onChange={(values) => setProjectIds(values)}
                  options={projects.map((project) => ({
                    value: project.id,
                    label: project.name,
                  }))}
                />
              </Field>
            </EditFieldsColumn>
          </InfoColumns>

          <TextAreaField
            label="Заметки"
            id="person-edit-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
            maxLength={2000}
          />
        </Section>

        <Section>
          <SectionTitle>Связи</SectionTitle>
          <div>
            <SubTitle>События</SubTitle>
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
          </div>
          <div>
            <SubTitle>Задачи</SubTitle>
            {(relations.tasks ?? []).length === 0 ? (
              <Empty>Нет задач.</Empty>
            ) : (
              <ReadList>
                {relations.tasks.map((item) => {
                  const status =
                    TASK_STATUS[item.status] ?? {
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
          </div>
        </Section>
      </form>'''

path.write_text(text[:start] + form + text[end:], encoding="utf-8")
print("form replaced")
