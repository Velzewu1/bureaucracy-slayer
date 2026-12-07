# Smoke-прогон `claude-sonnet-5-5` (W1-06)

**Дата:** 2026-12-07
**Задача:** W1-06, веха M1, критерий 4 ([STRATEGY.md §4](../STRATEGY.md))
**Разрешение:** владелец разрешил один платный прогон, не больше одного ретрая, лимит $1
**Команда:** `LIVE_EXTRACTION_SAVE_DEBUG=1 LIVE_EXTRACTION_DEBUG_PATH=artifacts/sonnet55-smoke-2026-12-07.json npm run test:live-extract`
**Коммит кода:** `6eb4994` (замена модели по умолчанию)
**Debug-артефакт:** `artifacts/sonnet55-smoke-2026-12-07.json` (локально, не коммитится; ключей `sk-ant` в нём нет)

## Итог

**Прогон упал на транспорте: `CLAUDE_REQUEST_FAILED`, HTTP 401 `authentication_error` («invalid x-api-key»).** Ответа модели нет, поэтому `stop_reason`, usage, evidence и план не получены. Критерий 4 вехи M1 **не выполнен**. Причина не в модели и не в коде: API не принял ключ из `.env`. Повторный прогон не запускался: ретрай с тем же ключом дал бы ту же ошибку, а разрешение было на один прогон.

## Конфигурация

| Параметр | Значение |
|---|---|
| Модель | `claude-sonnet-5-5` (лимит вывода по каталогу 128000) |
| `ANTHROPIC_MAX_TOKENS` | 16000 |
| Режим | `goal_scoped` |
| Цель | legacy-цель Northstar: «I sent an $850 transfer to the wrong recipient. Can I cancel it? If not, what are my alternatives?» |
| Портал | `http://127.0.0.1:5180/dashboard` (локальный мок-портал) |
| Workspace | задан (`workspaceConfigured: true`) |
| Ретраи транспорта | 0 (`maxRetries: 0`, `maxTransientRetries: 0`) |

Детерминированная часть прошла: снимок 9 страниц, 126 блоков, 107 действий (hash `f5da7bac…b8f214`), отбор источников 9 / 78 / 35, покрытие `complete`, `goalScope` = «cancel the transfer» и альтернатива «request recovery».

## Поля отчёта

| Поле | Stage 1 (policy extraction) | Stage 2 (procedure mapping) |
|---|---|---|
| `stop_reason` | нет: запрос отклонён с HTTP 401 до генерации | не запускался |
| Usage: input | нет данных (ответа нет) | — |
| Usage: output | нет данных | — |
| Usage: thinking | нет данных; отдельного счётчика thinking в usage нет, он входит в output | — |
| Request ID | `req_011ChmnB6brPwtpu5qHY24uX` | — |

| Поле | Значение |
|---|---|
| Статус evidence | не вычислялся (`evidenceValidation: not_completed`) |
| Статус плана | не вычислялся. Итог пайплайна: `typed_failure`, код `CLAUDE_REQUEST_FAILED`, этап `transport`, `modelStage: policy_extraction`, `attempts: 1` |
| Коды причин плана | нет: план не строился |
| Вызовов Claude | 1 (отклонён) |
| Стоимость | **$0.00**: запрос с невалидным ключом не тарифицируется. По ценам $2 / $10 за MTok: 0 входных и 0 выходных токенов |
| Время | 2685 мс внутри пайплайна (`runtimeMs`), 4 с от запуска команды до выхода |

## Сравнение с ожидаемым исходом Northstar

Для этой цели эталон — запись `legacy-goal-sonnet` в [tests/fixtures/recorded/expected-outcomes.json](../../tests/fixtures/recorded/expected-outcomes.json). Её записали на той же модели `claude-sonnet-5-5`: так сказано в `manifest.json` и в исходных октябрьских артефактах.

| Что ожидается | Ожидаемо | В прогоне |
|---|---|---|
| Статус evidence | `degraded` | не получен |
| Целевые действия | `pa_cancel_transfer`, `pa_submit_recovery_request`, `pa_report_mistaken_transfer` | не получены |
| Сценарий «scheduled standard» | `ready` | не получен |
| Сценарий «scheduled instant» | `blocked` | не получен |
| Сценарий «completed» | `review_required` | не получен |

**Расхождение одно:** прогон не дошёл до модели. Сравнить поведение модели с эталоном нельзя. Ошибка закрыта безопасно: никакого `ProcedureModel`, плана или статуса `ready` не появилось, пайплайн вернул типизированный отказ с кодом и этапом.

## Диагностика 401

- В окружении процесса нет `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_WORKSPACE_ID` и `ANTHROPIC_BASE_URL`, и на уровне пользователя и машины Windows тоже. Значит, ключ взят из `.env`: `loadEnvFile` не перекрывает уже заданные переменные, но перекрывать было нечего.
- Ответ «invalid x-api-key» означает, что ключ отозван, истёк, обрезан при копировании или принадлежит другой организации. `.env` не открывался и не печатался.
- Код и промпты не менялись, валидация не ослаблялась.

## max_tokens

Прогон не дошёл до генерации, поэтому измерений нет и новое значение `ANTHROPIC_MAX_TOKENS` по данным предложить нельзя. Риск для следующего прогона, по документации API:
- `claude-sonnet-5-5` без параметра `thinking` работает с adaptive thinking на effort `high`, а `{type: "disabled"}` возвращает 400;
- thinking-токены расходуют `max_tokens`, и запросы идут без стриминга с таймаутом не больше 180 с.

Значение 16000 оставлено как базовая линия. Если следующий прогон остановится на `max_tokens`, решение принимается по фактическому `output_tokens`, а потолок по каталогу — 128000.

## Что нужно для закрытия критерия M1.4

1. Владелец выпускает новый ключ в Console и записывает его в `.env` (`ANTHROPIC_API_KEY`). Если ключ привязан к workspace, `ANTHROPIC_WORKSPACE_ID` должен быть того же workspace.
2. Владелец даёт новое разрешение на один платный прогон.
3. Прогон повторяется той же командой с новым путём debug, отчёт дополняется разделом «Прогон 2».
