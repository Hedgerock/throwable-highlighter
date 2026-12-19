# Architectural Decision Records

## Назначение

Каталог содержит архитектурные решения проекта.

ADR фиксирует контекст, принятое решение, его последствия и границы.
Документ не описывает ход обсуждения и не заменяет техническую документацию.

---

## Историчность ADR

После статуса `Принято` смысловые разделы ADR не изменяются для отражения хода реализации.

Исправление опечаток, форматирования и неработающих ссылок допускается, если оно не меняет смысл решения.

Состояние реализации фиксируется в актуальной технической документации, roadmap и истории Git-коммитов.

Изменение принятого решения требует нового ADR.

При полной замене предыдущее решение получает статус `Заменено ADR-XXXX`.

При уточнении отдельного правила новое ADR явно указывает изменяемое правило и связанные решения. Остальные положения
связанных ADR сохраняют силу, их статусы не изменяются.

---

## Когда создаётся ADR

ADR создаётся перед изменением, которое:

- добавляет новый пользовательский контекст подсветки или цветовой ключ;
- изменяет правила определения `Throwable` или выбора цветового ключа;
- изменяет поведение существующей настройки;
- вводит поддержку нового языка;
- изменяет структуру компонентов плагина;
- вводит поддержку новой IDE или редактора;
- влияет на совместимость, выпуск или публикацию плагина.

ADR не требуется для исправления ошибки без изменения поведения, тестов, обновления документации, форматирования и локального
переименования.

---

## Именование

Файл ADR имеет формат:

```text
NNNN-краткое-название.md
```

Номер увеличивается последовательно и не используется повторно.

---

## Статусы

- `Предложено` — решение подготовлено, но не принято.
- `Принято` — решение согласовано и обязательно для последующих изменений.
- `Отклонено` — решение не будет использоваться.
- `Заменено ADR-XXXX` — решение заменено более новым ADR.

---

## Область действия

Область действия указывается сразу после заголовка нового ADR. Допустимые значения — `IntelliJ Platform`, `VS Code` и `Весь проект`.

```markdown
**Область действия** — <область действия>
```

Значение `Весь проект` используется для решений, которые затрагивают обе платформы или общие компоненты репозитория.

---

## Шаблон

```markdown
# ADR-XXXX: Краткое название решения

## Статус

Предложено.

---

## Контекст

Факты и ограничения, которые требуют решения.

---

## Решение

Принятое правило или изменение.

---

## Рассмотренные варианты

Опциональный раздел. Содержит альтернативы и причины отказа от них.

---

## Последствия

Изменения в коде, тестах, документации, настройках и совместимости.

---

## Не входит в решение

Границы решения и связанные задачи, которые не выполняются в рамках ADR.

---

## Связанные решения

Ссылки на связанные ADR, issue, pull request или раздел roadmap.
```

---

## Принятые решения

- [ADR-0001: Разделение контекстов подсветки](0001-separate-highlighting-contexts.md)
- [ADR-0003: Наследование цвета Throwable catch от Throwable class](0003-catch-throwable-highlighting.md)
- [ADR-0004: Платформенное развитие Throwable Highlighter](0004-platform-expansion.md)
- [ADR-0005: Определение прямых наследников Throwable в прототипе VS Code](0005-vscode-direct-throwable-inheritance.md)
- [ADR-0006: Кэширование результатов определения типов в прототипе VS Code](0006-cache-vscode-type-resolution.md)
- [ADR-0007: Определение транзитивных наследников Throwable в прототипе VS Code](0007-vscode-transitive-throwable-inheritance.md)
- [ADR-0008: Разделение обхода иерархии и VS Code-интеграции в прототипе](0008-separate-vscode-hierarchy-resolution.md)
- [ADR-0009: Отдельная подсветка типов Throwable в throws](0009-throwable-throws-highlighting.md)
- [ADR-0010: Подсветка типов Throwable в throws в прототипе VS Code](0010-vscode-throws-throwable-highlighting.md)
- [ADR-0011: Выделение синтаксического разбора контекстов VS Code](0011-separate-vscode-context-parsing.md)
- [ADR-0012: Выделение синтаксического разбора импортов VS Code](0012-separate-vscode-import-parsing.md)
- [ADR-0013: Определение Throwable по разрешённому Java-типу в VS Code](0013-resolved-vscode-throwable-types.md)
- [ADR-0014: Интерактивная настройка цветов в VS Code](0014-interactive-vscode-color-settings.md)
- [ADR-0015: Разделение разметки, стилей и логики панели цветов VS Code](0015-separate-vscode-color-settings-presentation.md)
- [ADR-0016: Локальная проверка подготовленного коммита](0016-local-pre-commit-checks.md)
- [ADR-0017: Выборочная очистка результатов сборки прототипа VS Code](0017-selective-vscode-build-cleanup.md)
- [ADR-0018: Выбор локальных проверок по изменённым файлам](0018-selective-local-checks.md)
- [ADR-0019: Браузерные проверки панели настройки цветов VS Code](0019-browser-color-settings-tests.md)
- [ADR-0020: Отдельная подсветка типов Throwable в Javadoc](0020-intellij-javadoc-throwable-highlighting.md)
- [ADR-0021: Выбор источника подсветки Throwable catch в IntelliJ Platform](0021-intellij-catch-highlighting-source.md)
- [ADR-0022: Восстановление подсветки после запуска Java-поддержки VS Code](0022-vscode-java-readiness.md)
- [ADR-0023: Интеграционные проверки в Extension Host VS Code](0023-vscode-extension-host-tests.md)
- [ADR-0024: Планирование обновлений подсветки VS Code](0024-vscode-refresh-scheduling.md)
- [ADR-0025: Локальные замеры обновления подсветки VS Code](0025-vscode-refresh-measurement.md)
- [ADR-0026: Локальные измерения ресурсов VS Code](0026-vscode-resource-measurement.md)
- [ADR-0027: Ограничение параллельных обращений к Java-провайдерам VS Code](0027-vscode-java-provider-concurrency.md)
- [ADR-0028: Выбор источника подсветки для контекстов IntelliJ Platform](0028-intellij-context-highlighting-sources.md)
- [ADR-0029: Ограничение кэша результатов определения типов в VS Code](0029-vscode-bounded-resolution-cache.md)
- [ADR-0030: Ограничение незавершённых определений типов при подсветке VS Code](0030-vscode-bounded-refresh-resolution.md)
- [ADR-0031: Проверка бюджетов производительности VS Code перед выпуском](0031-vscode-release-performance-budgets.md)
- [ADR-0032: Локальная диагностика подсветки VS Code](0032-vscode-local-highlighting-diagnostics.md)
- [ADR-0033: Определить границы первого публичного выпуска VS Code](0033-vscode-first-public-release.md)
- [ADR-0034: Уточнить состояние рабочей области для релизных замеров VS Code](0034-vscode-release-java-workspace-state.md)
- [ADR-0035: Разделить процессы выпуска IntelliJ Platform и VS Code](0035-independent-platform-releases.md)
- [ADR-0036: Организовать расширения по платформам](0036-platform-extension-layout.md)
- [ADR-0037: Различать категории исключений в контексте CLASS](0037-intellij-throwable-categories.md)
- [ADR-0038: Различать категории исключений в контексте CATCH](0038-intellij-catch-throwable-categories.md)
- [ADR-0039: Разделить контексты, категории и оформление IntelliJ-подсветки](0039-intellij-highlighting-style-catalog.md)
- [ADR-0040: Использовать Type Hierarchy для определения наследников Throwable в VS Code](0040-vscode-throwable-type-hierarchy.md)
- [ADR-0041: Различать категории исключений в контексте THROWS](0041-intellij-throws-throwable-categories.md)
- [ADR-0042: Расширить каталог стандартных Throwable-типов VS Code](0042-vscode-standard-throwable-catalog.md)
- [ADR-0043: Различать категории исключений в контекстах IMPORT и JAVADOC](0043-intellij-import-and-javadoc-throwable-categories.md)
- [ADR-0044: Подсвечивать ссылки на типы Throwable в Javadoc](0044-intellij-javadoc-type-links.md)
- [ADR-0045: Подтверждать поддержку VS Code на Linux](0045-vscode-linux-support.md)

---

## Заменённые решения

- [ADR-0002: Отдельная подсветка типов Throwable в catch](0002-catch-throwable-highlighting.md)
