# Smoke-прогон `claude-sonnet-5-5` (W1-06)

**Дата:** 2026-12-07
**Задача:** W1-06, веха M1, критерий 4 ([STRATEGY.md §4](../STRATEGY.md))
**Разрешение:** владелец разрешил один платный прогон, не больше одного ретрая, лимит $1
**Команда:** `LIVE_EXTRACTION_SAVE_DEBUG=1 LIVE_EXTRACTION_DEBUG_PATH=artifacts/sonnet55-smoke-2026-12-07.json npm run test:live-extract`
**Коммит кода:** `6eb4994` (замена модели по умолчанию)
**Debug-артефакт:** `artifacts/sonnet55-smoke-2026-12-07.json` (локально, не коммитится; ключей `sk-ant` в нём нет)

## Итог

> **Обновление:** [прогон 2](#прогон-2) с новым ключом прошёл транспорт и парсинг, итог `review_required`, ≈ $0.14. Критерий M1.4 выполнен.

**Прогон 1 упал на транспорте: `CLAUDE_REQUEST_FAILED`, HTTP 401 `authentication_error` («invalid x-api-key»).** Ответа модели нет, поэтому `stop_reason`, usage, evidence и план не получены. В прогоне 1 критерий 4 вехи M1 **не выполнен**. Причина не в модели и не в коде: API не принял ключ из `.env`. Повторный прогон не запускался: ретрай с тем же ключом дал бы ту же ошибку, а разрешение было на один прогон.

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

## Прогон 2

**Дата:** 2026-12-07
**Разрешение:** владелец заменил ключ в `.env` и разрешил один платный прогон на тех же условиях (не больше одного ретрая, лимит $1)
**Команда:** та же, debug в `artifacts/sonnet55-smoke-2026-12-07-run2.json` (локально, не коммитится; ключей `sk-ant` в нём нет)
**Ретраев:** 0

### Итог

**Транспорт и парсинг прошли.** Обе стадии завершились `end_turn`, структурированный JSON полный, канонический `ProcedureModel` прошёл схему. Это закрывает критерий 4 вехи M1: smoke-прогон на `claude-sonnet-5-5` завершился без ошибок транспорта и парсинга.

**Итоговый статус — `review_required`** (код выхода CLI 2). Evidence `degraded`: независимый семантический аудит отклонил два разрешающих правила. Это поведение fail-closed, а не ошибка.

Детерминированная часть совпала с прогоном 1: снимок 9 / 126 / 107 с hash `f5da7bac…b8f214`, отбор 9 / 78 / 35, покрытие `complete`.

### Поля отчёта

| Поле | Stage 1 (policy extraction) | Stage 2 (procedure mapping) |
|---|---|---|
| `stop_reason` | `end_turn` | `end_turn` |
| Блоки ответа | `thinking`, `text` | `thinking`, `text` |
| Usage: input | 14 738 | 16 251 |
| Usage: output | 6 270 | 1 530 |
| Usage: thinking | отдельно не сообщается; входит в output. Блок `thinking` пустой (display по умолчанию `omitted`) | то же |
| `max_tokens` | 16 000, использовано 39% | 16 000, использовано 10% |

| Поле | Значение |
|---|---|
| Статус evidence | `degraded`: 4 правила валидны, 2 отклонены (`rule_permit_cancel_scheduled_standard`, `rule_permit_request_recovery_completed_self_started`) |
| Issues evidence | 3 × `SEMANTIC_REVIEW_REQUIRED`: `UNMODELED_EXCEPTION` на разрешение отмены (источник `block_d05c4b0d40cf058b55be`), `AMBIGUOUS_PERMISSION_SCOPE` и `MISSING_QUALIFIER` («if») на разрешение recovery |
| Итог пайплайна | `review_required`, `attempts: 2` |
| Статус плана и коды причин | CLI план по сценариям не строит. Планы получены офлайн детерминированным движком на сохранённой модели, без вызовов Claude (таблица ниже) |
| Вызовов Claude | 2 |
| Стоимость | 30 989 входных × $2/MTok = $0.062; 7 800 выходных × $10/MTok = $0.078; **итого ≈ $0.14** (кеш не использовался). Лимит $1 соблюдён |
| Время | 52 731 мс внутри пайплайна, 54 с от запуска до выхода. Разбивки по стадиям в debug-событиях нет |

### Модель, которую вернул Sonnet 5.5

- **8 фактов:** `transfer_status` (string **без** `allowedValues`), `transfer_type` (`standard` | `instant`), `processing_started` и 5 boolean-фактов для recovery.
- **2 действия, оба целевые:** `proc_cancel_transfer` и `proc_request_recovery`.
- **6 правил:**
  - разрешение отмены для `scheduled` + `standard` + `processing_started = false`;
  - запрет отмены для `instant`;
  - запрет отмены для `transfer_status in [processing, completed]`;
  - разрешение recovery для `completed` + перевод начат пользователем;
  - запрет recovery для `scheduled` или `processing`;
  - `require_condition` на 4 поля формы recovery.
- Все цитаты — точные отрывки из снимка. У правила про instant вторая цитата — явная оговорка об исключении («This exception applies even though…»).

### Сравнение с ожидаемым исходом Northstar

Эталон — `legacy-goal-sonnet` в [expected-outcomes.json](../../tests/fixtures/recorded/expected-outcomes.json). Для прогона 2 факты эталона переведены на ключи новой модели: `initiated_by_user` → `transfer_started_by_user`, а `transfer_submitted` в новой модели нет.

| Что сравниваем | Эталон | Прогон 2 | Совпадает |
|---|---|---|---|
| Evidence | `degraded`, 8 валидных, отклонено разрешение recovery | `degraded`, 4 валидных, отклонены разрешения отмены и recovery | статус — да, состав — нет |
| Находки аудита | `AMBIGUOUS_PERMISSION_SCOPE` на разрешение recovery | то же на разрешение recovery, плюс `MISSING_QUALIFIER` на нём же и `UNMODELED_EXCEPTION` на разрешение отмены | частично |
| Целевые действия | 3: отмена, recovery, report mistaken transfer | 2: отмена, recovery | нет |
| «scheduled standard» | `ready`, `ROUTE_READY`, шаг отмены | `review_required`, `EVIDENCE_REJECTED`, без шагов | **нет** |
| «scheduled instant» | `blocked`, `PROHIBITED` | `blocked`, `EVIDENCE_REJECTED` + `PROHIBITED` | статус — да |
| «completed» | `review_required`, `EVIDENCE_REJECTED` + `NOT_PERMITTED` | `review_required`, `EVIDENCE_REJECTED`; недостающие факты — 4 поля формы recovery | статус — да |
| «no facts» (не в эталоне) | — | `review_required`, `EVIDENCE_REJECTED`; недостают `transfer_status`, `transfer_type` | — |

### Расхождения

1. **«scheduled standard» стал `review_required` вместо `ready`.**
   - Причина: аудит отклонил разрешение отмены с `UNMODELED_EXCEPTION`. Он считает, что ограничение из `block_d05c4b0d…` («A completed transfer can't be canceled, but in some cases…», страница `/help/recovery`) не отражено в модели.
   - Само ограничение в модели есть: `rule_prohibit_cancel_processing_or_completed` с `transfer_status in [processing, completed]`.
   - **Гипотеза по чтению кода, не проверена тестом.** `restrictionDimensions` в `src/extractor/semantic-audit.ts` связывает слово «completed» с фактом только через `allowedValues`. У `transfer_status` в этой модели `allowedValues` нет, поэтому связь не находится, и аудит срабатывает с запасом.
   - Расхождение в безопасную сторону: ложного `ready` нет. Но полезный ответ на основной сценарий потерян. Это вход для W2-02: ARCH-P0-001, домен строковых фактов.
2. **Нет третьего целевого действия** («report mistaken transfer»). Модель свела альтернативы к recovery. Для легитимного шага это не ошибка безопасности, но покрытие альтернатив меньше эталона.
3. **Коды причин отличаются при совпадающих статусах.** Во всех сценариях добавился `EVIDENCE_REJECTED`, потому что отклонено правило того же действия. Для «completed» вместо `NOT_PERMITTED` план просит 4 факта формы recovery: разрешение recovery отклонено, но требования к форме валидны.
4. **`transfer_status` без `allowedValues`.** Значение вне домена (например `Completed` или `pending`) движок не отличит от «не совпало». Это ровно класс дефекта ARCH-P0-001, который пробы W1-07 держат как known defect.

### max_tokens и время

`max_tokens` не достигнут: максимум 6 270 из 16 000 на Stage 1, при том что thinking включён по умолчанию. **Менять `ANTHROPIC_MAX_TOKENS` не требуется.** Запас по таймауту: весь прогон занял 53 с при лимите 180 с на один запрос; разбивки по стадиям нет, но каждая стадия заведомо уложилась.

### Вывод

- Критерий M1.4 выполнен.
- Модель `claude-sonnet-5-5` работает в текущем пайплайне без изменений промптов и параметров запроса.
- Расхождение 1 записать в вход W2-02 и подтвердить регрессионным тестом при работе над ARCH-P0-001. Код в этой задаче не менялся.
