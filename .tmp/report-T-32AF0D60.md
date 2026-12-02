## Что сделано

- Иконки сайта (favicon) и PWA заменены на монохромный знак «две вершины с
  подошвой» — выбор владельца, вариант `1-two-peaks` из
  `repo/atlas/web/.tmp/mountains/sheet.png`. Белые линии `#EEF1F5` на почти
  чёрном фоне `#07080a`, без акцента и без текста.
- Работа — в ветке `devkit/T-32AF0D60` отдельного worktree
  `worktrees/T-32AF0D60` от `main` (`ebde1db1`): в общем checkout
  `repo/atlas` параллельно идёт `T-C567D53C` с незакоммиченными правками, его
  не трогали. `web/node_modules` подключён junction-ом к общему checkout.
- Коммит `7b8119a4a1425c245ba24f079e7984e1345b62e3`, изменены только два PNG.
  Пути иконок в `web/index.html`, `web/public/manifest.webmanifest` и
  `web/public/sw.js` не менялись — favicon, apple-touch-icon, PWA-иконки и
  иконка уведомлений берут эти же файлы.
- План: `plans/T-32AF0D60/v2.md`, утверждён владельцем (planVersion 2).

## Изменения

`git show --stat 7b8119a4` (worktree `worktrees/T-32AF0D60`):

```
 web/public/icons/icon-192.png | Bin 1955 -> 3355 bytes
 web/public/icons/icon-512.png | Bin 6151 -> 9335 bytes
 2 files changed, 0 insertions(+), 0 deletions(-)
```

- `icon-192.png` — 192×192, PNG RGB, непрозрачный, sha256
  `B627A527188938971442CFA1561345E6BA59656A3DE5B855F479D4BA44EBD4CC`.
- `icon-512.png` — 512×512, PNG RGB, непрозрачный, sha256
  `2B7F3BD27407D78E017FE3F41751AEB210C5E7E6F88A2D29349D6FE00F290B37`.
- Геометрия (viewBox 100): фон `#07080a`; знак `#EEF1F5`, stroke 6, круглые
  окончания — `M20 65 L38 35 L50 54 L59 39 L80 65`, подошва
  `M20 65 L80 65`. Знак ~66 % ширины, целиком в центральных 80 %
  (maskable-safe).
- Локальная машинная проверка PNG (Pillow, на файлах из worktree): размеры
  совпадают, прозрачных пикселей нет, все оттенки нейтральные (разброс каналов
  ≤ 8), ни одного пикселя знака вне окружности 80 % — все assert-проверки
  прошли, exit 0.

## Проверки

Все команды профиля выполнены из `worktrees/T-32AF0D60/web` на коде
worktree-коммита `7b8119a4`; exit code 0 у всех.

| Проверка | Команда | Результат | Check id |
| --- | --- | --- | --- |
| web-build | `npm run build` | built in 861ms, dist обновлён | CH-c7984305a4a1 |
| typecheck-web | `npx tsc --noEmit` | без вывода и ошибок | CH-1211e03ad026 |
| lint-web | `npx eslint .` | без замечаний | CH-ed7bd8a6d05f |
| arch-web | `npx steiger ./src` | No problems found | CH-268e639bc834 |
| e2e | `npx playwright install chromium && npx playwright test --grep-invert "axe:"` | 110 passed (1.6m) | CH-7d33fce8d253 |
| a11y | `npx playwright test a11y.spec.ts` | 28 passed (41.5s) | CH-e74d447dfb69 |

Важно: check-события devkit привязаны к `codeSha`
`fc2eea9715993652b7bacf7e56acac2035d59703` — это синтетический sha HEAD
зарегистрированного `repo/atlas` (`ebde1db1`), а не worktree-коммит
`7b8119a4`. Параллельная задача `T-C567D53C` занимает общий checkout, поэтому
devkit не видит ветку worktree. Фактически все проверки выполнялись на коде
worktree-коммита `7b8119a4` (diff к `main` — только два PNG). При коммите
параллельной задачи check-события инвалидируются — на момент `needs_review`
они валидны.

Ручная визуальная проверка: превью 512/192/32/16 px просмотрены в задаче
(`web/.tmp/final/icon-512.png`, `web/.tmp/final/icon-192.png`); на реальном
телефоне и на установленном PWA владелец ещё не смотрел.

## Риски

- Установленное PWA может показать старую иконку из своего кэша/домашнего
  экрана до обновления или переустановки: service worker отдаёт иконки
  cache-first, а ОС кэширует иконку установленного приложения.
- Знак «две вершины» похож на стандартную иконку «изображение/фото» — владелец
  выбрал его осознанно.
- Исходного SVG в репозитории нет: иконки статические PNG, геометрия
  зафиксирована в плане v2 и этом отчёте для воспроизведения.
- При коммите параллельной `T-C567D53C` привязка check-событий
  (`codeSha` → `repo/atlas` HEAD) изменится; перед `done` проверки нужно
  перепривязать/перезапустить на актуальном HEAD.
