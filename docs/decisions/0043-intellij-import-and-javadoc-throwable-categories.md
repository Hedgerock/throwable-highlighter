# ADR-0043: Различать категории исключений в контекстах IMPORT и JAVADOC

**Область действия** — IntelliJ Platform

## Статус

Принято.

---

## Контекст

Категории Throwable уже различаются в контекстах `CLASS`, `CATCH` и `THROWS`.
Явные импорты и блочные теги `@throws` и `@exception` используют базовые
атрибуты своих контекстов.

---

## Решение

В `IMPORT` и `JAVADOC` применяются категории из ADR-0037. Категория определяется
по разрешённому PSI-классу, а ключ выбирается через `ThrowableHighlightingStyles`.

| Элемент цветовой схемы | Цветовой ключ |
|------------------------|---------------|
| `Import//Base attributes` | `THROWABLE_IMPORT` |
| `Import//Checked` | `THROWABLE_IMPORT_CHECKED` |
| `Import//Runtime exception` | `THROWABLE_IMPORT_RUNTIME_EXCEPTION` |
| `Import//Error` | `THROWABLE_IMPORT_ERROR` |
| `Javadoc//Base attributes` | `THROWABLE_JAVADOC` |
| `Javadoc//Checked` | `THROWABLE_JAVADOC_CHECKED` |
| `Javadoc//Runtime exception` | `THROWABLE_JAVADOC_RUNTIME_EXCEPTION` |
| `Javadoc//Error` | `THROWABLE_JAVADOC_ERROR` |

В `IMPORT` правило применяется к явному нестатическому импорту класса.
В `JAVADOC` оно применяется к ссылкам на типы в `@throws` и `@exception`
методов и конструкторов. В обоих контекстах выделяется только имя класса.

Каждый ключ категории наследует базовые атрибуты своего контекста.
Ранее сохранённые настройки импорта и Javadoc применяются ко всем категориям
соответствующего контекста до выбора собственных атрибутов категории.
Источник подсветки выбирается для `Import` и `Javadoc` отдельно.

Решение уточняет правила выбора цветового ключа в ADR-0001 и ADR-0020.

---

## Последствия

Общий Java-пример показывает все три категории в импортах и Javadoc.
Тесты проверяют выбор категории, диапазон подсветки, наследование атрибутов
и переключение источника для обоих контекстов.

---

## Связанные решения

- [ADR-0001: Разделение контекстов подсветки](0001-separate-highlighting-contexts.md)
- [ADR-0020: Отдельная подсветка типов Throwable в Javadoc](0020-intellij-javadoc-throwable-highlighting.md)
- [ADR-0037: Различать категории исключений в контексте CLASS](0037-intellij-throwable-categories.md)
- [ADR-0039: Разделить контексты, категории и оформление IntelliJ-подсветки](0039-intellij-highlighting-style-catalog.md)
