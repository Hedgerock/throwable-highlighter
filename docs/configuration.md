# Настройка подсветки

## Расположение настроек

Атрибуты подсветки настраиваются в разделе:

```text
Settings | Editor | Color Scheme | Throwable Highlighter
```

Раздел содержит 20 настроек в пяти группах. Каждая группа содержит базовые
атрибуты и отдельные атрибуты трёх категорий.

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
│  ├─ Base attributes
│  ├─ Checked
│  ├─ Error
│  └─ Runtime exception
├─ Throws
│  ├─ Base attributes
│  ├─ Checked
│  ├─ Error
│  └─ Runtime exception
└─ Javadoc
   ├─ Base attributes
   ├─ Checked
   ├─ Error
   └─ Runtime exception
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

В явном нестатическом импорте подсвечивается простое имя импортируемого класса.
Ключ категории наследует `Import > Base attributes`.

| Настройка                    | Цветовой ключ           |
|------------------------------|-------------------------|
| `Import > Base attributes`   | `THROWABLE_IMPORT`      |
| `Import > Checked`           | `THROWABLE_IMPORT_CHECKED`    |
| `Import > Runtime exception` | `THROWABLE_IMPORT_RUNTIME_EXCEPTION` |
| `Import > Error`             | `THROWABLE_IMPORT_ERROR`      |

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

| Настройка                     | Цветовой ключ                         |
|-------------------------------|---------------------------------------|
| `Javadoc > Base attributes`   | `THROWABLE_JAVADOC`                   |
| `Javadoc > Checked`           | `THROWABLE_JAVADOC_CHECKED`           |
| `Javadoc > Runtime exception` | `THROWABLE_JAVADOC_RUNTIME_EXCEPTION` |
| `Javadoc > Error`             | `THROWABLE_JAVADOC_ERROR`             |

Оформление применяется к именам типов в `@throws` и `@exception` методов
и конструкторов, а также к ссылкам на классы в `{@link}` и `{@linkplain}`
в Javadoc классов, методов и конструкторов.

Ключи категорий наследуют `Javadoc > Base attributes`. В поддерживаемой ссылке
выделяется только простое имя класса. В примере ниже обе ссылки подсвечивают
`IOException` как checked-тип.

```java
/**
 * See {@link java.io.IOException read failures}.
 *
 * @throws java.io.IOException if reading fails
 */
void execute() throws java.io.IOException {
}
```

Источник `Javadoc` управляет всеми поддерживаемыми ссылками этого контекста.
Для `@see`, ссылок на члены класса и неразрешённых ссылок используется
стандартное оформление IDE.

---

## Источники подсветки

В `Settings | Tools | Throwable Highlighter` источник выбирается отдельно для `Class`, `Import`, `Catch`, `Throws` и
`Javadoc`.

- `Throwable Highlighter` применяет атрибуты категории типа из цветовой схемы
  во всех пяти контекстах.
- `Java highlighting` использует стандартное оформление IDE для выбранного контекста.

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

Ключи категорий `CLASS` и базовые ключи `IMPORT`, `CATCH`, `THROWS` и `JAVADOC`
наследуют атрибуты `THROWABLE_CLASS`. В каждой группе ключи `Checked`,
`Runtime exception` и `Error` наследуют базовые атрибуты этой группы.

Собственные атрибуты категории применяются в пределах её контекста.
Наследующие категории получают изменения базовых атрибутов автоматически.

![Наследование атрибутов Import от Class](images/throwable-import-inheritance.png)

На снимке показана прежняя версия интерфейса. В текущей схеме соответствующая
настройка называется `Import > Base attributes`.

---

## Ограничения

Настройки применяются только к Java-коду.

Подсветка доступна для типов, которые могут быть разрешены IntelliJ IDEA и являются `Throwable` либо его наследниками.
