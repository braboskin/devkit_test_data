from pathlib import Path

root = Path(r"X:/devkit_projects/projects/atlas/repo/atlas/web/e2e")

# shell: knowledge index was removed; files remain
p = root / "shell.spec.ts"
t = p.read_text(encoding="utf-8")
t = t.replace("Индекс знаний", "Файлы")
p.write_text(t, encoding="utf-8")

# modals
p = root / "modals.spec.ts"
t = p.read_text(encoding="utf-8")
t = t.replace("getByRole('button', { name: 'Сфера' })", "getByRole('button', { name: 'Добавить сферу' })")
person_old = """test('человек создаётся в модалке, карточка открывается модалкой', async ({
  page,
}) => {
  await page.goto('/people');
  const create = page.getByRole('button', { name: 'Человек' });
  await create.click();
  const createDialog = page.getByRole('dialog', { name: 'Новый человек' });
  await expect(createDialog).toBeVisible();
  await createDialog.getByLabel('Имя').fill('Боб');
  await createDialog.getByRole('button', { name: 'Добавить' }).click();
  await expect(createDialog).toBeHidden();

  const person = page.getByRole('button', { name: /Алиса/ });
  await person.click();
  const card = page.getByRole('dialog', { name: 'Карточка человека' });
  await expect(card).toBeVisible();
  await expect(card.getByText('Алиса')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(card).toBeHidden();
  await expect(person).toBeFocused();
});"""
person_new = """test('человек создаётся в модалке, карточка открывается страницей', async ({
  page,
}) => {
  await page.goto('/people');
  const create = page.getByRole('button', { name: 'Человек' });
  await create.click();
  const createDialog = page.getByRole('dialog', { name: 'Новый человек' });
  await expect(createDialog).toBeVisible();
  await createDialog.getByLabel('Имя').fill('Боб');
  await createDialog.getByRole('button', { name: 'Добавить' }).click();
  await expect(createDialog).toBeHidden();

  const person = page.getByRole('link', { name: /Алиса/ });
  await person.click();
  await expect(page).toHaveURL(/\\/people\\/1$/);
  await expect(page.getByRole('heading', { name: 'Контакт' })).toBeVisible();
  await expect(page.getByText('Алиса')).toBeVisible();
});"""
if person_old not in t:
    print("person block not found")
t = t.replace(person_old, person_new)

task_old = """test('задача создаётся и открывается на странице', async ({ page }) => {
  await page.goto('/tasks');
  const create = page.getByRole('button', { name: 'Новая задача' });
  await expect(create).toBeVisible();
  await create.click();
  const dialog = page.getByRole('dialog', { name: 'Новая задача' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Название').fill('Новая задача');
  await dialog.getByRole('button', { name: 'Создать задачу' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Тестовая задача' }).click();
  await expect(page).toHaveURL(/\\/tasks\\/1$/);
  await expect(
    page.getByRole('heading', { name: 'Тестовая задача' }),
  ).toBeVisible();
});"""
task_new = """test('задача создаётся и открывается на странице', async ({ page }) => {
  await page.goto('/projects/1');
  const create = page.getByRole('button', { name: 'Добавить задачу' });
  await expect(create).toBeVisible();
  await create.click();
  const dialog = page.getByRole('dialog', { name: 'Новая задача' });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Название').fill('Новая задача');
  await dialog.getByRole('button', { name: 'Создать задачу' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('link', { name: 'Тестовая задача' }).click();
  await expect(page).toHaveURL(/\\/tasks\\/1$/);
  await expect(
    page.getByRole('heading', { name: 'Тестовая задача' }),
  ).toBeVisible();
});"""
if task_old not in t:
    print("task block not found")
t = t.replace(task_old, task_new)
p.write_text(t, encoding="utf-8")

# rrule
p = root / "rrule.spec.ts"
t = p.read_text(encoding="utf-8")
t = t.replace("  await page.goto('/tasks');\n  await page.getByRole('button', { name: 'Новая задача' }).click();", "  await page.goto('/projects/1');\n  await page.getByRole('button', { name: 'Добавить задачу' }).click();")
t = t.replace("  await page.goto('/tasks');\n  await page.getByRole('button', { name: 'Тестовая задача' }).click();", "  await page.goto('/tasks/1');")
p.write_text(t, encoding="utf-8")

# task page delete target
p = root / "task-page.spec.ts"
t = p.read_text(encoding="utf-8")
t = t.replace("await expect(page).toHaveURL(/\\/tasks$/);", "await expect(page).toHaveURL(/\\/projects\\/1$/);")
p.write_text(t, encoding="utf-8")

# a11y
p = root / "a11y.spec.ts"
t = p.read_text(encoding="utf-8")
t = t.replace("  { path: '/tasks', name: 'Задачи' },\n", "")
t = t.replace("  await page.goto('/tasks');\n  await page.getByRole('button', { name: 'Новая задача' }).click();\n  const dialog = page.getByRole('dialog', { name: 'Новая задача' });", "  await page.goto('/projects/1');\n  await page.getByRole('button', { name: 'Добавить задачу' }).click();\n  const dialog = page.getByRole('dialog', { name: 'Новая задача' });")
p.write_text(t, encoding="utf-8")

print("e2e updated")
