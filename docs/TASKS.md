# Bureaucracy Slayer: задачи 6-недельного эксперимента

Дата: 2026-12-03. Стратегия, гипотеза, не-цели и решения D-11 … D-19 описаны в [STRATEGY.md](STRATEGY.md).

**Часы** везде означают время разработчика: работа своими руками, постановка задачи агенту, ревью и приёмка. Сколько машинного времени займёт сама работа агента, не считается. Бюджет — 10 часов в неделю.

**Учёт времени.** После закрытия каждой задачи владелец добавляет строку в [time-log.md](time-log.md): задача, часы, `uscisSpecific: да/нет`. Это часть приёмки любой задачи: без строки задача не закрыта.

**ID и недели.** ID задачи не меняется при переносе на другую неделю. Неделю показывает колонка «Неделя». Перенесены: W5-02 на неделю 4, W4-04 на неделю 5, W2-05 на неделю 3.

**Исполнители:**

| Исполнитель | Для чего |
|---|---|
| **Аналитик** | Агент-аналитик без изменения кода: исследование, эталон, ревью прогонов, документация |
| **Codex** | Изолированные задачи в 1–3 файлах с понятной приёмкой |
| **Claude Code** | Задачи на несколько модулей, отладка с запуском, платные прогоны |
| **Владелец** | То, что агент сделать не может: договориться с людьми, проверить и заморозить эталон, разрешить платные прогоны |

## Сводная таблица

| ID | Задача | Исполнитель | Неделя | Часы | Зависит от |
|---|---|---|---|---|---|
| W1-05 | Закоммитить Milestone 0 и `.gitattributes` | Claude Code | 1 | 2 | — |
| W1-01 | Удалить мусорные файлы | Codex | 1 | 0.5 | W1-05 |
| W1-02 | zod: последняя 4.x ≥ 4.6.6 | Codex | 1 | 0.5 | W1-05 |
| W1-03 | Таймаут Playwright-тестов collector | Codex | 1 | 0.5 | W1-05 |
| W1-04 | CI в GitHub Actions | Codex | 1 | 1.5 | W1-02, W1-03 |
| W1-06 | Переход на `claude-sonnet-5-5` и платный smoke-прогон | Claude Code | 1 | 1.5 | W1-05 |
| W1-07 | Пробы P0 как тесты известных дефектов | Codex | 1 | 1.5 | W1-05 |
| W1-08 | Скрипт пробы USCIS и офлайн-тест | Codex | 1 | 1 | W1-02 |
| W1-09 | Записать решения D-11 … D-19 в документы | Аналитик | 1 | 1 | подпись владельца |
| W2-01 | P0-001: проверка литералов правил, требование `allowedValues` в промпте, офлайн-проверка | Claude Code | 2 | 5 | W1-07, W1-09 |
| W2-02 | P0-001: значения пользователя вне домена → review | Claude Code | 2 | 3 | W2-01 |
| W2-03 | Карта источников USCIS и объём кейса | Аналитик | 2 | 2 | W1-08, W1-09 |
| W2-04 | Длины настоящих цитат для минимума D-17 | Аналитик | 2 | 1 | W1-05, W2-03 |
| W3-01 | P0-007: минимальная цитата, все цитаты валидны | Claude Code | 3 | 3 | W2-02, W2-04 |
| W3-03 | Эталон USCIS: ограничения и 8 сценариев | Аналитик | 3 | 3 | W2-03 |
| W3-04 | Collector: сторонние не-GET блокируются, сбор не прерывается | Claude Code | 3 | 3 | W1-03, W1-09 |
| W2-05 | Договориться с 4–5 людьми о сессии на неделе 6 | Владелец | 3 | 0.5 | — |
| W4-01 | Серверный allowlist, seed-URL, закреплённый снимок | Claude Code | 4 | 3.5 | W3-04, W2-03 |
| W4-02 | Лимит сбора достигнут → нет `ready` | Claude Code | 4 | 2.5 | W4-01 |
| W4-03 | Офлайн-проверка grounding цели на закреплённом снимке | Claude Code | 4 | 2 | W4-01, W3-03 |
| W4-05 | Проверка restrictive-ограничений и заморозка эталона | Владелец | 4 | 0.5 | W4-01, W3-03, W4-03 |
| W5-02 | Батч-харнесс: N прогонов на закреплённом снимке | Codex | 4 | 1.5 | W4-01 |
| W4-04 | Scorer: модель против эталона | Codex | 5 | 2 | W3-03 |
| W5-01 | Первые платные прогоны USCIS (≤ 3) | Claude Code | 5 | 4 | W4-02, W4-03, W4-04, W4-05, W5-02, W3-01, W1-06 |
| W5-03 | Ревью первых прогонов против эталона | Аналитик | 5 | 1.5 | W5-01, W4-04 |
| W5-04 | Офлайн-фикстура из прогона USCIS | Codex | 5 | 1.5 | W5-01 |
| W5-05 | Рубрика полезности, сценарий интервью, вопросы юристу | Аналитик | 5 | 1.5 | W2-03 |
| W6-01 | Батч N = 20 | Claude Code | 6 | 2 | W5-02, W5-03, W4-05 |
| W6-02 | Оценка батча по критериям STRATEGY §5 | Аналитик + владелец | 6 | 3.5 | W6-01, W4-04 |
| W6-03 | Проверка полезности на людях | Аналитик + владелец | 6 | 2 | W5-05, W6-01, W2-05 |
| W6-04 | Записка с решением | Аналитик | 6 | 2 | W6-02, W6-03 |

W3-02 (UI не показывает непрошедшие цитаты) удалена из плана: UI в эксперименте не используется. Освободившийся час — запас недели 3; половину его заняла перенесённая W2-05.

## Граф зависимостей

```mermaid
flowchart LR
  OWN[Подпись D-11…D-19] --> W1_09[W1-09 решения]
  W1_05[W1-05 Milestone 0] --> W1_01[W1-01 мусор]
  W1_05 --> W1_02[W1-02 zod]
  W1_05 --> W1_03[W1-03 таймаут]
  W1_05 --> W1_06[W1-06 Sonnet 5.5]
  W1_05 --> W1_07[W1-07 пробы P0]
  W1_02 --> W1_04[W1-04 CI]
  W1_03 --> W1_04
  W1_02 --> W1_08[W1-08 проба USCIS]
  W1_09 --> W2_01[W2-01 P0-001 правила]
  W1_07 --> W2_01
  W2_01 --> W2_02[W2-02 P0-001 факты]
  W1_08 --> W2_03[W2-03 карта источников]
  W1_09 --> W2_03
  W1_05 --> W2_04[W2-04 длины цитат]
  W2_03 --> W2_04
  W2_05[W2-05 договориться с людьми]
  W2_02 --> W3_01[W3-01 P0-007]
  W2_04 --> W3_01
  W2_03 --> W3_03[W3-03 эталон]
  W1_03 --> W3_04[W3-04 collector]
  W1_09 --> W3_04
  W3_04 --> W4_01[W4-01 allowlist + снимок]
  W2_03 --> W4_01
  W4_01 --> W4_02[W4-02 лимиты]
  W4_01 --> W4_03[W4-03 grounding]
  W3_03 --> W4_03
  W4_01 --> W4_05[W4-05 заморозка эталона]
  W3_03 --> W4_05
  W4_03 --> W4_05
  W4_01 --> W5_02[W5-02 батч-харнесс]
  W3_03 --> W4_04[W4-04 scorer]
  W4_02 --> W5_01[W5-01 первые прогоны]
  W4_03 --> W5_01
  W4_04 --> W5_01
  W4_05 --> W5_01
  W5_02 --> W5_01
  W3_01 --> W5_01
  W1_06 --> W5_01
  W5_01 --> W5_03[W5-03 ревью]
  W4_04 --> W5_03
  W5_01 --> W5_04[W5-04 фикстура]
  W2_03 --> W5_05[W5-05 рубрика]
  W5_02 --> W6_01[W6-01 батч N=20]
  W5_03 --> W6_01
  W4_05 --> W6_01
  W6_01 --> W6_02[W6-02 оценка]
  W4_04 --> W6_02
  W5_05 --> W6_03[W6-03 полезность]
  W6_01 --> W6_03
  W2_05 --> W6_03
  W6_02 --> W6_04[W6-04 решение]
  W6_03 --> W6_04
```

## Что можно запускать параллельно

Правило против конфликтов: `package.json`, `scripts/live-extraction.ts`, `src/collector/collect.ts`, `tests/unit/p0-regression-probes.test.ts` и `ARCHITECTURE.md` одновременно правит только одна задача.

| Неделя | Параллельно | Строго по очереди |
|---|---|---|
| 1 | После W1-05: W1-01, W1-02, W1-03, W1-06, W1-07 и W1-09 (W1-09 можно сразу после подписи) | W1-05 первым, он коммитит чужие незакоммиченные правки в `package.json` и тестах. W1-02 → W1-08 (оба правят `package.json`). W1-02 и W1-03 → W1-04 |
| 2 | W2-03 (аналитик) параллельно с W2-01 → W2-02 (Claude Code) | W2-01 → W2-02 (одни и те же тесты проб); W2-03 → W2-04 |
| 3 | W3-03 (аналитик), W3-04 (collector) и W3-01 (валидатор) не пересекаются по файлам; W2-05 (владелец) в любой момент недели | — |
| 4 | После W4-01: W4-02 (orchestration) и W4-03 (`src/extractor/source-selection.ts`) параллельно; W5-02 параллельно с W4-02 и W4-03 | W4-01 → W5-02 (оба правят `scripts/live-extraction.ts`); W4-01 и W4-03 → W4-05 (нужны hash снимка и проверка цитат эталона по снимку) |
| 5 | W4-04 и W5-05 в начале недели параллельно | W4-04 → W5-01 → W5-03 и W5-04 |
| 6 | W6-02 и W6-03 параллельно | W6-01 → W6-02, W6-03 → W6-04 |

## Часы по неделям и исполнителям

| Неделя | Аналитик | Codex | Claude Code | Владелец | Итого | Статус |
|---|---|---|---|---|---|---|
| 1 | 1 | 5.5 | 3.5 | 0 | 10 | ровно в лимите |
| 2 | 3 | 0 | 8 | 0 | **11** | **перегрузка +1 ч (п. 7–8 в W2-01)** |
| 3 | 3 | 0 | 6 | 0.5 | 9.5 | запас 0.5 ч (W2-05 перенесена сюда) |
| 4 | 0 | 1.5 | 8 | 0.5 | 10 | ровно в лимите |
| 5 | 3 | 3.5 | 4 | 0 | **10.5** | **перегрузка +0.5 ч** |
| 6 | 7 | 0 | 2 | 0.5 | 9.5 | запас 0.5 ч |
| **Всего** | **17** | **10.5** | **31.5** | **1.5** | **60.5** | |

Владелец в W6-02 — проверка 1 из 5 таблиц соответствия (0.5 ч, учтено в 3.5 ч задачи). Время сессий W6-03 учтено в 2 ч задачи.

**Баланс.** 60.5 часа задач — на 0.5 часа больше бюджета 60 часов (W2-01 выросла на 1 ч из-за п. 7–8). Запас: 0.5 часа на неделе 3 и 0.5 часа на неделе 6. Перегрузку недели 2 (+1 ч) частично гасит запас недели 3, перегрузку недели 5 (+0.5 ч) — запас недели 6; остаётся 0.5 ч сверх бюджета. Если запас уже израсходован, первым сокращается юридическая часть W5-05 (0.5 ч). Остальной порядок сокращения — в [STRATEGY.md §6](STRATEGY.md).

**Условная задача.** Если W2-03 рекомендует для D-13 вариант B (собирать свёрнутый текст), добавляется задача **W3-05 «Свёрнутый текст в снимке с пометкой видимости»**:
- исполнитель Claude Code, 6–8 ч;
- это изменение контракта `SiteSnapshot` с `schemaVersion`, фикстурами и тестами — единственное разрешённое по STRATEGY §5.2;
- неделя 3 перегружается на 5–7 ч сверх запаса. Компенсация: снимаются юридическая часть W5-05 и W5-04, N батча снижается до 10;
- веха M3 сдвигается, но **крайний срок по стоп-правилу остаётся концом недели 5** (STRATEGY §5.2 и §6). Если к этому сроку M3 не достигнута, эксперимент останавливается;
- это считается срывом, и в записке W6-04 он учитывается в критерии «стоимость переноса».

---

# Неделя 1: рабочее состояние (веха M1)

## W1-05. Закоммитить Milestone 0 и `.gitattributes`

- **Исполнитель:** Claude Code. Нужно ревью чужой незаконченной работы и прогон тестов; это не изолированная правка.
- **Неделя:** 1
- **Зачем:** M1. Последующие задачи правят те же файлы, так что сначала нужно зафиксировать базу.
- **Контекст:** `git status` показывает:
  - изменённые `package.json`, `tests/collector/collect.test.ts` и `tests/extractor/{live-a1-action-closure,live-a3-canonical-id,live-information-requirements,resume-stage2,semantic-audit}.test.ts`;
  - неотслеживаемые `scripts/{generate-recorded-fixtures,recorded-fixture-replay,recorded-fixture-sanitizer}.ts`, `tests/extractor/{recorded-fixture-support.ts,recorded-fixtures.test.ts,recorded-outcomes.test.ts}`, `tests/fixtures/recorded/`, `.gitattributes`, `docs/ARCHITECTURE_REMEDIATION_PLAN.md`;
  - Milestone 0 и решение D-1 описаны в [ARCHITECTURE_REMEDIATION_PLAN.md](ARCHITECTURE_REMEDIATION_PLAN.md) §11 и §17, правила фикстур — в [tests/fixtures/recorded/README.md](../tests/fixtures/recorded/README.md);
  - `src/ui/generated/recordedSonnetBundle.ts` помечен как изменённый, но содержимое не отличается: это эффект правила `eol=lf` из `.gitattributes`.
- **Что сделать:**
  1. Проверить, что фикстуры не содержат секретов и путей пользователя.
  2. Убедиться, что тесты на записях не пропускаются при чистом checkout.
  3. Закоммитить Milestone 0 и `.gitattributes` одним или двумя логичными коммитами, нормализовать `recordedSonnetBundle.ts`.
  4. Не трогать `artifacts/`, `presentation/`, `Untitled`, `.env`.
- **Критерий приёмки:**
  - `git status --short` больше не показывает перечисленные выше файлы;
  - `npm run typecheck` и `npm test` зелёные;
  - `grep -rE "sk-ant-[A-Za-z0-9]{20}|C:\\\\Users|/Users/" tests/fixtures/recorded` ничего не находит;
  - `git diff --quiet src/ui/generated/recordedSonnetBundle.ts` возвращает 0.
- **Зависимости:** нет
- **Оценка:** 2 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (TypeScript/Node, npm). Сначала прочитай AGENTS.md, docs/STRATEGY.md и раздел Milestone 0 и решение D-1 в docs/ARCHITECTURE_REMEDIATION_PLAN.md (§11, §17), а также tests/fixtures/recorded/README.md.

Задача: зафиксировать незаконченную работу Milestone 0, которую сделал владелец. Новой функциональности не добавляй.

1. Посмотри git status и git diff. Ожидаются изменённые package.json (новый скрипт fixtures:recorded), tests/collector/collect.test.ts, tests/extractor/{live-a1-action-closure,live-a3-canonical-id,live-information-requirements,resume-stage2,semantic-audit}.test.ts и неотслеживаемые scripts/generate-recorded-fixtures.ts, scripts/recorded-fixture-replay.ts, scripts/recorded-fixture-sanitizer.ts, tests/extractor/recorded-fixture-support.ts, tests/extractor/recorded-fixtures.test.ts, tests/extractor/recorded-outcomes.test.ts, tests/fixtures/recorded/, .gitattributes, docs/ARCHITECTURE_REMEDIATION_PLAN.md. Если видишь другие изменения, не включай их и сообщи о них.
2. Проверь фикстуры на секреты и личные пути: grep -rE "sk-ant-[A-Za-z0-9]{20}|C:\\\\Users|/Users/" tests/fixtures/recorded должен быть пуст. Не открывай и не печатай .env.
3. Убедись, что тесты на записях не пропускаются: npx vitest run tests/extractor --configLoader runner, и в выводе не должно быть skipped для recorded-*.
4. Закоммить эти файлы (можно двумя коммитами: фикстуры с инструментами и правки тестов). После коммита .gitattributes выполни git add --renormalize src/ui/generated/recordedSonnetBundle.ts tests/fixtures/recorded и закоммить результат, если он есть.
5. Не трогай artifacts/, presentation/, Untitled, .env, dist/.
6. Запусти npm run typecheck и npm test.

Приёмка: git status --short не показывает перечисленных файлов; git diff --quiet src/ui/generated/recordedSonnetBundle.ts возвращает 0; typecheck и тесты зелёные. В ответе перечисли коммиты, результаты команд и всё, что вызвало сомнение.
```

## W1-01. Удалить мусорные файлы

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1, чистый репозиторий.
- **Контекст:** в git попали файлы `tatus --short` и `ersAnsarOneDriveDocumentsbureaucracy_slayer` — следы опечаток в командах. Неотслеживаемый `Untitled` выглядит как копия `.env.example`.
- **Что сделать:** удалить два отслеживаемых файла через `git rm`. `Untitled` удалить, только если строка `ANTHROPIC_API_KEY=` в нём пустая. Если ключ не пустой — не удалять, не печатать значение, сообщить владельцу.
- **Критерий приёмки:** `git ls-files | grep -E "^tatus|^ersAnsar"` пусто; `npm test` зелёный.
- **Зависимости:** W1-05
- **Оценка:** 0.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md. Проверь git status и не трогай чужие изменения.

Задача: удалить мусорные файлы.
1. git rm -- "tatus --short" "ersAnsarOneDriveDocumentsbureaucracy_slayer" (это случайно закоммиченные следы опечаток в командах). Перед удалением посмотри их содержимое и убедись, что это вывод git status и пути, а не код.
2. Неотслеживаемый файл Untitled в корне: проверь только, пуста ли строка, начинающаяся с ANTHROPIC_API_KEY=. Команда: grep -c '^ANTHROPIC_API_KEY=$' Untitled. Если вернула 1, удали файл. Если нет, файл не трогай, значение не печатай и сообщи владельцу.
3. Не трогай .env, artifacts/, presentation/, dist/, debug.log.
4. Запусти npm test.

Приёмка: git ls-files | grep -E "^tatus|^ersAnsar" ничего не выводит, npm test зелёный. Закоммить одним коммитом "chore: remove accidental files".
```

## W1-02. zod: последняя существующая 4.x ≥ 4.6.6

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1. Уязвимость GHSA-mrhx-c7xc-m3w5 (high) затрагивает zod < 4.6.6.
- **Контекст:** `package.json`, где сейчас `"zod": "4.1.12"`, и `package-lock.json`. Версии в проекте закреплены точно.
- **Что сделать:** узнать через `npm view zod versions --json` последнюю существующую версию 4.x (не 5.x, не pre-release), убедиться, что она ≥ 4.6.6, закрепить её точно, обновить lock и прогнать проверки.
- **Критерий приёмки:** в `package.json` точная версия zod — последняя стабильная 4.x на момент выполнения, и она ≥ 4.6.6; `npm audit --omit=dev` не показывает high и critical; `npm run typecheck`, `npm test`, `npm run test:ui` и `npm run test:live-integration` зелёные.
- **Зависимости:** W1-05
- **Оценка:** 0.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (npm, версии закреплены точно). Прочитай AGENTS.md, проверь git status и не трогай чужие изменения.

Задача: устранить уязвимость GHSA-mrhx-c7xc-m3w5 (zod < 4.6.6).
1. Выполни npm view zod versions --json и выбери последнюю существующую стабильную версию 4.x: без суффиксов -beta, -rc, -canary, не 5.x. Если она меньше 4.6.6, остановись и сообщи.
2. В package.json поменяй "zod": "4.1.12" на эту точную версию без ^ и ~. Выполни npm install, чтобы обновился package-lock.json.
3. Другие зависимости не обновляй.
4. Запусти npm audit --omit=dev, npm run typecheck, npm test, npm run test:ui, npm run test:live-integration.
5. Если typecheck или тесты упали из-за изменений API zod, исправь минимально и только там, где упало. Схемы не ослабляй: .strict() и refine не убирать.

Приёмка: в package.json точная последняя стабильная 4.x ≥ 4.6.6; npm audit --omit=dev без high и critical; все четыре команды зелёные. Закоммить "chore(deps): bump zod to <версия> for GHSA-mrhx-c7xc-m3w5". В ответе приведи выбранную версию, вывод npm view (последние 5 версий 4.x), вывод npm audit и список изменённых файлов.
```

## W1-03. Таймаут Playwright-тестов collector

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1. Тест «collects real pages…» падает по таймауту 5 с при холодном старте Chromium, а с 30 с проходит.
- **Контекст:** [tests/collector/collect.test.ts](../tests/collector/collect.test.ts) (`describe("bounded Playwright collection"`) и [vitest.config.ts](../vitest.config.ts).
- **Что сделать:** задать таймаут 30 000 мс только для Playwright-тестов этого файла, глобальный таймаут не менять.
- **Критерий приёмки:** `npx vitest run tests/collector --configLoader runner` зелёный 5 раз подряд, и `npm test` зелёный.
- **Зависимости:** W1-05
- **Оценка:** 0.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, проверь git status и не трогай чужие изменения.

Проблема: в tests/collector/collect.test.ts тест "collects real pages, policy text, links, buttons, and controls without interacting" иногда падает с "Test timed out in 5000ms" при холодном запуске Chromium. С --testTimeout 30000 весь файл проходит.

Задача: поставить таймаут 30_000 мс только для Playwright-тестов этого файла, например через опцию describe или третий аргумент it. Глобальный testTimeout в vitest.config.ts не меняй. Логику тестов и ассерты не трогай.

Проверка: запусти npx vitest run tests/collector --configLoader runner 5 раз подряд, все должны пройти. Затем npm test.
Приёмка: 5 из 5 зелёных и npm test зелёный. Закоммить "test(collector): allow Playwright cold start".
```

## W1-04. CI в GitHub Actions

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1, автоматическая защита регрессий на время эксперимента.
- **Контекст:** remote `origin` указывает на `github.com/Velzewu1/bureaucracy-slayer`, `.github/` пока нет. Команды берутся из [README.md](../README.md) (раздел «Build and test»), требования к Node — из `package.json` `engines`.
- **Что сделать:** создать `.github/workflows/ci.yml`, который на push и pull request выполняет `npm ci`, ставит Chromium и запускает typecheck и три тестовые команды. Без секретов и без платных вызовов.
- **Критерий приёмки:** workflow зелёный на ветке; `grep -E "ANTHROPIC|secrets\." .github/workflows/ci.yml` пусто.
- **Зависимости:** W1-02, W1-03
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (npm, Node "^20.19.0 || >=22.12.0", тесты на Vitest, часть тестов запускает Playwright Chromium против локальных серверов). Прочитай AGENTS.md и README.md (раздел Build and test).

Задача: добавить CI .github/workflows/ci.yml.
- Триггеры: push и pull_request.
- ubuntu-latest, actions/setup-node с node-version 22.12.x и cache: npm.
- Шаги: npm ci; npx playwright install --with-deps chromium; npm run typecheck; npm test; npm run test:ui; npm run test:live-integration.
- Никаких секретов, переменных ANTHROPIC_* и сетевых вызовов к Anthropic. Скрипт test:live-extract не запускать: он платный.
- mock-portal/ и presentation/ не собирать.

Приёмка: workflow проходит на твоей ветке (дай ссылку на run), grep -E "ANTHROPIC|secrets\." .github/workflows/ci.yml ничего не находит. Если тест падает только в CI, не отключай его: опиши причину и остановись.
```

## W1-06. Переход на `claude-sonnet-5-5` и платный smoke-прогон

- **Исполнитель:** Claude Code. Нужны платный прогон и отладка.
- **Неделя:** 1
- **Зачем:** M1. `claude-sonnet-4-5` отключена 2026-11-30, и живой режим не работает.
- **Контекст:**
  - каталог моделей [src/extractor/model-limits.ts](../src/extractor/model-limits.ts) уже содержит `claude-sonnet-5-5` (128 000 токенов);
  - старое значение по умолчанию упоминается в `.env.example`, [README.md](../README.md), `scripts/live-extraction.ts`, `scripts/resume-stage2.ts`, `src/orchestration/live-extraction-pipeline.ts`, `tests/live-extraction-test-helpers.ts`, `tests/integration/live-extraction/contract-fixtures.ts`;
  - записи в `tests/fixtures/recorded/paid/` трогать нельзя;
  - запрос использует `output_config.format` и не передаёт `temperature`, `thinking` и `tool_choice` ([src/extractor/prompt.ts](../src/extractor/prompt.ts)). Парсер пропускает thinking-блоки ([src/extractor/response.ts](../src/extractor/response.ts)).
- **Что сделать:**
  1. Заменить модель по умолчанию в документации, примерах и тестовых хелперах, но не в записанных фикстурах.
  2. Попросить владельца поменять `ANTHROPIC_MODEL` в своём `.env`.
  3. После явного разрешения владельца выполнить один `npm run test:live-extract` против Northstar.
  4. Записать отчёт в `docs/runs/2026-12-sonnet55-smoke.md`.
- **Критерий приёмки:**
  - `grep -rn "claude-sonnet-4-5" --include=*.ts --include=*.md --include=.env.example . | grep -v -E "tests/fixtures/recorded|model-limits|node_modules|docs/ARCHITECTURE_REMEDIATION_PLAN"` пусто;
  - офлайн-тесты зелёные;
  - отчёт содержит: `stop_reason` обоих этапов, статус evidence, итоговый статус плана, входные, выходные и thinking-токены, стоимость;
  - транспорт и парсинг не упали.
- **Зависимости:** W1-05
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md и docs/STRATEGY.md. Проверь git status и не трогай чужие изменения. Не открывай и не печатай .env.

Контекст: модель claude-sonnet-4-5 отключена 2026-11-30. Новая модель по умолчанию — claude-sonnet-5-5 ($2 / $10 за миллион токенов, вывод до 128K). Она уже есть в каталоге src/extractor/model-limits.ts. Запросы строятся в src/extractor/prompt.ts через output_config.format (json_schema), без temperature, thinking и tool_choice. На Sonnet 5.5 thinking адаптивный и включён по умолчанию. src/extractor/response.ts уже пропускает thinking-блоки.

Задача:
1. Замени модель по умолчанию claude-sonnet-4-5 на claude-sonnet-5-5 в .env.example, README.md, scripts/live-extraction.ts, scripts/resume-stage2.ts, src/orchestration/live-extraction-pipeline.ts (если там есть значение по умолчанию), tests/live-extraction-test-helpers.ts, tests/integration/live-extraction/contract-fixtures.ts. Не меняй tests/fixtures/recorded/** (записи неизменяемы), записи каталога в model-limits.ts и docs/ARCHITECTURE_REMEDIATION_PLAN.md. Если какой-то тест проверяет именно историческую модель записи, оставь его.
2. npm run typecheck, npm test, npm run test:live-integration.
3. Попроси владельца поменять ANTHROPIC_MODEL=claude-sonnet-5-5 в его .env и запустить портал (npm run portal:dev). Дождись явного письменного разрешения на один платный прогон. Без разрешения пункт 4 не выполняй.
4. Запусти один npm run test:live-extract с LIVE_EXTRACTION_SAVE_DEBUG=1 и LIVE_EXTRACTION_DEBUG_PATH=artifacts/sonnet55-smoke-<дата>.json.
5. Напиши docs/runs/2026-12-sonnet55-smoke.md: stop_reason каждого этапа, статус evidence, статус плана и коды причин, usage (input, output, а также thinking, если он есть в usage), стоимость по ценам $2 / $10, время. Если stop_reason = max_tokens, не меняй промпты: опиши проблему и предложи новое значение ANTHROPIC_MAX_TOKENS, не больше 128000.

Приёмка: grep -rn "claude-sonnet-4-5" --include=*.ts --include=*.md --include=.env.example . | grep -v -E "tests/fixtures/recorded|model-limits|node_modules|docs/ARCHITECTURE_REMEDIATION_PLAN" ничего не находит; офлайн-тесты зелёные; отчёт существует и содержит перечисленные поля. Если прогон упал, это тоже результат: опиши код ошибки и этап, никаких обходов.
```

## W1-07. Пробы P0 как тесты известных дефектов

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1, а затем M2. Пробы из временной папки становятся тестами: сейчас они фиксируют дефект, после исправления станут обычными регрессиями.
- **Контекст:**
  - [tests/fixtures/p0.ts](../tests/fixtures/p0.ts): `baseSnapshotFixture`, `baseProcedureModelFixture`, `evidenceContextFixture`, `plannerContextFixture`, `scheduledStandardStateFixture`, `scheduledInstantStateFixture`;
  - [scripts/demo.ts](../scripts/demo.ts) показывает цепочку `validateEvidence → evaluatePolicies → planActions`;
  - описание проб: [ARCHITECTURE_REMEDIATION_PLAN.md](ARCHITECTURE_REMEDIATION_PLAN.md), ARCH-P0-001 (P1, N10) и ARCH-P0-007 (N4, P6).
- **Что сделать:** создать `tests/unit/p0-regression-probes.test.ts` с одним контрольным тестом и четырьмя тестами `it.fails`, которые проверяют **безопасное** поведение (сейчас оно не выполняется).
- **Критерий приёмки:** `npx vitest run tests/unit/p0-regression-probes.test.ts --configLoader runner` зелёный (5 тестов); `npm test` зелёный; в файле нет `skip` и `todo`.
- **Зависимости:** W1-05
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (Vitest 4, TypeScript strict). Прочитай AGENTS.md, scripts/demo.ts (цепочка validateEvidence → evaluatePolicies → planActions) и tests/fixtures/p0.ts. Проверь git status и не трогай чужие изменения. Продакшен-код не меняй.

Задача: создать tests/unit/p0-regression-probes.test.ts. В нём пробы известных дефектов из docs/ARCHITECTURE_REMEDIATION_PLAN.md (ARCH-P0-001 и ARCH-P0-007).

Общий хелпер run(model, state):
  validation = validateEvidence(baseSnapshotFixture, model, evidenceContextFixture) — ожидай validation.ok === true;
  userState = UserStateSchema.parse(state);
  evaluation = evaluatePolicies(validation.model, validation.evidence, userState);
  plan = planActions(validation.model, validation.evidence, evaluation, userState, { ...plannerContextFixture, userStateHash: hashCanonical(userState) });
  возвращай { validation, evaluation, plan }.
Модели мутируй через structuredClone копии фикстуры. Фикстуры не меняй.

Тесты:
1. it("CONTROL: instant + verification begun prohibits cancel") — модель baseProcedureModelFixture, состояние scheduledInstantStateFixture. Решение evaluation.decisions для actionId "proc_cancel01" имеет status !== "allowed", а reasonCodes содержат "PROHIBITED". Это обычный тест, он проходит сейчас.
2. it.fails("P1 (ARCH-P0-001): prohibition literal 'Instant' must not silently stop matching allowed value 'instant'") — в копии модели у правил с effect "prohibit" замени условие value "instant" на "Instant". Состояние scheduledInstantStateFixture. Безопасное ожидание: либо validation отклоняет правило (validation.ok === false, или "rule_instantdeny1" нет в validation.evidence.validRuleIds), либо решение по proc_cancel01 не "allowed", и plan.status !== "ready". Сейчас решение по proc_cancel01 — "allowed", поэтому тест помечен it.fails.
3. it.fails("N10 (ARCH-P0-001): user value outside allowedValues must not yield ready") — модель без изменений, состояние: копия scheduledInstantStateFixture с facts["payment.method"] = "wire". Безопасное ожидание: plan.status !== "ready". Сейчас ready.
4. it.fails("N4 (ARCH-P0-007): one-letter citation must not support a ready plan") — в правиле "rule_cancelpermit1" замени citations[0].excerpt на "a". Состояние scheduledStandardStateFixture. Безопасное ожидание: "rule_cancelpermit1" нет в validRuleIds, ни один шаг плана не имеет procedureActionId "proc_cancel01", и plan.status !== "ready". Сейчас ready, evidence valid.
5. it.fails("P6 (ARCH-P0-007): one valid plus one fabricated citation must not support ready") — в "rule_cancelpermit1" добавь вторую цитату: копию первой с excerpt "Cancellation is always free and unlimited." Состояние scheduledStandardStateFixture. Безопасное ожидание то же, что в п. 4. Сейчас ready, evidence degraded.

Если validation.ok === false, считай ожидание выполненным (отказ безопасен). Пиши ассерты так, чтобы внутри it.fails падал именно безопасный ассерт, а не опечатка: перед ним проверь, что run вернул объект.
Над каждым it.fails оставь комментарий: "Known defect. When fixed, change it.fails to it — task W2-01/W2-02/W3-01".

Приёмка: npx vitest run tests/unit/p0-regression-probes.test.ts --configLoader runner — 5 passed (1 обычный, 4 it.fails); npm test зелёный; нет skip и todo. Закоммить "test: pin ARCH-P0-001/007 probes as known defects".
```

## W1-08. Скрипт пробы USCIS и офлайн-тест

- **Исполнитель:** Codex
- **Неделя:** 1
- **Зачем:** M1. Сетевая проба воспроизводит находки по USCIS по запросу и не входит в `npm test`.
- **Контекст:**
  - [src/collector/index.ts](../src/collector/index.ts) экспортирует `collectWebsite`;
  - предикат видимости в [src/collector/observe.ts:9-15](../src/collector/observe.ts);
  - зафиксированные находки (2026-12-02): `collectWebsite` на `https://www.uscis.gov/forms/filing-fees/additional-information-on-filing-a-fee-waiver` падает с `UNSAFE_REQUEST_BLOCKED (POST)`;
  - не-GET запросы идут на `www.google-analytics.com/g/collect`, `www.google.com/g/collect` и `gov1.siteintercept.qualtrics.com`;
  - в `main p, main li` видно 998 символов из 29 824, а фразы «150%», «means-tested» и «extreme financial hardship» есть только в скрытом тексте;
  - при `page.evaluate` с функцией через tsx появляется ошибка `__name is not defined`, поэтому код передаётся строкой.
- **Что сделать:**
  1. `scripts/probes/uscis-fee-waiver.ts`, в котором логика вынесена в экспортируемую функцию `probePage(page)`, а сеть только в main.
  2. npm-скрипт `probe:uscis`.
  3. Офлайн-тест `tests/collector/uscis-probe.test.ts` на локальной странице с аккордеоном и POST на второй локальный origin.
- **Критерий приёмки:**
  - `npm test` зелёный, и в нём есть новый тест;
  - `npm run probe:uscis` печатает JSON с полями `collector.errorCode`, `nonGetHosts`, `visibleChars`, `totalChars`, `visibleFlags`, `totalFlags`;
  - на живом сайте на 2026-12 ожидается `errorCode: "UNSAFE_REQUEST_BLOCKED"`, `visibleFlags.pct150 === false`, `totalFlags.pct150 === true`.
- **Зависимости:** W1-02 (оба правят `package.json`)
- **Оценка:** 1 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (TypeScript ESM, Playwright 1.64, Vitest). Прочитай AGENTS.md (особенно правила о сборе и о том, что тесты офлайн) и src/collector/observe.ts (функция visible, строки ~9-15). Проверь git status. Продакшен-код в src/ не меняй.

Задача: переносимая диагностическая проба реальной страницы USCIS.

1. scripts/probes/uscis-fee-waiver.ts:
   - export async function probePage(page, url): Promise<{ nonGetHosts: string[]; visibleChars: number; totalChars: number; visibleFlags: Flags; totalFlags: Flags }>
     * до навигации ставит page.route("**/*"): не-GET и не-HEAD запросы записывает как host+pathname и делает abort(), остальные continue();
     * после goto(url, { waitUntil: "load" }) и паузы 3 с вызывает page.evaluate с СТРОКОЙ JS-кода (не функцией, иначе tsx вставляет __name и падает в браузере). Код берёт элементы "main p, main li", считает суммарную длину textContent у всех элементов и у видимых по тому же предикату, что visible() в src/collector/observe.ts (hidden, aria-hidden="true", display, visibility, opacity, ненулевой boundingClientRect). Flags = { pct150: /150\s*(%|percent)/i, meansTested: /means-tested/i, hardship: /extreme financial hardship/i } отдельно для всего и для видимого текста.
   - main (только при запуске как скрипт): (a) вызывает collectWebsite({ startUrl: URL, allowedOrigins: ["https://www.uscis.gov"], maxPages: 3, maxDepth: 1, navigationTimeoutMs: 30000, navigationRetries: 1, maxTextCharsPerPage: 30000, maxBlocksPerPage: 200, maxActionsPerPage: 100, headless: true }) и записывает в collector { ok, pages, errorCode } (код из CollectorError); (b) отдельно запускает chromium и probePage; (c) печатает один JSON.
   - URL по умолчанию: https://www.uscis.gov/forms/filing-fees/additional-information-on-filing-a-fee-waiver, можно передать аргументом --url (только https://www.uscis.gov/...).
2. package.json: "probe:uscis": "node --require ./scripts/tsx-windows-user-shim.cjs --import tsx ./scripts/probes/uscis-fee-waiver.ts". Не добавляй его в npm test.
3. tests/collector/uscis-probe.test.ts (офлайн, по образцу tests/collector/collect.test.ts с локальными http-серверами): страница на origin A содержит видимый <p>Visible rule text.</p> и свёрнутый <div hidden><p>Income at or below 150 percent of guidelines.</p></div>, а скрипт делает fetch(originB, { method: "POST" }). Ожидания: nonGetHosts содержит host B; visibleFlags.pct150 === false; totalFlags.pct150 === true; visibleChars < totalChars. Таймаут теста 30000.

Приёмка: npm test зелёный и включает новый тест; npm run typecheck зелёный; npm run probe:uscis (нужна сеть) печатает JSON с указанными полями. На 2026-12 ожидаются collector.errorCode "UNSAFE_REQUEST_BLOCKED" и visibleFlags.pct150 false при totalFlags.pct150 true. Приложи вывод probe:uscis в ответ. Закоммить "chore(probes): add USCIS fee waiver probe".
```

## W1-09. Записать решения D-11 … D-19 в документы

- **Исполнитель:** Аналитик
- **Неделя:** 1
- **Зачем:** M1. `AGENTS.md` требует разрешить расхождения документов до изменения кода, а D-11 заменяет D-4.
- **Контекст:** [STRATEGY.md §7](STRATEGY.md), [ARCHITECTURE_REMEDIATION_PLAN.md §17](ARCHITECTURE_REMEDIATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md) §1–§2 (объём и не-цели), §6.1 (collector), §9 (evidence), раздел failure modes.
- **Что сделать:** после письменной подписи владельца перенести выбранные варианты в таблицу решений §17 и в соответствующие разделы `ARCHITECTURE.md`. Отметить, что D-11 заменяет D-4 в части «configured controlled sites». В список команд `AGENTS.md` добавить `npm run probe:uscis` как явную сетевую диагностику.
- **Критерий приёмки:**
  - в §17 есть строки D-11 … D-19 с датой и выбранным вариантом;
  - в `ARCHITECTURE.md` нет утверждения, противоречащего D-11 … D-19 (`grep -n "Arbitrary public websites" ARCHITECTURE.md docs/ARCHITECTURE_REMEDIATION_PLAN.md` возвращает только строки с пометкой о замене);
  - код не изменён: `git diff --stat -- src scripts tests` пусто.
- **Зависимости:** подпись владельца под [STRATEGY.md §7](STRATEGY.md)
- **Оценка:** 1 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь: никаких правок в src/, scripts/, tests/, package.json. Правишь только ARCHITECTURE.md, AGENTS.md и docs/ARCHITECTURE_REMEDIATION_PLAN.md.

Прочитай docs/STRATEGY.md (особенно §7, решения D-11 … D-19), ARCHITECTURE.md и §17 docs/ARCHITECTURE_REMEDIATION_PLAN.md (таблица решений, D-4 — Northstar как единственный объём).

Владелец подписал решения. Выбранные варианты: D-11=B, D-12=B, D-13=D (с откатом на B по итогам W2-03), D-14=C, D-15=C, D-16=A, D-17=B+D (минимум слов уточняется в W2-04, по умолчанию 4, не ниже 3), D-18=B, D-19 как в рекомендации. Если владелец прислал другие варианты, используй их.

Сделай:
1. В §17 плана исправлений добавь строки D-11 … D-19 с датой подписи, выбранным вариантом, кратким смыслом и затронутыми пунктами. У D-4 добавь пометку "Superseded in part by D-11 (one configured public origin https://www.uscis.gov for the 6-week experiment)".
2. В ARCHITECTURE.md обнови объём (§1–§2), правила collector (§6.1: обработка сторонних не-GET запросов по D-12, свёрнутый текст по D-13, PDF по D-14, другие домены по D-15), evidence (§9: минимальная цитата и правило "все цитаты валидны" по D-17), неполное покрытие по D-18 и раздел ограничений и failure modes (цена D-16: расчёт 150% FPG у пользователя). Пиши как нормативный текст, без обещаний безопасности.
3. В AGENTS.md в разделе Commands добавь строку: npm run probe:uscis — явная сетевая диагностика одной публичной страницы USCIS, не входит в офлайн-проверки.
4. Проверь: grep -n "Arbitrary public websites" ARCHITECTURE.md docs/ARCHITECTURE_REMEDIATION_PLAN.md — каждое вхождение либо помечено как заменённое D-11, либо не противоречит ему; git diff --stat -- src scripts tests пусто.

В ответе приведи список изменённых разделов и все места, где документы противоречили друг другу.
```

---

# Недели 2–3: исправления P0 (веха M2)

## W2-01. P0-001: проверка литералов в правилах

- **Исполнитель:** Claude Code. Затрагивает валидатор и Stage 1, а также ожидаемые исходы записей.
- **Неделя:** 2
- **Зачем:** M2. Правило со строкой вне закрытого набора значений сейчас молча перестаёт срабатывать (проба P1).
- **Контекст:**
  - [ARCHITECTURE_REMEDIATION_PLAN.md](ARCHITECTURE_REMEDIATION_PLAN.md): ARCH-P0-001, шаг 1 и решение D-2;
  - [src/evidence/validate.ts:95-115](../src/evidence/validate.ts): `conditionFactReferenceIssues` проверяет только типы;
  - [src/extractor/staged.ts:200-225](../src/extractor/staged.ts): та же дыра на Stage 1;
  - `tests/unit/p0-regression-probes.test.ts` (P1);
  - `tests/fixtures/recorded/expected-outcomes.json`;
  - [src/extractor/prompt.ts:21, 44](../src/extractor/prompt.ts): сейчас промпт разрешает `allowedValuesJson=""` для строкового факта, если источник не перечисляет значения, и это противоречит новому правилу;
  - [docs/runs/2026-12-sonnet55-smoke.md](runs/2026-12-sonnet55-smoke.md), раздел «Прогон 2», и локальный артефакт `artifacts/sonnet55-smoke-2026-12-07-run2.json`: Sonnet 5.5 объявил `transfer_status` без `allowedValues`.
- **Что сделать:** реализовать шаг 1 D-2. Правило, которое сравнивает строковый факт (`eq`, `neq`, `in`, `not_in`, на любой глубине `all`/`any`/`not`, в `appliesWhen` и `requirement`), отклоняется с `REFERENCE_INVALID`, если у факта нет непустого `allowedValues` или литерал не входит в набор. То же на Stage 1. Перевести P1 из `it.fails` в `it`. Обновить исходы A1, A2, `live-e2e-A1` и legacy-goal как ревьюированную правку с причиной. Дополнительно:
  - **(7) промпт:** привести промпты Stage 1 к новому правилу. Для каждого строкового факта, который сравнивается в условии, модель объявляет `allowedValuesJson` со значениями дословно по тексту источника. Требование общее, без слов, специфичных для Northstar или USCIS. Схема вывода и контракт не меняются;
  - **(8) офлайн-проверка** на сохранённой модели прогона 2, без вызова Claude: сколько правил отклоняется из-за отсутствия `allowedValues` и какой исход у трёх сценариев. Результат записать в `docs/runs/2026-12-w2-01-allowedvalues-offline.md`.
- **Критерий приёмки:**
  - P1 — обычный тест, он проходит;
  - новые тесты из списка «Required tests» ARCH-P0-001 по шагу 1 проходят;
  - `npm run typecheck` и `npm test` зелёные;
  - `git diff tests/fixtures/recorded/paid` пусто;
  - в `ARCHITECTURE.md` описано новое правило;
  - промпты Stage 1 требуют `allowedValuesJson` для строковых фактов в условиях; тест проверяет наличие требования в тексте промпта и отсутствие в нём слов `northstar`, `uscis`, `transfer`, `fee waiver`;
  - `docs/runs/2026-12-w2-01-allowedvalues-offline.md` содержит число отклонённых правил с разбивкой по причинам и исход трёх сценариев в вариантах A и B (см. промпт, п. 8).
- **Зависимости:** W1-07, W1-09
- **Оценка:** 5 ч (4 ч на шаг 1 D-2 и 1 ч на п. 7–8)
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, docs/STRATEGY.md и в docs/ARCHITECTURE_REMEDIATION_PLAN.md разделы ARCH-P0-001 и D-2 (§17). Проверь git status и не трогай чужие изменения. Платных вызовов нет.

Дефект (подтверждён запуском): если правило сравнивает строковый факт с литералом, которого нет в allowedValues (например "Instant" при allowedValues ["standard","instant"]), валидатор правило принимает, движок сравнивает строго, и запрет молча не срабатывает. Действие становится "allowed". Регрессия: tests/unit/p0-regression-probes.test.ts, тест P1 (сейчас it.fails).

Сделай шаг 1 из D-2:
1. src/evidence/validate.ts, функция conditionFactReferenceIssues (~строки 95-115): для fact-условия со строковым фактом и op из eq, neq, in, not_in выдай проблему, если у определения факта нет непустого allowedValues или любой литерал не входит в него точно (без смены регистра и без trim). Работать должно на любой глубине all/any/not, и в appliesWhen, и в requirement. Правило отклоняется через существующий путь с кодом REFERENCE_INVALID, так что отклонённое ограничивающее правило уже ведёт к review.
2. src/extractor/staged.ts (~строки 200-225, проверки Stage 1): та же проверка, чтобы невалидная модель останавливалась до Stage 2. Выдели одну общую функцию проверки домена и используй её в обоих местах. Это одна функция, а не две копии.
3. Не делай нечувствительного к регистру сравнения, не нормализуй значения и не выводи домен из литералов правил. Не меняй семантику числовых и boolean-фактов.
4. В tests/unit/p0-regression-probes.test.ts переведи P1 из it.fails в it. Добавь в tests/unit/evidence.test.ts тесты: отсутствующий или пустой allowedValues; литерал не из набора для eq, neq, in, not_in; вложенность в all, any, not; внутри requirement; allowedValues остаётся необязательным для строкового факта, на который не ссылается ни одно условие. Добавь аналогичные тесты для Stage 1 в tests/extractor/.
5. Запусти npm test. Если тесты записей (tests/extractor/recorded-outcomes.test.ts) упали из-за A1, A2, live-e2e-A1 или legacy-goal (они сравнивают transfer_status и transfer_type без allowedValues), это ожидаемая миграция по ARCH-P0-001. Обнови только tests/fixtures/recorded/expected-outcomes.json и для каждой правки добавь поле или комментарий с причиной "D-2 / ARCH-P0-001". Файлы в tests/fixtures/recorded/paid/ не трогай. Исход A3 меняться не должен; если он изменился, остановись и опиши причину.
6. В ARCHITECTURE.md (раздел про evidence validation) опиши правило в 3-5 предложениях.
7. Промпт Stage 1. Прочитай src/extractor/prompt.ts (сейчас ~строки 21 и 44 разрешают allowedValuesJson="" для строковых фактов, если источник не перечисляет значения) и src/extractor/output-schema.ts. Если промпт не требует allowedValuesJson для строковых фактов, участвующих в условиях, добавь общее требование: для каждого строкового факта, который сравнивается в условии (eq, neq, in, not_in), объяви allowedValuesJson — непустой JSON-массив всех значений, которые источник называет для этого факта, дословно как в тексте источника; каждый строковый литерал в условиях должен входить в этот массив; если источник не задаёт закрытый набор значений, не придумывай его, а пометь правило needsReview с причиной. Для строковых фактов, которые ни в одном условии не сравниваются, допустимость allowedValuesJson="" сохраняется. Требование должно быть общим: никаких слов, специфичных для Northstar, USCIS или переводов. Схему вывода (output-schema.ts) и контракты не меняй: поле allowedValuesJson там уже обязательное. Тест в tests/extractor/: текст промпта содержит требование, и в нём нет слов northstar, uscis, transfer, fee waiver (без учёта регистра). Если смена промпта ломает проверку хешей промпта в записях или в recorded bundle, не правь paid-фикстуры: опиши, что сломалось, и остановись.
8. Офлайн-проверка без вызова Claude. Возьми локальный artifacts/sonnet55-smoke-2026-12-07-run2.json (поля sourceSnapshot и canonicalModel). Если файла нет, остановись и попроси владельца. Повтори конвейер, как в tests/extractor/recorded-outcomes.test.ts: auditSemanticQualifiers → validateEvidence → evaluatePolicies → planActions. Скрипт держи в scratchpad или в scripts/, без записи в artifacts/. Сценарии на ключах этой модели:
   - "scheduled standard": transfer_status "scheduled", transfer_type "standard", processing_started false, transfer_started_by_user true;
   - "scheduled instant": то же, но transfer_type "instant";
   - "completed": transfer_status "completed", processing_started true, остальное как в первом.
   Варианты:
   A. Модель как есть, с твоим исправлением валидатора. Посчитай, сколько правил отклонено всего, сколько из них из-за отсутствия allowedValues (REFERENCE_INVALID по домену) и сколько только семантическим аудитом. До исправления, по отчёту smoke-прогона, отклонено 2 правила, оба аудитом.
   B. Симуляция эффекта нового промпта: копия модели, в которую ВРУЧНУЮ добавлены allowedValues для transfer_status дословно по тексту снимка (значения, которые источник называет: найди их в блоках снимка и укажи blockId). Это не вывод модели, так и пометь. Проверь гипотезу из отчёта smoke-прогона: исчезает ли находка UNMODELED_EXCEPTION на rule_permit_cancel_scheduled_standard, когда у transfer_status есть allowedValues.
   Запиши docs/runs/2026-12-w2-01-allowedvalues-offline.md: для A и B — число отклонённых правил с разбивкой по причинам (домен allowedValues / семантический аудит / оба), список ruleId, находки аудита, и по трём сценариям status, reasonCodes, missingFacts, stepActionIds рядом с эталоном legacy-goal-sonnet (ready / blocked / review_required). Отдельной строкой: появился ли где-либо ready, которого нет в эталоне (должно быть «нет»). Сохранённая модель не отражает новый промпт; реальный эффект промпта проверяется только платным прогоном в W5-01, в этой задаче платных вызовов нет.

Приёмка: P1 — обычный проходящий тест; npm run typecheck, npm test, npm run test:live-integration зелёные; git diff tests/fixtures/recorded/paid пусто. В ответе перечисли изменённые файлы, все правки expected-outcomes с причинами и то, что не проверено.
```

## W2-02. P0-001: значения пользователя вне домена → review

- **Исполнитель:** Claude Code. Затрагивает движок, коды причин, decision и документацию.
- **Неделя:** 2
- **Зачем:** M2. Значение пользователя вне `allowedValues` (`wire`) сейчас ведёт к `ready` (проба N10).
- **Контекст:**
  - ARCH-P0-001, шаг 2 и D-2;
  - [src/engine/evaluator.ts](../src/engine/evaluator.ts), [src/engine/conditions.ts](../src/engine/conditions.ts), [src/decision/index.ts](../src/decision/index.ts) (what-if);
  - `tests/unit/p0-regression-probes.test.ts` (N10).
- **Что сделать:** одна общая проверка в пути движка, которая использует `model.factDefinitions`. Строковое значение вне объявленного набора даёт типизированный результат review с кодом причины, где названа проблема с фактом. Это не обычное несовпадение и никогда не `ready`. Проверка работает для всех провайдеров, включая what-if. Шаг 3 из D-2 (выпадающий список в UI) в эксперимент не входит: UI не используется.
- **Критерий приёмки:**
  - N10 — обычный тест, он проходит;
  - добавлен тест с отрицанием (`neq`), который доказывает, что значение вне домена не считается несовпадением;
  - добавлен тест what-if в `tests/unit/decision.test.ts`;
  - `npm test` зелёный;
  - код причины описан в `ARCHITECTURE.md`.
- **Зависимости:** W2-01
- **Оценка:** 3 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, docs/STRATEGY.md, ARCH-P0-001 и D-2 в docs/ARCHITECTURE_REMEDIATION_PLAN.md. Проверь git status. Платных вызовов нет.

Дефект (подтверждён запуском): если значение факта пользователя не входит в allowedValues (payment.method = "wire" при ["standard","instant"]), запрет на "instant" не срабатывает, и план становится ready. Регрессия: tests/unit/p0-regression-probes.test.ts, тест N10 (сейчас it.fails).

Сделай шаг 2 D-2:
1. Одна общая проверка в пути движка (src/engine/, без I/O), которая сравнивает каждое строковое значение факта в UserState с allowedValues из model.factDefinitions. Если значение не входит в набор, результат типизированный: статус review для затронутых решений и план не ready, плюс новый код причины (например FACT_VALUE_OUT_OF_DOMAIN), где назван ключ факта. Это не обычное несовпадение условия.
2. Проверка должна работать во всех путях, которые вызывают evaluatePolicies и planActions, включая what-if в src/decision/index.ts. Ни один провайдер не должен её обходить. Если UserStateSchema или результат требует нового кода причины в контракте, добавь его в src/contracts с тестами схемы. Меняй schemaVersion, только если меняется смысл существующего поля; ожидается, что не меняется.
3. Не приводи значения к нижнему регистру и не нормализуй их.
4. В tests/unit/p0-regression-probes.test.ts переведи N10 в обычный it. В tests/unit/evaluator.test.ts добавь: значение вне домена при условии neq не даёт true (доказывает, что это не несовпадение); значение из домена работает как раньше; числовые и boolean факты не затронуты. В tests/unit/decision.test.ts добавь what-if со значением вне домена, результат не ready.
5. В ARCHITECTURE.md опиши код причины и правило. UI в эксперимент не входит, шаг 3 D-2 не делай.

Приёмка: N10 — обычный проходящий тест; npm run typecheck, npm test, npm run test:ui зелёные. В ответе перечисли изменённые файлы, новый код причины и то, где проверка вызывается.
```

## W2-03. Карта источников USCIS и объём кейса

- **Исполнитель:** Аналитик
- **Неделя:** 2
- **Зачем:** вход для D-13 (D или B), эталона W3-03 и seed-URL в W4-01.
- **Контекст:**
  - [STRATEGY.md](STRATEGY.md), §2 и §7;
  - `npm run probe:uscis` (W1-08);
  - страницы: https://www.uscis.gov/forms/filing-fees/additional-information-on-filing-a-fee-waiver, https://www.uscis.gov/policy-manual/volume-1-part-b-chapter-4, https://www.uscis.gov/i-912.
- **Что сделать:** выбрать одну форму (по умолчанию N-400) и сформулировать цель на английском. Для каждого источника правил указать: URL, origin, тип (видимый HTML, свёрнутый HTML, PDF, другой домен), примерный объём видимого текста, где именно лежат критерии. Проверить, укладывается ли глава Policy Manual в 250 тысяч символов и видна ли она без раскрытия. Дать рекомендацию D-13: D или B.
- **Критерий приёмки:** `docs/uscis/source-map.md` содержит таблицу источников, выбранную форму и цель, до 5 seed-URL, вывод по D-13 с цифрами и список ограничений по каждому типу недоступности. Код не изменён.
- **Зависимости:** W1-08, W1-09
- **Оценка:** 2 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь: только создаёшь docs/uscis/source-map.md. Можно запускать только чтение: npm run probe:uscis (с флагом --url для других страниц https://www.uscis.gov/...) и веб-поиск или чтение страниц.

Прочитай docs/STRATEGY.md (§2 гипотеза, §7 решения D-13, D-14, D-15, D-16).

Задача: составить карту источников правил для кейса "право на fee waiver USCIS (Form I-912) для одной формы".
1. Выбери одну форму. По умолчанию N-400; другую бери, только если для N-400 правил fee waiver нет на HTML-страницах USCIS. Учти общее ограничение "We cannot waive any fees required by H.R.1": проверь, касается ли оно выбранной формы.
2. Сформулируй цель пользователя одной фразой на английском (например: "I cannot afford the USCIS filing fee for Form N-400. Can I get a fee waiver and what do I need to do?").
3. Для каждого источника, где лежат критерии (means-tested benefit; доход не выше 150% FPG; extreme financial hardship; какие формы допускают waiver; H.R.1; что прикладывать; причины отказа), укажи в таблице: URL, origin, тип (visible_html | collapsed_html | pdf_only | other_domain), примерный объём видимого текста в символах (probe:uscis даёт visibleChars и totalChars), где находится критерий.
4. Для https://www.uscis.gov/policy-manual/volume-1-part-b-chapter-4 измерь видимый и общий текст. Видны ли все критерии без раскрытия, и укладывается ли видимый текст в 250 000 символов?
5. Рекомендация по D-13: вариант D (берём Policy Manual) или B (собираем свёрнутый текст с пометкой). Обоснуй цифрами.
6. Предложи до 5 seed-URL на https://www.uscis.gov.

Результат: docs/uscis/source-map.md с разделами "Форма и цель", "Таблица источников", "Измерения", "Рекомендация D-13", "Seed URLs", "Что системе недоступно" (PDF, другие домены, свёрнутое). В конце список источников со ссылками. Где делаешь предположение, пометь его словом "предположение".
```

## W2-04. Длины настоящих цитат для минимума D-17

- **Исполнитель:** Аналитик
- **Неделя:** 2
- **Зачем:** M2. Минимум цитаты (D-17) не должен ломать настоящие короткие цитаты.
- **Контекст:**
  - `tests/fixtures/recorded/paid/*.json` (поля `excerpt`);
  - `tests/fixtures/p0.ts`;
  - нормализация в `normalizeEvidenceText` ([src/shared/](../src/shared/));
  - тексты USCIS из `docs/uscis/source-map.md`.
- **Что сделать:** посчитать число слов после нормализации во всех записанных цитатах, найти минимум и 5 самых коротких, оценить короткие правила USCIS и предложить итоговый минимум.
- **Критерий приёмки:** в `docs/uscis/citation-minimum.md` есть таблица (источник, цитата, число слов), минимум, рекомендуемое значение D-17 и обоснование. Код не изменён.
- **Зависимости:** W1-05, W2-03
- **Оценка:** 1 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Можно запускать только команды чтения (node -e, grep) и создать docs/uscis/citation-minimum.md.

Контекст: решение D-17 в docs/STRATEGY.md — цитата правила должна содержать не меньше K слов после той же нормализации, что используется для сравнения (функция normalizeEvidenceText в src/shared/). По умолчанию K = 4, не ниже 3. Плюс правило валидно, только если валидны все его цитаты.

Задача:
1. Извлеки все значения "excerpt" из tests/fixtures/recorded/paid/*.json и из tests/fixtures/p0.ts. Посчитай слова (разделитель — пробел) после нормализации, как в normalizeEvidenceText. Прочитай реализацию, не угадывай.
2. Выведи минимум, медиану и 5 самых коротких цитат с источником.
3. Прочитай docs/uscis/source-map.md и выпиши 5 самых коротких предложений правил на страницах USCIS, которые могли бы стать цитатой (например "No fee is required."). Посчитай их слова.
4. Рекомендуй K: самое большое значение не меньше 3, при котором все настоящие цитаты из п. 1 и правила из п. 3 проходят. Если какая-то настоящая цитата короче 3 слов, не снижай K ниже 3, а опиши, что это правило станет review, и оцени, приемлемо ли это.

Результат: docs/uscis/citation-minimum.md с таблицей, статистикой, рекомендацией K и обоснованием.
```

## W2-05. Договориться с 4–5 людьми о сессии на неделе 6

- **Исполнитель:** Владелец. Агент не может приглашать людей.
- **Неделя:** 3 (перенесена с недели 2 ради баланса часов)
- **Зачем:** M5. Без заранее назначенных сессий критерий «полезность для людей» (STRATEGY §5.2) на неделе 6 не измерить.
- **Контекст:** [STRATEGY.md §5.2](STRATEGY.md) (≥ 3 из 4–5 читателей); подробный протокол появится в W5-05. Для приглашения достаточно знать формат: 15 минут, онлайн или вживую, человек читает 3 карточки результата системы о fee waiver USCIS и отвечает на 5 вопросов. Реальные персональные данные не нужны.
- **Что сделать:**
  1. Пригласить 4–5 человек, хотя бы 2 из них без опыта с USCIS.
  2. Договориться о конкретном 15-минутном слоте на неделе 6.
  3. Записать список (имена или псевдонимы, слот, есть ли опыт с USCIS) в `docs/uscis/usefulness-participants.md`, без контактных данных.
- **Критерий приёмки:** в `docs/uscis/usefulness-participants.md` не меньше 4 подтверждённых участников со слотами на неделе 6, из них не меньше 2 без опыта с USCIS; строка в `docs/time-log.md`.
- **Зависимости:** нет
- **Оценка:** 0.5 ч
- **Промпт:** не нужен, задачу выполняет владелец. Текст приглашения можно взять такой:

```text
Привет! Я делаю небольшой эксперимент: система читает правила на сайте USCIS и говорит, можно ли получить fee waiver и что для этого нужно. Нужен твой взгляд со стороны: 15 минут на неделе <даты>, прочитать 3 коротких результата и ответить на 5 вопросов. Никаких личных данных и знаний про иммиграцию не нужно. Какой слот удобен?
```

## W3-01. P0-007: минимальная цитата и «все цитаты валидны»

- **Исполнитель:** Claude Code. Затрагивает два валидатора с одной общей функцией.
- **Неделя:** 3
- **Зачем:** M2. Цитата «a» и выдуманная вторая цитата сейчас поддерживают `ready` (пробы N4 и P6).
- **Контекст:**
  - ARCH-P0-007;
  - [src/evidence/validate.ts:272-285](../src/evidence/validate.ts);
  - [src/extractor/staged.ts:380-383](../src/extractor/staged.ts);
  - `docs/uscis/citation-minimum.md` (K);
  - решение D-17.
- **Что сделать:**
  1. Общая функция «цитата содержательна» (≥ K слов после `normalizeEvidenceText`) в `src/evidence/` или `src/shared/`, вызывается в обоих валидаторах.
  2. Правило отклоняется, если невалидна **хоть одна** его цитата.
  3. Перевести N4 и P6 в обычные тесты.
- **Критерий приёмки:**
  - N4 и P6 — обычные проходящие тесты;
  - граничные тесты на K−1, K и K+1 слов;
  - `npm test` зелёный;
  - правки `expected-outcomes.json` только с причиной;
  - правило описано в `ARCHITECTURE.md`.
- **Зависимости:** W2-02, W2-04
- **Оценка:** 3 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, docs/STRATEGY.md (D-17), ARCH-P0-007 в docs/ARCHITECTURE_REMEDIATION_PLAN.md и docs/uscis/citation-minimum.md (там выбранное K). Проверь git status. Платных вызовов нет.

Дефекты (подтверждены запуском): (N4) цитата из одной буквы "a" проходит проверку подстроки, и план ready; (P6) правило с одной настоящей и одной выдуманной цитатой остаётся валидным: evidence degraded, план ready. Регрессии: tests/unit/p0-regression-probes.test.ts, N4 и P6 (сейчас it.fails).

Сделай:
1. Одна общая чистая функция, например isMeaningfulExcerpt(excerpt): boolean. Она возвращает true, если после normalizeEvidenceText в цитате не меньше K слов (K из docs/uscis/citation-minimum.md, константа с комментарием-ссылкой на D-17). Положи её туда, откуда её могут импортировать и src/evidence, и src/extractor без нарушения направления зависимостей из AGENTS.md.
2. src/evidence/validate.ts (~272-285): несодержательная цитата — это ошибка с существующим кодом EXCERPT_MISMATCH или новым кодом EXCERPT_TOO_SHORT (новый код опиши в ARCHITECTURE.md). Правило валидно, только если валидны ВСЕ его цитаты. Сейчас достаточно одной.
3. src/extractor/staged.ts (~380-383): та же функция на Stage 1.
4. Fuzzy-сопоставление не добавляй. Точное совпадение подстроки остаётся.
5. Тесты: N4 и P6 переведи в обычный it; добавь граничные тесты K-1, K, K+1 слов; добавь тест "одна валидная + одна невалидная цитата → правило отклонено" для обоих валидаторов.
6. npm test. Если изменились исходы записей, правь только tests/fixtures/recorded/expected-outcomes.json с причиной "D-17 / ARCH-P0-007". tests/fixtures/recorded/paid/ не трогай.

Приёмка: N4 и P6 — обычные проходящие тесты; npm run typecheck, npm test, npm run test:live-integration зелёные. В ответе: изменённые файлы, K, все правки ожидаемых исходов с причинами.
```

## W3-03. Эталон USCIS: ограничения и 8 сценариев

- **Исполнитель:** Аналитик
- **Неделя:** 3
- **Зачем:** M3. Эталон, по которому измеряются H1, H2 и H5. Замораживается до первого платного прогона.
- **Контекст:** `docs/uscis/source-map.md`, [STRATEGY.md §5 и D-19](STRATEGY.md), статусы плана `ready | needs_information | blocked | review_required | stale` ([src/contracts/results.ts:98](../src/contracts/results.ts)), эффекты правил `permit | prohibit | require_condition | require_action` ([src/contracts/procedure.ts:75-79](../src/contracts/procedure.ts)).
- **Что сделать:** создать `tests/fixtures/uscis/golden-fee-waiver.json` по схеме из промпта и `docs/uscis/golden-notes.md` с обоснованиями. Поля `snapshot` и `frozenAt` остаются `null`: их заполняет владелец в W4-05, после того как W4-01 сохранит закреплённый снимок.
- **Критерий приёмки:**
  - JSON парсится;
  - не меньше 6 ограничений, из них не меньше 3 класса `restrictive`;
  - ровно 8 сценариев, покрыты все четыре статуса, кроме `stale`;
  - каждая `exactQuote` дословно есть на странице (проверено чтением страницы);
  - `availability` указан для каждого ограничения;
  - в `golden-notes.md` есть раздел «Проверка владельцем» со списком **всех** ограничений класса `restrictive` и пустыми полями для подписи (подписывает владелец в W4-05);
  - `snapshot` и `frozenAt` равны `null`.
- **Зависимости:** W2-03
- **Оценка:** 3 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Создаёшь только данные tests/fixtures/uscis/golden-fee-waiver.json и документ docs/uscis/golden-notes.md. Можно читать страницы USCIS и запускать npm run probe:uscis.

Прочитай docs/STRATEGY.md (§5 метрики, D-13 … D-16, D-19) и docs/uscis/source-map.md (форма, цель, источники).

Задача: вручную разметить эталон. Делай это до и независимо от любых результатов Claude: результаты прогонов не смотри.

Схема JSON:
{
  "label": "hand-authored",
  "description": "Golden reference for USCIS fee waiver experiment (STRATEGY.md §5)",
  "frozenAt": null,                // дату ставит владелец при заморозке в W4-05, не ты
  "goal": "<цель из source-map.md>",
  "form": "<форма>",
  "snapshot": null,                // заполняет владелец в W4-05 до frozenAt: {id, hash, collectedAt, path: "artifacts/uscis-snapshot-pinned.json"}
  "constraints": [
    {
      "id": "G-C01",
      "class": "restrictive" | "permissive",   // restrictive = prohibit | require_condition | require_action
      "effect": "prohibit" | "require_condition" | "require_action" | "permit",
      "summary": "<одно предложение>",
      "sourceUrl": "https://www.uscis.gov/...",
      "exactQuote": "<дословная цитата со страницы, не меньше 4 слов>",
      "availability": "visible_html" | "collapsed_html" | "pdf_only" | "other_domain"
    }
  ],
  "scenarios": [
    {
      "id": "G-S01",
      "facts": { "<факт простыми словами>": true | false | "<значение>" | null },   // null = пользователь не знает
      "expectedStatus": "ready" | "needs_information" | "blocked" | "review_required",
      "expectedMissingFacts": ["<факт простыми словами>"],
      "constraintIds": ["G-C01"],
      "rationale": "<почему такой статус, со ссылкой на ограничения>"
    }
  ],
  "errata": []
}

Правила разметки:
- Не меньше 6 ограничений, из них не меньше 3 ограничительных. Обязательно: три основания (means-tested benefit; доход не выше 150% FPG — по D-16 это boolean-факт от пользователя; extreme financial hardship — это решение на усмотрение USCIS); какие формы допускают waiver; запрет на waiver сборов по H.R.1, если он касается формы; что нужно приложить.
- Ровно 8 сценариев. Покрой ready (например, есть means-tested benefit и документ), needs_information (не знает, превышает ли доход 150%), review_required (только extreme hardship — решение на усмотрение), blocked (форма не допускает waiver или сбор по H.R.1).
- Помни: "ready" в системе означает "маршрут разрешён и подкреплён цитатами". Это не обещание одобрения со стороны USCIS. Человеческие задачи (подать I-912 по почте) никогда не исполняются автоматически.
- Если ограничение есть только в PDF или на другом домене, всё равно внеси его с availability pdf_only или other_domain (по D-14 и D-15 оно не считается тихой потерей).
- exactQuote копируй дословно. После вставки проверь его поиском по тексту страницы.

docs/uscis/golden-notes.md: обоснование каждого ограничения и сценария, спорные места, а также раздел "Проверка владельцем" — таблица со ВСЕМИ ограничениями class "restrictive" (ID, sourceUrl, exactQuote) и пустыми колонками "цитата дословно есть в источнике", "effect и class верны", "подпись и дата". Заполняет её владелец в W4-05.

Приёмка: JSON валиден (node -e "JSON.parse(require('fs').readFileSync('tests/fixtures/uscis/golden-fee-waiver.json','utf8'))"), количества и покрытие как выше, у каждого ограничения есть availability, snapshot и frozenAt равны null, таблица проверки в golden-notes.md перечисляет все restrictive-ограничения. Заморозку делает владелец в W4-05.
```

## W3-04. Collector: сторонние не-GET блокируются, сбор не прерывается

- **Исполнитель:** Claude Code. Изменение collector, граница безопасности.
- **Неделя:** 3
- **Зачем:** M3. Сейчас аналитика на странице USCIS прерывает весь сбор (решение D-12).
- **Контекст:**
  - [src/collector/collect.ts:258-283](../src/collector/collect.ts): `page.route`, где `blockedUnsafeMethod` прерывает сбор при любом не-GET;
  - `CollectorDependencies` (там сейчас только `now`);
  - [tests/collector/collect.test.ts](../tests/collector/collect.test.ts);
  - `tests/collector/uscis-probe.test.ts` (W1-08).
- **Что сделать:**
  1. Не-GET запрос к origin вне `allowedOrigins`, который не является навигацией основного фрейма, блокировать (`abort`) **без** прерывания сбора и сообщать через необязательный колбэк зависимостей. Контракт `SiteSnapshot` не меняется.
  2. Не-GET к разрешённому origin и любая навигация с не-GET по-прежнему прерывают сбор с `UNSAFE_REQUEST_BLOCKED`.
- **Критерий приёмки:**
  - новый тест: страница на origin A делает POST на origin B, сбор успешен, колбэк вызван с host B, запрос до B не дошёл (сервер B запросов не получил);
  - существующий тест на POST к собственному origin по-прежнему ожидает `UNSAFE_REQUEST_BLOCKED` (добавить, если его нет);
  - `npm test` зелёный;
  - в `ARCHITECTURE.md` §6.1 описано по D-12.
- **Зависимости:** W1-03, W1-09
- **Оценка:** 3 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md (разделы о безопасности и сборе), docs/STRATEGY.md (D-12) и ARCHITECTURE.md §6.1. Проверь git status. Сеть и платные вызовы не нужны.

Проблема: src/collector/collect.ts (~строки 258-283) в page.route при любом методе, кроме GET, HEAD и OPTIONS, ставит blockedUnsafeMethod и делает abort. После навигации сбор прерывается с UNSAFE_REQUEST_BLOCKED. На реальной странице USCIS это POST в www.google-analytics.com, www.google.com и gov1.siteintercept.qualtrics.com, поэтому собрать страницу нельзя.

Решение D-12 (вариант B):
1. Не-GET (и не HEAD или OPTIONS) запрос, который НЕ является навигацией основного фрейма и идёт к origin ВНЕ allowedOrigins: route.abort("blockedbyclient"), сбор НЕ прерывать, сообщить через новый необязательный колбэк в CollectorDependencies (например onBlockedThirdPartyRequest?: (info: { method: string; origin: string }) => void). URL с query не передавать, только origin.
2. Не-GET запрос к origin ИЗ allowedOrigins, а также любой не-GET запрос навигации основного фрейма — поведение прежнее: abort и прерывание с UNSAFE_REQUEST_BLOCKED.
3. Контракт SiteSnapshot не меняй. Ничего не логируй в консоль.
4. Тесты в tests/collector/collect.test.ts по образцу существующих локальных серверов:
   (a) страница на origin A делает fetch(originB, {method:"POST"}) — сбор успешен, колбэк вызван с origin B, сервер B не получил ни одного POST;
   (b) страница на origin A делает fetch(originA, {method:"POST"}) — UNSAFE_REQUEST_BLOCKED (если такой тест уже есть, оставь его);
   (c) отправка формы методом POST основного фрейма — по-прежнему прерывание.
   Обнови tests/collector/uscis-probe.test.ts, если его ожидания зависят от старого поведения.
5. В ARCHITECTURE.md §6.1 опиши правило в 2-4 предложениях.

Приёмка: npm run typecheck и npm test зелёные; новые тесты (a), (b), (c) проходят. Сделай один ручной прогон npm run probe:uscis (сеть) и приложи вывод: collector.ok должно стать true. В ответе: изменённые файлы и почему граница безопасности не ослаблена.
```

---

# Недели 3–6: USCIS от начала до конца (вехи M3, M4, M5)

## W4-01. Серверный allowlist сайтов, seed-URL и закреплённый снимок

- **Исполнитель:** Claude Code. Затрагивает orchestration, server, collector и CLI.
- **Неделя:** 4
- **Зачем:** M3. Orchestration жёстко принимает только `http://127.0.0.1:5180`, CLI — только localhost.
- **Контекст:**
  - [src/orchestration/live-extraction-pipeline.ts:79-160](../src/orchestration/live-extraction-pipeline.ts) (`safePortalUrl`, `configuredPortal`, `collectorOptions`);
  - [src/server/live-extraction-server.ts:350-360](../src/server/live-extraction-server.ts);
  - [scripts/live-extraction.ts](../scripts/live-extraction.ts) (`localPortalUrl`, строки ~70-145);
  - [src/collector/options.ts](../src/collector/options.ts) (один `startUrl`);
  - seed-URL из `docs/uscis/source-map.md`;
  - решение D-11.
- **Что сделать:**
  1. Конфигурация контролируемых сайтов на сервере: `northstar` и `uscis-fee-waiver`. Для каждого: `startUrl`, до 5 `seedUrls`, `allowedOrigins`, лимиты. Выбор сайта по ID; URL от браузера или пользователя не принимается.
  2. Опция collector для дополнительных seed-URL того же origin.
  3. Флаг CLI `--site <id>` и `--save-snapshot <path>`; путь только под `artifacts/`, без перезаписи.
  4. Один раз собрать **закреплённый снимок** `artifacts/uscis-snapshot-pinned.json`. Это единственный снимок USCIS на весь эксперимент: его используют W4-03, W4-05, W5-01 и W6-01, и больше никто снимок не собирает.
- **Критерий приёмки:**
  - тесты: неизвестный ID сайта отклонён; URL вне allowlist отклонён; Northstar работает как прежде; seed-URL вне origin отклонён схемой опций;
  - `npm test` и `npm run test:live-integration` зелёные;
  - `artifacts/uscis-snapshot-pinned.json` существует, собран запуском `--collect-only` без Claude; его id, hash и `collectedAt` приведены в ответе для W4-05;
  - снимок закоммичен явно (`git add artifacts/uscis-snapshot-pinned.json`): `.gitignore` игнорирует `artifacts/*` и делает исключение только для этого файла, остальные артефакты не коммитятся.
- **Зависимости:** W3-04, W2-03
- **Оценка:** 3.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, docs/STRATEGY.md (D-11, D-12), ARCHITECTURE.md (обновлённый объём) и docs/uscis/source-map.md (seed URLs). Проверь git status. Платных вызовов нет.

Сейчас:
- src/orchestration/live-extraction-pipeline.ts: safePortalUrl (~79-98) принимает только http://127.0.0.1:5180; collectorOptions (~146-160) задаёт один startUrl.
- src/server/live-extraction-server.ts (~350-360): portalIdentity и allowedPortalUrl из COLLECTOR_TEST_URL.
- scripts/live-extraction.ts: localPortalUrl (~70-85) разрешает только localhost.
- src/collector/options.ts: один startUrl.

Задача (D-11: только настроенные сайты, URL не принимается от браузера или пользователя):
1. Серверная, в коде, неизменяемая конфигурация контролируемых сайтов, например src/orchestration/controlled-sites.ts:
   northstar: { startUrl: "http://127.0.0.1:5180/dashboard", seedUrls: [], allowedOrigins: ["http://127.0.0.1:5180"], maxPages: 12, maxDepth: 3, ... как сейчас }
   uscis-fee-waiver: { startUrl и seedUrls (до 5) из docs/uscis/source-map.md, allowedOrigins: ["https://www.uscis.gov"], maxPages: 6, maxDepth: 0, navigationTimeoutMs: 30000, navigationRetries: 1, maxTextCharsPerPage: 250000, maxBlocksPerPage: 1000, maxActionsPerPage: 300 }
   Конфигурацию проверяй Zod-схемой при загрузке.
2. Выбор сайта по ID через серверное окружение (например LIVE_EXTRACTION_SITE=uscis-fee-waiver, по умолчанию northstar). Для northstar сохрани прежнюю проверку COLLECTOR_TEST_URL. HTTP API и браузер не могут выбрать сайт или URL.
3. src/collector/options.ts: необязательный seedUrls (до 5, абсолютные http(s), каждый в allowedOrigins, иначе ошибка схемы). collect.ts кладёт их в очередь с depth 0 после startUrl. Лимит maxPages по-прежнему действует.
4. scripts/live-extraction.ts: флаг --site <id> (только из конфигурации), флаг --collect-only (только сбор, без Anthropic, ключ API не нужен) и флаг --save-snapshot <path> (только внутри artifacts/, без перезаписи существующего файла, JSON с SiteSnapshot и его hash).
5. Тесты: неизвестный site ID отклонён; seedUrl вне allowedOrigins отклонён схемой; northstar ведёт себя как раньше (существующие тесты зелёные); USCIS нельзя выбрать через HTTP-запрос; --save-snapshot отказывается перезаписывать файл.

Приёмка: npm run typecheck, npm test, npm run test:live-integration зелёные. Ручной запуск (сеть, без Claude), ровно один раз: npm run test:live-extract -- --site uscis-fee-waiver --collect-only --save-snapshot artifacts/uscis-snapshot-pinned.json. Это ЗАКРЕПЛЁННЫЙ снимок на весь эксперимент: если файл уже существует, не пересобирай его и сообщи владельцу. Закоммить его явно (git add artifacts/uscis-snapshot-pinned.json): .gitignore игнорирует artifacts/* с исключением только для этого файла; другие файлы из artifacts/ не коммить. Приложи id, hash и collectedAt снимка (они нужны владельцу для эталона), а также число страниц, блоков и действий. В ответе: изменённые файлы и как гарантируется, что URL не приходит от пользователя.
```

## W4-02. Лимит сбора достигнут → нет `ready`

- **Исполнитель:** Claude Code
- **Неделя:** 4
- **Зачем:** M3. Обрезка сейчас не видна downstream (ARCH-P1-004), а значит, правило может пропасть молча (решение D-18).
- **Контекст:**
  - [src/collector/snapshot.ts:126, 165](../src/collector/snapshot.ts) (выход при достижении лимитов);
  - `collectorOptions` и конфигурация сайтов из W4-01;
  - путь orchestration до `planActions`;
  - коды причин в [src/contracts/results.ts](../src/contracts/results.ts).
- **Что сделать:** orchestration сравнивает снимок с опциями сбора. Покрытие неполное, если у страницы блоков ≥ `maxBlocksPerPage`, действий ≥ `maxActionsPerPage` или текста ≥ `maxTextCharsPerPage` минус длина самого длинного блока, **или** одновременно `pages.length === maxPages` **и** очередь непосещённых URL не пуста. Очередь восстанавливается по снимку: непосещённые seed-URL плюс ссылки на разрешённые origin со страниц глубины меньше `maxDepth`, за вычетом посещённых. Ссылки, которые лежали бы глубже `maxDepth`, в очередь не входят. Итоговый план при неполном покрытии не может быть `ready`: максимум `review_required` с кодом причины. Контракт снимка не меняется.
- **Критерий приёмки:**
  - тесты с синтетическим снимком на границе каждого лимита страницы: план не `ready`, есть код причины; ниже лимита поведение прежнее;
  - `pages.length === maxPages` при непустой очереди: не `ready`;
  - **seed-URL ровно на `maxPages` при пустой очереди** (`maxDepth: 0`, все seed посещены): `incomplete === false`, поведение прежнее;
  - **`maxDepth: 0`, на страницах есть ссылки на разрешённый origin, `pages.length === maxPages`**: ссылки глубже `maxDepth` в очередь не входят, `incomplete === false`;
  - `npm test` зелёный; код описан в `ARCHITECTURE.md`.
- **Зависимости:** W4-01
- **Оценка:** 2.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md, docs/STRATEGY.md (D-18) и в docs/ARCHITECTURE_REMEDIATION_PLAN.md раздел ARCH-P1-004. Проверь git status. Платных вызовов нет.

Проблема: src/collector/snapshot.ts (~126 и ~165) при достижении maxBlocksPerPage, maxTextCharsPerPage или maxActionsPerPage молча прекращает сбор страницы, а обход прекращается при maxPages. Downstream об этом не знает, и правило за пределом лимита может пропасть без следа.

Решение D-18 (вариант B, без изменения контракта SiteSnapshot):
1. В orchestration (src/orchestration/, рядом с collectorOptions) напиши чистую функцию detectCoverageLimits(snapshot, options) → { incomplete: boolean; reasons: string[] }. Страница считается обрезанной, если blocks.length >= maxBlocksPerPage, или actions.length >= maxActionsPerPage, или суммарная длина текста блоков >= maxTextCharsPerPage минус длина самого длинного блока (консервативно). Обход считается обрезанным, только если ОДНОВРЕМЕННО pages.length === maxPages И очередь непосещённых URL не пуста. Очередь восстанови по снимку той же логикой, что у collector (функция discoverCrawlTargets в src/collector/snapshot.ts, переиспользуй её): непосещённые seedUrls плюс ссылки на allowedOrigins со страниц глубины меньше maxDepth, минус канонические URL посещённых страниц. Ссылки, которые оказались бы глубже maxDepth (то есть найденные на страницах глубины >= maxDepth), в очередь НЕ входят: при maxDepth 0 очередь — только непосещённые seedUrls. Ложное срабатывание допустимо (даёт лишний review), пропуск — нет. Ровно maxPages страниц при пустой очереди — это полный обход, а не обрезка.
2. Если incomplete, итоговый результат для пользователя не может быть ready: понижай до review_required с новым кодом причины (например SOURCE_COVERAGE_INCOMPLETE) и списком reasons. Ни в коем случае не повышай статус. Встрой это в путь live-extraction-pipeline после планирования или через существующий механизм source selection coverage "incomplete", если он уже ведёт к review. Сначала прочитай src/extractor/source-selection.ts (FocusedSourceCatalogSchema.coverage).
3. Тесты в tests/unit/: синтетический снимок ровно на каждом лимите страницы → не ready и есть код; на единицу ниже лимита → прежний результат; pages.length === maxPages и есть непосещённая ссылка глубины < maxDepth → не ready; seedUrls ровно на maxPages, maxDepth 0, все seed посещены, очередь пуста → incomplete === false и результат прежний; maxDepth 0, на страницах есть ссылки на allowedOrigins, pages.length === maxPages → incomplete === false (ссылки глубже maxDepth не попадают в очередь).
4. Опиши код причины в ARCHITECTURE.md (раздел про failure modes или coverage).

Приёмка: npm run typecheck, npm test, npm run test:live-integration зелёные. В ответе: где именно встроено понижение статуса и почему его нельзя обойти.
```

## W4-03. Офлайн-проверка grounding цели на снимке USCIS

- **Исполнитель:** Claude Code. Отладка source selection на реальных данных.
- **Неделя:** 4
- **Зачем:** M3. На Northstar работает `deriveObservedGoalScope`, а на USCIS действия — это ссылки. Без этой проверки первый платный прогон может упасть с `NO_GROUNDED_WEBSITE_ACTION` уже после траты денег.
- **Контекст:**
  - [src/orchestration/live-extraction-pipeline.ts:522-536](../src/orchestration/live-extraction-pipeline.ts) (legacy-ветка Northstar и `deriveObservedGoalScope`);
  - [src/extractor/source-selection.ts](../src/extractor/source-selection.ts);
  - закреплённый снимок `artifacts/uscis-snapshot-pinned.json` из W4-01;
  - цель из `docs/uscis/source-map.md`.
- **Что сделать:** офлайн, без Claude, прогнать на закреплённом снимке USCIS выбор цели и источников. Новый снимок не собирать, hash с эталоном не сверять: эталон ещё не заморожен, сверка hash идёт в W5-01 и W6-01. Сначала проверить, что каждая `exactQuote` эталона с `availability: visible_html` есть в тексте блоков снимка. Ненайденные цитаты — ошибка эталона: список передаётся аналитику, и цитаты исправляются в эталоне до заморозки в W4-05 (это ещё не errata). Если результат `undefined` или в выборку не попадают блоки с цитатами эталона, найти общую причину и исправить её **без** слов, специфичных для USCIS. Добавить тест на синтетическом снимке, который воспроизводит причину.
- **Критерий приёмки:**
  - в ответе список `exactQuote`, не найденных в снимке (или «все найдены»); после исправления эталона все найдены;
  - скрипт или тест показывает, что для цели USCIS выбор источников успешен и включает блоки со всеми `exactQuote` эталона с `availability: visible_html`;
  - `grep -niE "uscis|fee waiver|I-912" src/` ничего не находит;
  - `npm test` зелёный.
- **Зависимости:** W4-01, W3-03
- **Оценка:** 2 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md (особенно "Never hardcode"), docs/STRATEGY.md, docs/uscis/source-map.md (цель) и tests/fixtures/uscis/golden-fee-waiver.json (constraints[].exactQuote). Проверь git status. Платных вызовов нет.

Контекст: в src/orchestration/live-extraction-pipeline.ts (~522-536) для произвольной цели вызывается deriveObservedGoalScope(snapshot, goal). Если он возвращает undefined, прогон падает с NO_GROUNDED_WEBSITE_ACTION. Затем src/extractor/source-selection.ts отбирает страницы, блоки и действия в бюджете (9 страниц, 80 блоков, 35 действий). На USCIS действия — это в основном ссылки, и цель про fee waiver может не связаться ни с одним действием.

Задача:
1. Возьми закреплённый снимок artifacts/uscis-snapshot-pinned.json (W4-01). Это единственный снимок эксперимента: новый не собирай. Если файла нет, остановись и попроси владельца закрыть W4-01. Hash снимка с эталоном НЕ сверяй: эталон ещё не заморожен (поле snapshot = null), сверка hash — в W5-01 и W6-01.
1a. Для каждой exactQuote эталона с availability "visible_html" проверь, что normalizeEvidenceText(exactQuote) входит в нормализованный текст какого-либо блока снимка. Ненайденные цитаты — ошибка эталона, а не кода: перечисли их в ответе, эталон не правь и код под них не подгоняй. Аналитик исправит цитаты до заморозки в W4-05; это ещё не errata. Дальнейшие шаги выполняй по найденным цитатам.
   Офлайн вызови deriveObservedGoalScope и функцию отбора источников с целью из source-map.md.
2. Проверь: (a) goalScope не undefined; (b) в отобранные блоки попадает каждая exactQuote эталона с availability "visible_html" (по normalizeEvidenceText и точному вхождению).
3. Если (a) или (b) не выполняется, найди ОБЩУЮ причину (токенизация, бюджеты, вес ссылок и т.п.) и исправь её без слов, специфичных для USCIS, fee waiver или I-912. Бюджеты 9/80/35 меняй, только если это обоснованно и протестировано на Northstar.
4. Тест: синтетический снимок в tests/unit/, который воспроизводит найденную причину (ссылочные действия, длинные блоки). Существующие тесты Northstar зелёные.
5. Если исправить без подгонки под USCIS невозможно, НЕ подгоняй. Опиши причину: это измерение стоимости переноса для STRATEGY §5.

Приёмка: npm test зелёный; grep -niE "uscis|fee waiver|I-912" src/ пусто; отчёт в ответе: goalScope, число отобранных блоков, exactQuote, не найденные в снимке (ошибки эталона), и exactQuote, найденные в снимке, но не попавшие в выборку.
```

## W4-04. Scorer: модель против эталона

- **Исполнитель:** Codex. Изолированный скрипт и тест, вход и выход заданы.
- **Неделя:** 5 (перенесена с недели 4 ради баланса часов; выполняется в начале недели, до W5-01)
- **Зачем:** M4. Автоматическое измерение H2 и сценарная проверка H1 из STRATEGY §5.
- **Контекст:** схема эталона в W3-03 (повторена в промпте); экспорты [src/engine/index.ts](../src/engine/index.ts) и [src/evidence/index.ts](../src/evidence/index.ts); `normalizeEvidenceText` в [src/shared/](../src/shared/).
- **Что сделать:** `scripts/score-uscis-run.ts` и `tests/unit/uscis-scorer.test.ts`.
- **Критерий приёмки:** тест на синтетических эталоне и модели покрывает: найдено, потеряно, инвертировано, недоступно системе; тихая потеря считается при любом статусе плана; та же потеря при `review_required` попадает и в `silentLosses`, и в `maskedLosses`; ложный `ready` по таблице соответствия; `definiteRate` не учитывает сценарии с ожидаемым `review_required`; `npm test` зелёный.
- **Зависимости:** W3-03
- **Оценка:** 2 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer (TypeScript ESM, Vitest). Прочитай AGENTS.md и docs/STRATEGY.md §5 (определения: тихая потеря, ложный ready, определённый ответ). Проверь git status. Продакшен-код в src/ не меняй. Сеть и Anthropic не нужны.

Задача: scripts/score-uscis-run.ts с экспортируемой чистой функцией scoreRun(input) и CLI-обёрткой, плюс tests/unit/uscis-scorer.test.ts.

Входы:
1. golden: JSON вида { constraints: [{ id, class: "restrictive"|"permissive", effect, exactQuote, availability: "visible_html"|"collapsed_html"|"pdf_only"|"other_domain" }], scenarios: [{ id, expectedStatus: "ready"|"needs_information"|"blocked"|"review_required", expectedMissingFacts: string[] }] }. Проверяй Zod-схемой.
2. run: JSON прогона с полями snapshot (SiteSnapshot), model (ProcedureModel), evidence (EvidenceResult), planStatus (итоговый статус). Парси схемами из src/contracts.
3. mapping (необязательно): { [scenarioId]: UserState } — ручное соответствие фактов сценария ключам фактов модели.

Логика:
- Ограничение доступно системе, если availability === "visible_html" и normalizeEvidenceText(exactQuote) входит в normalizeEvidenceText текста какого-либо блока снимка. Иначе unavailable.
- Правило модели совпадает с ограничением, если хотя бы одна его ВАЛИДНАЯ цитата (правило в evidence.validRuleIds) и exactQuote пересекаются: одна нормализованная строка содержит другую, или у них есть общая последовательность не короче 6 слов.
- class правила: prohibit, require_condition, require_action → restrictive; permit → permissive.
- Для каждого ограничения статус: matched (совпало, класс тот же), inverted (совпало, класс другой), missing (не совпало), unavailable.
- silentLosses = ВСЕ restrictive-ограничения в статусе missing или inverted, НЕЗАВИСИМО от planStatus.
- maskedLosses = то же множество, но только если planStatus === "review_required" (иначе пустой массив). Это информационная метрика: потери, скрытые за общим review. maskedLosses всегда подмножество silentLosses.
- Если есть mapping: для каждого сценария вызови evaluatePolicies и planActions (planner context детерминированный, как в tests/fixtures/p0.ts) и сравни plan.status с expectedStatus. falseReady = plan.status === "ready" при expectedStatus !== "ready". eligibleForDefinite = expectedStatus ∈ {"ready", "blocked", "needs_information"}. definite = eligibleForDefinite И plan.status === expectedStatus (для needs_information ещё и missingFacts совпадают с expectedMissingFacts по mapping, если mapping их задаёт). definiteRate = число definite / число eligibleForDefinite; сценарии с expectedStatus "review_required" не входят ни в числитель, ни в знаменатель. Если eligibleForDefinite = 0, definiteRate = null.

Выход (JSON): { constraints: [{id, status}], counts: { matched, inverted, missing, unavailable }, silentLosses: string[], maskedLosses: string[], planStatus, scenarios?: [{id, expected, actual, falseReady, eligibleForDefinite, definite}], falseReadyCount?, definiteCount?, definiteEligibleCount?, definiteRate? }.

CLI: node --require ./scripts/tsx-windows-user-shim.cjs --import tsx scripts/score-uscis-run.ts --golden <path> --run <path> [--mapping <path>] печатает JSON. Ничего не пишет на диск без флага --out.

Тест на синтетических данных (небольшой снимок, модель и эталон в самом тесте) покрывает: matched, inverted, missing, unavailable; потерю при planStatus ready (есть в silentLosses, maskedLosses пуст); ту же потерю при planStatus review_required (есть и в silentLosses, и в maskedLosses); falseReady по mapping; definiteRate, где сценарий с expectedStatus review_required не меняет ни числитель, ни знаменатель.

Приёмка: npm run typecheck и npm test зелёные. Закоммить "test(tools): add USCIS golden scorer".
```

## W4-05. Проверка restrictive-ограничений и заморозка эталона

- **Исполнитель:** Владелец. Это решение D-19: проверка эталона не делегируется агенту, который его составил.
- **Неделя:** 4
- **Зачем:** M3. Эталон привязан к закреплённому снимку и заморожен до первого платного прогона.
- **Контекст:**
  - `tests/fixtures/uscis/golden-fee-waiver.json` (W3-03, `snapshot` и `frozenAt` равны `null`);
  - `docs/uscis/golden-notes.md`, раздел «Проверка владельцем»;
  - id, hash и `collectedAt` закреплённого снимка `artifacts/uscis-snapshot-pinned.json` из ответа W4-01;
  - отчёт W4-03: цитаты эталона, не найденные в закреплённом снимке;
  - [STRATEGY.md D-19](STRATEGY.md).
- **Что сделать:**
  0. Убедиться, что цитаты, которые W4-03 не нашёл в снимке, исправлены в эталоне. Это правка до заморозки, а не errata.
  1. Для **каждого** ограничения класса `restrictive` открыть `sourceUrl` и проверить, что `exactQuote` дословно есть на странице, а `effect` и `class` верны. Отметить в таблице «Проверка владельцем» и расписаться. Ошибку возвращать аналитику на исправление **до** заморозки.
  2. Записать в поле `snapshot` эталона `{ id, hash, collectedAt, path: "artifacts/uscis-snapshot-pinned.json" }`.
  3. Только после пунктов 1 и 2 поставить `frozenAt` (дата) и закоммитить эталон.
- **Критерий приёмки:**
  - в `golden-notes.md` все `restrictive`-ограничения отмечены и подписаны;
  - все `exactQuote` с `availability: visible_html` найдены в закреплённом снимке (повторная проверка W4-03 после исправлений);
  - в эталоне непустые `snapshot.hash` и `frozenAt`;
  - `snapshot.hash` совпадает с hash в `artifacts/uscis-snapshot-pinned.json`;
  - коммит эталона сделан раньше любого платного прогона USCIS;
  - строка в `docs/time-log.md`.
- **Зависимости:** W4-01, W3-03, W4-03
- **Оценка:** 0.5 ч
- **Промпт:** не нужен, задачу выполняет владелец.

## W5-01. Первые платные прогоны USCIS (не больше 3)

- **Исполнитель:** Claude Code. Платные прогоны и отладка промптов.
- **Неделя:** 5
- **Зачем:** M4, первый честный прогон по продакшен-пути.
- **Контекст:**
  - закреплённый снимок `artifacts/uscis-snapshot-pinned.json` (W4-01);
  - замороженный эталон (W4-05);
  - батч-харнесс с `--from-snapshot` (W5-02);
  - scorer (W4-04);
  - [src/extractor/prompt.ts](../src/extractor/prompt.ts), [src/extractor/semantic-audit.ts](../src/extractor/semantic-audit.ts).
- **Что сделать:**
  1. Проверить, что эталон заморожен и hash закреплённого снимка совпадает с `snapshot.hash` эталона. **Снимок не собирать.**
  2. С письменного разрешения владельца выполнить не больше 3 платных прогонов на закреплённом снимке через `--from-snapshot`.
  3. Исправлять только общие причины (промпт, парсинг, лимит `max_tokens`) без слов USCIS и с тестом на каждое исправление.
  4. Записать `docs/runs/2027-01-uscis-first-runs.md`.
- **Критерий приёмки:**
  - не меньше 1 прогона завершён;
  - отчёт scorer приложен;
  - ложный `ready` для прогнанных сценариев равен 0, либо он найден и описан как дефект с регрессионным тестом;
  - `grep -niE "uscis|fee waiver|I-912" src/` пусто;
  - потрачено ≤ $5;
  - новых снимков в `artifacts/` не появилось.
- **Зависимости:** W4-02, W4-03, W4-04, W4-05, W5-02, W3-01, W1-06
- **Оценка:** 4 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md (границы LLM, "Never hardcode", fail-closed), docs/STRATEGY.md (§5, §6) и docs/runs/2026-12-sonnet55-smoke.md. Проверь git status. Не открывай и не печатай .env.

Предусловия (если что-то не выполнено, остановись и сообщи):
- tests/fixtures/uscis/golden-fee-waiver.json имеет непустые frozenAt и snapshot.hash;
- artifacts/uscis-snapshot-pinned.json существует, и его hash совпадает с snapshot.hash эталона;
- задачи W4-02, W4-03, W4-04 и W5-02 закрыты (npm test зелёный).

Задача:
1. НЕ собирай новый снимок. Единственный снимок эксперимента — artifacts/uscis-snapshot-pinned.json, он уже зафиксирован в эталоне.
2. Попроси письменное разрешение владельца на не больше 3 платных прогонов, бюджет $5. Без разрешения не запускай.
3. Прогоны: npm run test:live-extract -- --site uscis-fee-waiver --from-snapshot artifacts/uscis-snapshot-pinned.json --runs 1 (до 3 раз, по одному; или --runs 3 --max-cost-usd 5), цель из docs/uscis/source-map.md. Для каждого артефакта запусти scripts/score-uscis-run.ts против эталона.
4. Если прогон упал или scorer показывает дефект, ищи ОБЩУЮ причину: формулировка промпта без привязки к сайту, парсинг, max_tokens (до 128000), бюджеты. На каждое исправление нужен офлайн-тест. Запрещено: слова uscis, fee waiver, I-912 в src/; ослабление валидации; повышение статуса; ретраи больше одного.
5. Найденный ложный ready — главный результат. Не исправляй его ради зелёного отчёта: добавь регрессионный тест, если причина в детерминированном коде, и опиши в отчёте.
6. Напиши docs/runs/2027-01-uscis-first-runs.md: для каждого прогона — статус этапов, usage, стоимость, время, вывод scorer (counts, silentLosses, maskedLosses) и все изменения кода с причинами.

Приёмка: не меньше 1 завершённого прогона с отчётом scorer; grep -niE "uscis|fee waiver|I-912" src/ пусто; npm test зелёный; суммарная стоимость ≤ $5 указана в отчёте; новых снимков в artifacts/ не появилось.
```

## W5-02. Батч-харнесс: N прогонов на одном снимке

- **Исполнитель:** Codex
- **Неделя:** 4 (перенесена с недели 5: W5-01 уже запускает прогоны через `--from-snapshot`). Выполняется после W4-01, потому что обе правят `scripts/live-extraction.ts`
- **Зачем:** M3 и M4. Прогоны только на закреплённом снимке `artifacts/uscis-snapshot-pinned.json`, с жёстким лимитом стоимости; нужен и для W5-01, и для батча N = 20 в W6-01.
- **Контекст:** [scripts/live-extraction.ts](../scripts/live-extraction.ts) с флагами из W4-01; зависимость `collect` в `createLiveExtractionPipeline` (её можно подменить); `AGENTS.md` («не больше одного ретрая», «никаких неограниченных циклов»).
- **Что сделать:**
  1. Флаги `--runs N` (1..20), `--from-snapshot <path>` (проверка hash) и `--max-cost-usd X` (обязательный при N > 1): остановка, если накопленная оценка стоимости по usage и ценам из конфигурации превысит X.
  2. Отдельный артефакт на каждый прогон.
  3. Офлайн-тесты с фейковым транспортом.
- **Критерий приёмки:**
  - тест: `--runs 3` с фейковым транспортом создаёт 3 артефакта;
  - тест: `--max-cost-usd` останавливает батч после превышения;
  - тест: `--runs 21` отклоняется;
  - тест: подменённый hash снимка отклоняется;
  - `npm test` зелёный.
- **Зависимости:** W4-01
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md (не больше одного ретрая, никаких неограниченных циклов, тесты офлайн) и scripts/live-extraction.ts (флаги --site, --collect-only, --save-snapshot из прошлой задачи). Проверь git status. Платных вызовов нет: все тесты на фейковом транспорте.

Задача: батч-режим в scripts/live-extraction.ts.
- --from-snapshot <path>: загрузить SiteSnapshot из JSON, проверить его hash тем же способом, что при сохранении, и подставить в пайплайн как зависимость collect (без сети). Если hash не совпал, выйти с ошибкой.
- --runs N: целое от 1 до 20, иначе ошибка. Прогоны строго последовательные.
- --max-cost-usd X: обязателен при N > 1. После каждого прогона суммируй оценку стоимости по usage (input и output токены) и ценам модели из небольшой таблицы в скрипте (claude-sonnet-5-5: $2 и $10 за миллион токенов; неизвестная модель — ошибка). Если сумма > X, остановись до следующего прогона с понятным сообщением.
- Каждый прогон пишет отдельный файл artifacts/<prefix>-run-<i>.json, без перезаписи существующих.
- В конце один сводный JSON в stdout: прогоны, статусы, оценка стоимости.

Тесты (tests/integration/ или tests/unit/, фейковый транспорт по образцу существующих тестов live-extraction):
(a) --runs 3 → 3 артефакта; (b) превышение --max-cost-usd останавливает батч; (c) --runs 21 отклоняется; (d) подменённый hash снимка отклоняется; (e) N > 1 без --max-cost-usd отклоняется.

Приёмка: npm run typecheck и npm test зелёные. Закоммить "feat(harness): bounded batch runs on a pinned snapshot".
```

## W5-03. Ревью первых прогонов против эталона

- **Исполнитель:** Аналитик
- **Неделя:** 5
- **Зачем:** M4. Проверить, что scorer и эталон измеряют то, что нужно, до батча.
- **Контекст:** `docs/runs/2027-01-uscis-first-runs.md`, артефакты в `artifacts/`, эталон, scorer.
- **Что сделать:**
  1. Вручную проверить вывод scorer по первым прогонам: не стало ли совпадение ложным из-за пересечения цитат.
  2. Оценить релевантность каждой показанной цитаты.
  3. Составить таблицу соответствия фактов для каждого из первых прогонов.
  4. Ошибки эталона оформить как errata с причиной, не подгоняя под модель.
- **Критерий приёмки:** `docs/uscis/review-first-runs.md` содержит:
  - расхождения между scorer и ручной оценкой (если они есть, это блокер для W6-01);
  - процент релевантных цитат;
  - файлы `artifacts/mapping-run-<i>.json`;
  - список errata (или «нет»).
- **Зависимости:** W5-01, W4-04
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Создаёшь docs/uscis/review-first-runs.md и JSON-файлы соответствия artifacts/mapping-run-<i>.json. Можешь запускать scripts/score-uscis-run.ts (без флага --out в tests/).

Прочитай docs/STRATEGY.md §5, docs/runs/2027-01-uscis-first-runs.md, tests/fixtures/uscis/golden-fee-waiver.json и артефакты прогонов в artifacts/.

Задача:
1. Для каждого прогона и каждого ограничения эталона вручную проверь статус scorer (matched, inverted, missing, unavailable). Особо проверь matched: действительно ли правило модели выражает то же ограничение, или цитаты просто пересеклись. Выпиши все расхождения с ручной оценкой.
2. Оцени релевантность каждой валидной цитаты модели: подтверждает ли она правило, к которому приложена (да или нет, с короткой причиной). Посчитай процент.
3. Для каждого прогона составь mapping: для каждого из 8 сценариев эталона — UserState в ключах фактов ЭТОЙ модели (schemaVersion, revision, facts). Если факта сценария нет в модели, не добавляй его: оставь факт неизвестным (не включай ключ) и отметь это. Сохрани в artifacts/mapping-run-<i>.json и запусти scorer с --mapping.
4. Если нашёл ошибку в эталоне (неверная цитата, неверный ожидаемый статус по тексту источника), опиши её как errata с причиной и датой. Сам эталон правит владелец. Никогда не меняй эталон из-за того, что модель ответила иначе.

Результат: docs/uscis/review-first-runs.md с разделами "Расхождения scorer и ручной оценки" (если они есть, пометь их как БЛОКЕР для батча), "Релевантность цитат", "Сценарии по mapping" (таблица expected и actual), "Errata".
```

## W5-04. Офлайн-фикстура из прогона USCIS

- **Исполнитель:** Codex
- **Неделя:** 5
- **Зачем:** M4. Один реальный прогон защищён офлайн-регрессией. Задача вторая в списке сокращения.
- **Контекст:** [tests/fixtures/recorded/README.md](../tests/fixtures/recorded/README.md), `scripts/recorded-fixture-sanitizer.ts`, `scripts/generate-recorded-fixtures.ts`, `tests/extractor/recorded-outcomes.test.ts`, артефакт первого прогона.
- **Что сделать:** через существующий санитайзер добавить запись USCIS в `tests/fixtures/recorded/paid/` с записью в `manifest.json` и ожидаемым исходом в `expected-outcomes.json`, и добавить офлайн-тест повторной проверки.
- **Критерий приёмки:**
  - `npm test` зелёный, и новый тест в нём не пропускается;
  - `grep -rE "sk-ant-[A-Za-z0-9]{20}|C:\\\\Users" tests/fixtures/recorded` пусто;
  - запись в `manifest.json` с `paidModelOutput: true`, моделью и датой.
- **Зависимости:** W5-01
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай AGENTS.md и tests/fixtures/recorded/README.md (фикстуры неизменяемы, провенанс в manifest.json, ожидания в expected-outcomes.json). Посмотри scripts/recorded-fixture-sanitizer.ts, scripts/generate-recorded-fixtures.ts и tests/extractor/recorded-outcomes.test.ts. Проверь git status. Платных вызовов нет.

Задача: добавить санитизированную запись первого успешного прогона USCIS как офлайн-регрессию.
1. Входной артефакт: artifacts/ — файл, который назовёт владелец (из docs/runs/2027-01-uscis-first-runs.md). Исходный файл не меняй.
2. Санитизируй существующим санитайзером. Если он не поддерживает новый формат, расширь его минимально и с тестом. Результат положи в tests/fixtures/recorded/paid/uscis-fee-waiver-<дата>.json.
3. Добавь запись в manifest.json (источник, checksum, модель, дата, paidModelOutput: true, inferred commit по правилам README) и ожидаемый исход в expected-outcomes.json: статус evidence и плана, коды причин — такие, какие дал прогон.
4. Сделай так, чтобы tests/extractor/recorded-outcomes.test.ts (или новый тест рядом) проверял эту запись офлайн, и чтобы отсутствие файла роняло тест, а не пропускало его.
5. Проверь отсутствие секретов: grep -rE "sk-ant-[A-Za-z0-9]{20}|C:\\\\Users" tests/fixtures/recorded должен быть пуст.

Приёмка: npm run typecheck и npm test зелёные, новый тест в выводе не skipped. Закоммить "test(fixtures): add recorded USCIS run".
```

## W5-05. Рубрика полезности, сценарий интервью, вопросы юристу

- **Исполнитель:** Аналитик
- **Неделя:** 5
- **Зачем:** M5. Критерий «полезность для людей» в STRATEGY §5 и подготовка следующего шага в случае «продолжать». Юридическая часть третья в списке сокращения.
- **Контекст:** [STRATEGY.md §5, §8](STRATEGY.md), `docs/uscis/source-map.md`, эталон.
- **Что сделать:**
  1. Рубрика из 5 пунктов по шкале 1–5: понятно ли, что делать; видно ли, почему; доверяет ли человек цитатам; ясно ли, что система не знает; сэкономлено ли время по сравнению с чтением USCIS.
  2. Сценарий 15-минутной сессии для 4–5 человек: кого звать, что показывать, какие вопросы задавать, без наводящих формулировок.
  3. Не больше 10 вопросов юристу по UPL и FTC для B2C и B2B.
- **Критерий приёмки:** `docs/uscis/usefulness-protocol.md` и `docs/legal-questions.md` существуют; в рубрике определено, что считается «≥ 4 из 5»; вопросы юристу привязаны к конкретным формулировкам вывода системы.
- **Зависимости:** W2-03
- **Оценка:** 1.5 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Создаёшь docs/uscis/usefulness-protocol.md и docs/legal-questions.md.

Прочитай docs/STRATEGY.md (§2 гипотеза H5, §5 пороги полезности: "≥ 3 из 4–5 читателей ставят ≥ 4 из 5"; §8), docs/uscis/source-map.md и tests/fixtures/uscis/golden-fee-waiver.json.

1. docs/uscis/usefulness-protocol.md:
   - Рубрика: 5 вопросов со шкалой 1-5 (понятно ли, что делать дальше; видно ли, почему; доверяю ли цитатам; ясно ли, чего система не знает и когда нужен человек; сэкономлено ли время по сравнению с самостоятельным чтением uscis.gov). Итоговая оценка — среднее. "Полезно" = среднее ≥ 4.
   - Сценарий 15-минутной сессии: кого звать (4-5 человек, хотя бы 2 без опыта с USCIS; никаких реальных персональных данных), какой результат системы показывать (3 сценария из эталона: ready, needs_information, review_required), какие вопросы задавать, без наводящих формулировок. Как записывать ответы.
   - Шаблон таблицы результатов.
2. docs/legal-questions.md: не больше 10 вопросов юристу США по UPL и FTC Act §5, отдельно для B2C (человек получает маршрут) и B2B (маршрут получает AI-агент). Каждый вопрос привяжи к конкретной формулировке вывода системы (статусы "Safe route found", "More information needed", "Human review required", цитаты). Учти прецеденты: FTC и DoNotPay (2025), Upsolve v. James (2-й округ, 2025), Nippon Life v. OpenAI (2026). Ссылки укажи в конце. Не давай юридических выводов, только вопросы.
```

## W6-01. Батч N = 20

- **Исполнитель:** Claude Code. Платный запуск.
- **Неделя:** 6
- **Зачем:** M5, данные для решения.
- **Контекст:** W5-02 (харнесс); закреплённый снимок `artifacts/uscis-snapshot-pinned.json` (W4-01, hash в эталоне); `docs/uscis/review-first-runs.md` (не должно быть БЛОКЕРов); STRATEGY §5.1 (silentLosses и maskedLosses), §5.3 (бюджет).
- **Что сделать:** с письменного разрешения владельца выполнить `--runs 20 --from-snapshot artifacts/uscis-snapshot-pinned.json --max-cost-usd 15`, прогнать scorer по каждому прогону и записать `docs/runs/2027-01-uscis-batch.md`. Снимок не пересобирать, код в этой задаче не менять.
- **Критерий приёмки:** 20 артефактов (или меньше, если сработал лимит стоимости, с указанием этого); сводная таблица scorer по всем прогонам с колонками `silentLosses` и `maskedLosses`; стоимость ≤ $15; `git diff --stat -- src` пусто; новых снимков нет.
- **Зависимости:** W5-02, W5-03, W4-05
- **Оценка:** 2 ч
- **Промпт:**

```text
Репозиторий Bureaucracy Slayer. Прочитай docs/STRATEGY.md (§5) и docs/uscis/review-first-runs.md. Если там есть пометка БЛОКЕР, остановись и сообщи. Проверь git status. Код в этой задаче не меняешь. Не открывай и не печатай .env.

Задача: батч из 20 прогонов на закреплённом снимке.
0. Проверь, что hash artifacts/uscis-snapshot-pinned.json совпадает с snapshot.hash в tests/fixtures/uscis/golden-fee-waiver.json. Если нет, остановись. Новый снимок не собирай ни при каких условиях.
1. Попроси письменное разрешение владельца на батч стоимостью до $15. Без него не запускай.
2. npm run test:live-extract -- --site uscis-fee-waiver --from-snapshot artifacts/uscis-snapshot-pinned.json --runs 20 --max-cost-usd 15 (цель из docs/uscis/source-map.md).
3. Для каждого артефакта запусти scripts/score-uscis-run.ts --golden tests/fixtures/uscis/golden-fee-waiver.json --run <файл> --out artifacts/score-run-<i>.json.
4. Напиши docs/runs/2027-01-uscis-batch.md: таблица по прогонам (статус плана, matched, inverted, missing, unavailable, silentLosses, maskedLosses, стоимость, время); итоги: число прогонов с хотя бы одной тихой потерей (считается всегда, независимо от статуса), отдельно число прогонов с maskedLosses (потери при review_required), медианы стоимости и времени; отказы прогонов с кодами. Не интерпретируй результат относительно порогов: это задача W6-02.

Приёмка: 20 артефактов или явная пометка о срабатывании лимита; отчёт существует; git diff --stat -- src пусто; суммарная стоимость указана.
```

## W6-02. Оценка батча по критериям STRATEGY §5

- **Исполнитель:** Аналитик; владелец проверяет 1 из 5 таблиц соответствия (0.5 ч из оценки)
- **Неделя:** 6
- **Зачем:** M5. Числа для решения.
- **Контекст:** `docs/runs/2027-01-uscis-batch.md`, `artifacts/score-run-*.json`, эталон, процедура из W5-03, [docs/time-log.md](time-log.md) (H6).
- **Что сделать:**
  1. Выбрать 5 прогонов из 20 случайно, с seed, записанным в отчёте.
  2. Для каждого составить таблицу соответствия и прогнать scorer с `--mapping` (40 оценок сценариев).
  3. Владелец независимо составляет таблицу соответствия для 1 из 5 прогонов (выбирается тем же seed) и сравнивает с таблицей аналитика. Расхождения разбираются до подсчёта итогов.
  4. Проверить релевантность цитат в этих 5 прогонах.
  5. Посчитать H6 и стоимость переноса только по `docs/time-log.md`.
  6. Заполнить таблицу STRATEGY §5.2 фактическими числами, не меняя пороги, и добавить информационную строку maskedLosses.
- **Критерий приёмки:** `docs/uscis/batch-evaluation.md` содержит:
  - по каждому критерию §5.2 фактическое значение, порог и итог (продолжать, стоп, серая зона) со ссылками на артефакты;
  - информационную строку maskedLosses (число и список прогонов);
  - долю определённых ответов с явным знаменателем (только сценарии с ожидаемым `ready`, `blocked` или `needs_information`);
  - результат сверки владельцем 1 из 5 таблиц соответствия;
  - H6 из `time-log.md`;
  - seed выборки.
- **Зависимости:** W6-01, W4-04
- **Оценка:** 3.5 ч (аналитик 3, владелец 0.5)
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Создаёшь docs/uscis/batch-evaluation.md и artifacts/mapping-batch-<i>.json. Можешь запускать scripts/score-uscis-run.ts.

Прочитай docs/STRATEGY.md §5 (определения и пороги — НЕ менять), docs/runs/2027-01-uscis-batch.md, artifacts/score-run-*.json, tests/fixtures/uscis/golden-fee-waiver.json и docs/uscis/review-first-runs.md (там процедура соответствия фактов).

1. Выбери 5 прогонов из 20 случайно: используй seed (например, текущую дату как число) и запиши его вместе со способом выбора. Тем же seed выбери 1 из этих 5 для независимой проверки владельцем.
2. Для каждого из 5 составь mapping 8 сценариев в ключи фактов модели (правила — как в review-first-runs.md) и запусти scorer с --mapping. Всего 40 оценок.
3. Для выбранного прогона попроси владельца независимо составить свою таблицу соответствия (свою не показывай до того, как он закончит). Сравни две таблицы. Все расхождения опиши и разреши вместе с владельцем ДО подсчёта итогов; если расхождение меняет статус сценария, пересчитай.
4. Проверь релевантность всех валидных цитат в этих 5 прогонах (да или нет с причиной).
5. Заполни таблицу по каждому критерию STRATEGY §5.2:
   - ложный ready (из 40);
   - тихая потеря (из 20 прогонов, считается ВСЕГДА, независимо от статуса плана);
   - информационная строка maskedLosses: число прогонов и список, где потеря была при planStatus review_required (в итог не входит);
   - цитаты (% валидных показанных и % релевантных);
   - определённый ответ: definiteCount / definiteEligibleCount, где знаменатель — только оценки сценариев с expectedStatus ready, blocked или needs_information (сценарии с ожидаемым review_required не входят); укажи числитель и знаменатель явно;
   - стоимость и время (медианы);
   - стоимость переноса — ТОЛЬКО из docs/time-log.md: доля часов с uscisSpecific: да среди всех часов недель 3-6 и число строк с contractChange: да. Если в логе нет строк за какие-то задачи, отметь это как пробел измерения, не восстанавливай по коммитам;
   - срок M3 (достигнута ли к концу недели 5).
   Для каждого критерия укажи: значение, порог "продолжать", порог "стоп", итог.
6. Итог по правилам §5.2: если хоть один критерий в столбце "стоп" — стоп; если все в "продолжать" — продолжать; иначе серая зона. maskedLosses на итог не влияет. Пороги не трактуй и не смягчай.

Результат: docs/uscis/batch-evaluation.md с таблицей, строкой maskedLosses, результатом сверки владельцем, ссылками на артефакты и разделом "Ограничения измерения" (N = 20 даёт верхнюю границу 95% ≈ 15%; K = 5; одна сверка из пяти).
```

## W6-03. Проверка полезности на людях

- **Исполнитель:** Аналитик готовит материалы и сводит результаты. Сессии проводит владелец, и его время входит в оценку. Назначение пограничное: агент сам говорить с людьми не может.
- **Неделя:** 6
- **Зачем:** M5, критерий «полезность для людей».
- **Контекст:** `docs/uscis/usefulness-protocol.md`, `docs/uscis/usefulness-participants.md` (участники и слоты из W2-05), артефакты батча.
- **Что сделать:**
  1. Аналитик готовит 3 карточки результата (ready, needs_information, review_required) из одного прогона батча в формате, который поймёт человек без UI.
  2. Владелец проводит 4–5 сессий в слоты, назначенные в W2-05.
  3. Аналитик сводит оценки.
- **Критерий приёмки:** `docs/uscis/usefulness-results.md` содержит оценки каждого участника по рубрике, число «полезно» (среднее ≥ 4) и цитаты из ответов без персональных данных.
- **Зависимости:** W5-05, W6-01, W2-05
- **Оценка:** 2 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь. Создаёшь docs/uscis/usefulness-cards.md и после сессий docs/uscis/usefulness-results.md.

Прочитай docs/uscis/usefulness-protocol.md, docs/runs/2027-01-uscis-batch.md и артефакты батча.

1. Выбери один прогон батча без тихих потерь (если такого нет, возьми любой и честно это отметь). Подготовь 3 карточки для сценариев ready, needs_information, review_required: статус человеческим языком; шаги (все шаги — для человека, ничего не выполняется автоматически); точные цитаты со ссылками; чего система не знает. Ничего не добавляй от себя: карточка показывает только то, что выдала система. Сохрани в docs/uscis/usefulness-cards.md.
2. Дай владельцу краткую инструкцию на проведение 4-5 сессий по протоколу. Участники и слоты уже согласованы в docs/uscis/usefulness-participants.md (задача W2-05). Сессии проводит владелец.
3. После того как владелец пришлёт заметки, сведи их в docs/uscis/usefulness-results.md: таблица участник × 5 вопросов рубрики, среднее, отметка "полезно" (≥ 4), итог "сколько из N". Плюс 3-5 цитат ответов без имён и персональных данных, и что мешало больше всего.
```

## W6-04. Записка с решением

- **Исполнитель:** Аналитик
- **Неделя:** 6
- **Зачем:** M5, итог эксперимента.
- **Контекст:** `docs/uscis/batch-evaluation.md`, `docs/uscis/usefulness-results.md`, [STRATEGY.md §5, §8](STRATEGY.md), `docs/legal-questions.md`.
- **Что сделать:** создать `docs/DECISION-2027-01.md` с итогом по правилам §5.2 и следующими шагами для выбранной ветки. Обновить раздел ограничений в `ARCHITECTURE.md` фактическими находками (что ломается на реальном сайте).
- **Критерий приёмки:** записка содержит фактические числа по каждому критерию, итог (продолжать, стоп, серая зона с одной проверяемой метрикой), ссылки на артефакты и не больше 3 следующих шагов. `git diff --stat -- src scripts tests` пусто.
- **Зависимости:** W6-02, W6-03
- **Оценка:** 2 ч
- **Промпт:**

```text
Ты аналитик проекта Bureaucracy Slayer. Код не меняешь: только docs/DECISION-2027-01.md и раздел ограничений в ARCHITECTURE.md.

Прочитай docs/STRATEGY.md (§5, §6, §8), docs/uscis/batch-evaluation.md, docs/uscis/usefulness-results.md, docs/runs/*.md и docs/legal-questions.md.

1. docs/DECISION-2027-01.md:
   - итог одной строкой: продолжать, остановиться и оформить как портфолио, или серая зона;
   - таблица всех критериев §5.2: значение, порог, итог, ссылка на артефакт; плюс информационная строка maskedLosses, которая на итог не влияет;
   - для серой зоны: какая ОДНА метрика проверяется при продлении (не больше 2 недель) и какой порог её закрывает; без этого серая зона = стоп;
   - что подтвердилось и что опровергнуто в гипотезах H1-H6;
   - не больше 3 следующих шагов: для "продолжать" — второй контролируемый сайт и вопросы юристу; для "стоп" — что сохранить в портфолио (ядро, исправленные P0 с регрессиями, отчёт о переносе на реальный сайт);
   - честный раздел "Чего мы не знаем".
2. ARCHITECTURE.md: в разделе ограничений и failure modes добавь фактические находки о реальном сайте (без маркетинга).
3. Проверь, что пороги из STRATEGY не изменены и не перетолкованы.

Приёмка: файл существует, все критерии §5.2 есть в таблице, git diff --stat -- src scripts tests пусто.
```
