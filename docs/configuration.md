# Настройка подсветки

## Расположение настроек

Атрибуты подсветки настраиваются в разделе:

```text
Settings | Editor | Color Scheme | Throwable Highlighter
```

Раздел содержит 14 настроек. Базовые атрибуты и настройки категорий объединены в группы `Class`, `Catch` и `Throws`.
Для `Import` и `Javadoc` предусмотрены отдельные настройки.

```text
Throwable Highlighter
├─ Catch
│  ├─ Base attributes
│  ├─ Checked
│  ├─ Error
│  └─ Runtime exception
├─ Class
│  ├─ Base attributes
│  ├─ Checked
│  ├─ Error
│  └─ Runtime exception
├─ Import
├─ Throws
│  ├─ Base attributes
│  ├─ Checked
│  ├─ Error
│  └─ Runtime exception
└─ Javadoc
```

Группировка определяет расположение настроек. Наследование атрибутов задаётся
связями цветовых ключей.

### `Class > Base attributes`

Настройка `Class > Base attributes` соответствует ключу `THROWABLE_CLASS`.

`THROWABLE_CLASS` задаёт родительские атрибуты категорий типов и остальных контекстов подсветки.

По умолчанию ключ наследует стандартный цвет Java-класса из активной цветовой схемы IDE.

![Базовые атрибуты Class](images/throwable-class-color.png)

### Категории CLASS

Объявления и ссылки контекста `CLASS` используют цветовой ключ категории разрешённого Java-класса.

| Настройка                   | Цветовой ключ                 | Типы                                                                 |
| --------------------------- | ----------------------------- | -------------------------------------------------------------------- |
| `Class > Checked`           | `THROWABLE_CHECKED`           | `Throwable` и его наследники вне ветвей `RuntimeException` и `Error` |
| `Class > Runtime exception` | `THROWABLE_RUNTIME_EXCEPTION` | `RuntimeException` и его наследники                                  |
| `Class > Error`             | `THROWABLE_ERROR`             | `Error` и его наследники                                             |

Все три ключа по умолчанию наследуют атрибуты `THROWABLE_CLASS`.

Собственные атрибуты категории применяются к объявлениям и ссылкам контекста `CLASS`.
При выборе `Java highlighting` для `CLASS` используется стандартное оформление IDE.

![Настройка категорий Class и Catch](images/throwable-category-colors.png)

### `Import`

Настройка `Import` соответствует ключу `THROWABLE_IMPORT`.

Настройка применяется к имени класса в явном импорте.

```java
import java.io.IOException;
               ^^^^^^^^^^^
```

Имя пакета в импорте не подсвечивается.

Импорты с символом `*` не подсвечиваются.

### `Catch > Base attributes`

Настройка `Catch > Base attributes` соответствует ключу `THROWABLE_CATCH` и задаёт родительские атрибуты
категорий контекста `CATCH`.

Если для `Catch` выбран источник `Throwable Highlighter`, типы в параметрах `catch` используют ключи своих категорий.

| Настройка                   | Цветовой ключ                       |
| --------------------------- | ----------------------------------- |
| `Catch > Checked`           | `THROWABLE_CATCH_CHECKED`           |
| `Catch > Runtime exception` | `THROWABLE_CATCH_RUNTIME_EXCEPTION` |
| `Catch > Error`             | `THROWABLE_CATCH_ERROR`             |

Категории определяются по тем же правилам, что и для `CLASS`.
В multi-catch каждый тип классифицируется и подсвечивается отдельно.

Все три ключа по умолчанию наследуют атрибуты `THROWABLE_CATCH`.
Ранее сохранённые атрибуты `THROWABLE_CATCH` применяются к категориям,
пока для них сохраняется наследование.

При выборе `Java highlighting` для `CATCH` все категории параметров `catch`
получают стандартное оформление IDE.

```java
catch (IOException exception) {
        ^^^^^^^^^^^
}
```

![Наследование базовых атрибутов Catch от Class](images/throwable-catch-inheritance.png)

### `Throws`

Типы в списках `throws` методов и конструкторов получают атрибуты своей категории.

| Настройка                    | Цветовой ключ                        |
| ---------------------------- | ------------------------------------ |
| `Throws > Base attributes`   | `THROWABLE_THROWS`                   |
| `Throws > Checked`           | `THROWABLE_THROWS_CHECKED`           |
| `Throws > Runtime exception` | `THROWABLE_THROWS_RUNTIME_EXCEPTION` |
| `Throws > Error`             | `THROWABLE_THROWS_ERROR`             |

Каждый тип в списке `throws` классифицируется отдельно. Ключи категорий по
умолчанию наследуют атрибуты `THROWABLE_THROWS`, включая ранее сохранённые
настройки этого ключа. `Throws > Base attributes` наследует
`Class > Base attributes`.

Настройка применяется к `Throwable` и его наследникам в списке `throws` метода или конструктора.

```java
import java.io.IOException;

void execute() throws IOException {
                      ^^^^^^^^^^^
}
```

### `Javadoc`

Настройка `Javadoc` соответствует ключу `THROWABLE_JAVADOC`.

Настройка применяется к имени класса `Throwable` или его наследника в блочных
Javadoc-тегах `@throws` и `@exception` методов и конструкторов.

```java
/**
 * @throws java.io.IOException if execution fails
 */
void execute() throws java.io.IOException {
}
```

В квалифицированной ссылке подсвечивается только имя класса.
Имя пакета, квалификаторы, имя тега и описание исключения сохраняют
стандартное оформление Javadoc.

Оба тега используют одну настройку. Другие Javadoc-теги и inline-ссылки
сохраняют стандартную подсветку IDE.

Неразрешённые ссылки и типы, не относящиеся к Throwable, не подсвечиваются.

---

## Источники подсветки

В `Settings | Tools | Throwable Highlighter` источник выбирается отдельно для `Class`, `Import`, `Catch`, `Throws` и
`Javadoc`.

- `Throwable Highlighter` использует атрибуты плагина из цветовой схемы. Для `Class`, `Catch` и `Throws` применяются
  атрибуты категории типа.
- `Java highlighting` использует стандартное оформление IDE для этого контекста.

Действия `Use Java for all` и `Use plugin for all` меняют источник сразу для всех контекстов. Панель `Preview` показывает
результат текущего выбора до применения. `Apply` и `OK` обновляют открытые редакторы, а `Cancel` отменяет неприменённые
изменения.

По умолчанию используется `Throwable Highlighter`. Выбор действует для всех проектов IDE и сохраняется между запусками.
При обновлении с версии 1.4.0 загружается ранее сохранённый выбор для `Catch`.

`Open Color Scheme settings` открывает настройки атрибутов. Цветовая схема хранит их отдельно от выбора источников.
Её собственный предпросмотр показывает атрибуты плагина для всех контекстов.

![Выбор источников подсветки и предпросмотр](images/throwable-highlighting-sources.png)

Например, для `Class` можно выбрать `Java highlighting`, а для `Throws` оставить `Throwable Highlighter`. Тогда обычные
ссылки на классы получают стандартное оформление IDE, а типы в `throws` используют атрибуты своих категорий. По умолчанию
эти категории наследуют `Throws > Base attributes`.

---

## Наследование цвета

Ключи категорий `CLASS` и базовые ключи контекстов `IMPORT`, `CATCH`, `THROWS` и `JAVADOC` по умолчанию наследуют
атрибуты `THROWABLE_CLASS`.

Ключи категорий `CATCH` и `THROWS` по умолчанию наследуют атрибуты `THROWABLE_CATCH` и `THROWABLE_THROWS` соответственно.

Собственные атрибуты категорий `CLASS` применяются к объявлениям и обычным ссылкам, `CATCH` — к типам в параметрах `catch`,
`THROWS` — к типам в списках `throws`.

Изменение родительских атрибутов применяется к наследующим ключам, пока для них сохраняется наследование.

![Наследование атрибутов Import от Class](images/throwable-import-inheritance.png)

---

## Ограничения

Настройки применяются только к Java-коду.

Подсветка доступна для типов, которые могут быть разрешены IntelliJ IDEA и являются `Throwable` либо его наследниками.
