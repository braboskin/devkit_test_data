            <Layout>
              <Stack>
                <Card>
                  <CardTitle>Описание</CardTitle>
                  <Description>
                    {item.description ?? 'Описание не заполнено.'}
                  </Description>
                </Card>

                <Card>
                  <CardTitle>Свойства</CardTitle>
                  <Kv>
                    <dt>ID</dt>
                    <dd>#{item.id}</dd>
                    <dt>Статус</dt>
                    <dd>{status?.label}</dd>
                    <dt>Приоритет</dt>
                    <dd>{priority?.label}</dd>
                    <dt>Проект</dt>
                    <dd>
                      {projectName && item.project_id ? (
                        <Link to={`/projects/${item.project_id}`}>
                          {projectName}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </dd>
                    <dt>Сфера</dt>
                    <dd>
                      {sphereName && item.sphere_id ? (
                        <Link to={`/spheres/${item.sphere_id}`}>
                          {sphereName}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </dd>
                    <dt>Родитель</dt>
                    <dd>
                      {item.parent_id ? (
                        <Link to={`/tasks/${item.parent_id}`}>
                          #{item.parent_id}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </dd>
                    <dt>Повторение</dt>
                    <dd>{rruleSummary(item.rrule)}</dd>
                    <dt>Теги</dt>
                    <dd>
                      {item.tags.length === 0 ? (
                        '—'
                      ) : (
                        <Badges>
                          {item.tags.map((tag) => (
                            <Badge key={tag} label={tag} tone="neutral" />
                          ))}
                        </Badges>
                      )}
                    </dd>
                    <dt>Создана</dt>
                    <dd>{dateTimeLabel(item.created_at)}</dd>
                    <dt>Обновлена</dt>
                    <dd>{dateTimeLabel(item.updated_at)}</dd>
                  </Kv>
                </Card>
              </Stack>

              <Stack>
                <Card>
                  <CardTitle>Даты и прогресс</CardTitle>
                  <Dates>
                    <DateBox>
                      <span>Начало</span>
                      <b>{dateTimeLabel(item.start_at)}</b>
                    </DateBox>
                    <DateBox>
                      <span>Срок</span>
                      <b className={isOverdue(item) ? 'overdue' : undefined}>
                        {dateTimeLabel(item.due_at)}
                      </b>
                    </DateBox>
                  </Dates>
                  <ProgressRow>
                    <Progress
                      percent={item.progress ?? 0}
                      showInfo={false}
                      strokeColor="var(--accent)"
                      trailColor="var(--hover)"
                      aria-label={`Прогресс задачи ${item.title}`}
                    />
                    <b>{item.progress ?? 0}%</b>
                  </ProgressRow>
                </Card>

                <Card>
                  <CardTitle>Блокируется</CardTitle>
                  {item.blocked_by.length === 0 ? (
                    <EmptyNote>Ничем не заблокирована.</EmptyNote>
                  ) : (
                    <List>
                      {item.blocked_by.map((blocker) => {
                        const meta = statusMeta(blocker.status);
                        return (
                          <ListRow key={blocker.id}>
                            <Badge label={meta.label} tone={meta.tone} />
                            <ListTitle>
                              <Link to={`/tasks/${blocker.id}`}>
                                {blocker.title}
                              </Link>
                            </ListTitle>
                            <span style={{ color: 'var(--faint)' }}>
                              #{blocker.id}
                            </span>
                          </ListRow>
                        );
                      })}
                    </List>
                  )}
                </Card>

                <Card>
                  <CardTitle>Подзадачи</CardTitle>
                  {item.subtasks.length === 0 ? (
                    <EmptyNote>Подзадач нет.</EmptyNote>
                  ) : (
                    <List>
                      {item.subtasks.map((subtask) => {
                        const meta = statusMeta(subtask.status);
                        return (
                          <ListRow key={subtask.id}>
                            <Badge label={meta.label} tone={meta.tone} />
                            <ListTitle>
                              <Link to={`/tasks/${subtask.id}`}>
                                {subtask.title}
                              </Link>
                            </ListTitle>
                            <span style={{ color: 'var(--faint)' }}>
                              #{subtask.id}
                            </span>
                          </ListRow>
                        );
                      })}
                    </List>
                  )}
                </Card>

                <Card>
                  <CardTitle>Люди</CardTitle>
                  {item.people.length === 0 ? (
                    <EmptyNote>Связанных людей нет.</EmptyNote>
                  ) : (
                    <List>
                      {item.people.map((link) => (
                        <PersonRow key={link.person_id}>
                          <Avatar>{link.name.slice(0, 1).toUpperCase()}</Avatar>
                          <PersonInfo>
                            {link.name}
                            <span>{link.role ?? 'участник'}</span>
                          </PersonInfo>
                          <Button
                            variant="ghost"
                            disabled={busy}
                            onClick={() => void removePerson(link.person_id)}
                          >
                            Отвязать
                          </Button>
                        </PersonRow>
                      ))}
                    </List>
                  )}
                  <PeopleForm onSubmit={(event) => void addPerson(event)}>
                    <SelectField
                      label="Человек"
                      name="person_id"
                      placeholder="Выберите человека"
                      options={(people.data ?? []).map((person) => ({
                        value: person.id,
                        label: person.name,
                      }))}
                    />
                    <TextField label="Роль" name="role" maxLength={64} />
                    <Button variant="primary" htmlType="submit" disabled={busy}>
                      Связать
                    </Button>
                  </PeopleForm>
                </Card>
              </Stack>
            </Layout>
