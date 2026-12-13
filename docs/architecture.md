# Архитектура плагина

## Назначение

Throwable Highlighter выделяет в Java-коде Throwable и его наследников.

Плагин поддерживает отдельную подсветку для:

- объявлений классов;
- ссылок на классы;
- явных импортов классов;
- типов `Throwable` и его наследников в параметрах `catch`;
- типов `Throwable` и его наследников в списках `throws` методов и конструкторов;
- имён классов Throwable в `@throws` и `@exception` методов и конструкторов,
  а также в ссылках `{@link}` и `{@linkplain}` на классы.

---

## Компоненты

### `ThrowableAnnotator`

`ThrowableAnnotator` реализует интерфейс `Annotator` и обрабатывает PSI-элементы Java.

Компонент обрабатывает четыре PSI-сценария:

- `PsiClass` — объявление класса;
- `PsiJavaCodeReferenceElement` — ссылка на класс;
- `PsiImportStatement` — явный импорт класса;
- `PsiDocTag` — Javadoc-тег.

Для ссылок и явных импортов аннотатор разрешает элемент в `PsiClass`.
Объявление класса уже представлено `PsiClass`. После этого аннотатор проверяет, является ли класс `Throwable` либо его
наследником.

Проверка выполняется через `InheritanceUtil.isInheritor`. Транзитивное наследование поддерживается стандартным механизмом
IntelliJ Platform.

Импорты с символом `*` не подсвечиваются. Для явного импорта подсвечивается только имя импортируемого класса, без имени
пакета.

Ссылки внутри `PsiImportStatement` и `PsiDocComment` не обрабатываются общей веткой ссылок `CLASS`.
Импорты и целевые Javadoc-теги обрабатываются отдельно.

Для обычных ссылок аннотатор определяет контекст подсветки. Если `PsiJavaCodeReferenceElement` находится в `PsiTypeElement`
параметра `PsiCatchSection`, используется контекст `CATCH`. Если ссылка находится в списке, возвращаемом `PsiMethod.getThrowsList()`,
используется контекст `THROWS`. Во всех остальных случаях используется контекст `CLASS`.

Проверка принадлежности к `PsiTypeElement` исключает применение контекста `CATCH` к ссылкам внутри тела блока `catch`.

`PsiMethod` представляет методы и конструкторы. Проверка `PsiMethod.getThrowsList()` ограничивает контекст `THROWS` ссылками
на типы в секции `throws` и не затрагивает ссылки внутри тела метода или конструктора.

Поиск родительских PSI-элементов ограничен границами кода.

Общая ветка ссылок не ищет импорт или Javadoc за пределами ближайшего блока, метода или класса.
Поиск `PsiCatchSection` останавливается на `PsiCodeBlock`, `PsiMethod` или `PsiClass`.
Поиск `PsiMethod` для контекста `THROWS` останавливается на `PsiCodeBlock` или `PsiClass`.

Регрессионные тесты проверяют квалифицированные ссылки в объявлениях и независимость
контекстов внутри локального класса, объявленного в блоке `catch`.

Для `PsiDocTag` аннотатор проверяет имя тега и владельца комментария.
Для `@throws` и `@exception` методов и конструкторов `PsiDocReferenceHolder`
извлекается из значения тега. Для `{@link}` и `{@linkplain}` в Javadoc классов,
методов и конструкторов он ищется среди прямых дочерних элементов тега.

Java-ссылка разрешается в `PsiClass`. Диапазон аннотации охватывает простое
имя класса. При источнике `PLUGIN` аннотатор определяет категорию через
`ThrowableTypeClassifier` и получает её ключ из `ThrowableHighlightingStyles`.

При источнике `PLUGIN` аннотатор получает описание оформления из `ThrowableHighlightingStyles`.
Для контекстов с категориями используется `ThrowableTypeClassifier`. Для остальных контекстов
выполняется проверка принадлежности типа к `Throwable`.

При источнике `JAVA` аннотация плагина не создаётся.

### `ThrowableHighlightingContext`

Перечисление представляет место применения подсветки и хранит severity и подпись контекста.

| Контекст  | Severity          | Подпись контекста |
| --------- | ----------------- | ----------------- |
| `CLASS`   | `INFORMATION`     | `Class`           |
| `IMPORT`  | `TEXT_ATTRIBUTES` | `Import`          |
| `CATCH`   | `INFORMATION`     | `Catch`           |
| `THROWS`  | `INFORMATION`     | `Throws`          |
| `JAVADOC` | `INFORMATION`     | `Javadoc`         |

Контекст определяет `ThrowableAnnotator`. Подписи используются формой выбора источников.

### `ThrowableCategory`

Перечисление представляет категорию разрешённого Java-типа:
`CHECKED`, `RUNTIME_EXCEPTION` или `ERROR`.

Категорию определяет `ThrowableTypeClassifier`.

### `ThrowableHighlightingStyles`

Каталог содержит неизменяемые описания оформления поддерживаемых контекстов.

`StyleDefinition` описывает одну настройку цветовой схемы: путь в дереве настроек, цветовой ключ и необязательный тег предпросмотра.

`ContextStyles` объединяет базовое оформление контекста и оформление трёх его категорий. Все пять контекстов используют категории.

`forContext()` возвращает описание оформления контекста. `allStyles()` предоставляет общий список настроек для страницы цветовой схемы.

Аннотатор выбирает цветовой ключ через каталог. Страница цветовой схемы получает из тех же описаний дескрипторы настроек
и соответствия тегов предпросмотра.

Пути вида `Class//Checked` задают группировку штатным механизмом `ColorSettingsPage`. Объявления цветовых ключей и связи
наследования находятся в `ThrowableHighlighting`.

### `ThrowableTypeClassifier`

Компонент определяет категорию разрешённого `PsiClass` через `InheritanceUtil.isInheritor`. Проверяется принадлежность к
`Throwable`, затем к ветвям `RuntimeException` и `Error`. Остальные типы иерархии относятся к `CHECKED`.

Для обычного класса возвращается `null`.

### `ThrowableHighlighting`

`ThrowableHighlighting` объявляет цветовые ключи плагина:

- `THROWABLE_CLASS` — родительские атрибуты категорий и контекстов;
- `THROWABLE_CHECKED` — checked-типы в `CLASS`;
- `THROWABLE_RUNTIME_EXCEPTION` — `RuntimeException` и его наследники в `CLASS`;
- `THROWABLE_ERROR` — `Error` и его наследники в `CLASS`;
- `THROWABLE_IMPORT` — родительские атрибуты категорий `IMPORT`;
- `THROWABLE_IMPORT_CHECKED` — checked-типы в явных импортах;
- `THROWABLE_IMPORT_RUNTIME_EXCEPTION` — `RuntimeException` и его наследники в явных импортах;
- `THROWABLE_IMPORT_ERROR` — `Error` и его наследники в явных импортах;
- `THROWABLE_CATCH` — родительские атрибуты категорий `CATCH`;
- `THROWABLE_CATCH_CHECKED` — checked-типы в параметрах `catch`;
- `THROWABLE_CATCH_RUNTIME_EXCEPTION` — `RuntimeException` и его наследники в параметрах `catch`;
- `THROWABLE_CATCH_ERROR` — `Error` и его наследники в параметрах `catch`;
- `THROWABLE_THROWS` — родительские атрибуты категорий `THROWS`;
- `THROWABLE_THROWS_CHECKED` — checked-типы в списках `throws`;
- `THROWABLE_THROWS_RUNTIME_EXCEPTION` — `RuntimeException` и его наследники в списках `throws`;
- `THROWABLE_THROWS_ERROR` — `Error` и его наследники в списках `throws`;
- `THROWABLE_JAVADOC` — родительские атрибуты категорий `JAVADOC`;
- `THROWABLE_JAVADOC_CHECKED` — checked-типы в поддерживаемых ссылках Javadoc;
- `THROWABLE_JAVADOC_RUNTIME_EXCEPTION` — `RuntimeException` и его наследники в поддерживаемых ссылках Javadoc;
- `THROWABLE_JAVADOC_ERROR` — `Error` и его наследники в поддерживаемых ссылках Javadoc.

Ключи категорий наследуют базовые атрибуты своего контекста.

### `ThrowableColorSettingsPage`

`ThrowableColorSettingsPage` добавляет раздел `Throwable Highlighter` в настройки цветовой схемы IDE.

Страница формирует 20 дескрипторов настроек и 15 соответствий тегов
предпросмотра из `ThrowableHighlightingStyles`. Все пять групп содержат
базовые атрибуты и категории. Java-пример показывает все три категории
в каждом контексте, включая ссылки на типы в Javadoc.

### `ThrowableHighlightingSource`

Перечисление задаёт общий источник для каждого контекста подсветки.

- `PLUGIN` применяет ключ категории в выбранном контексте.
- `JAVA` использует стандартное оформление IDE.

### `ThrowableHighlightingSettings`

Сервис уровня приложения хранит неизменяемый набор источников. Для каждого контекста по умолчанию используется `PLUGIN`.

Состояние сохраняется в `throwable-highlighter.xml`.
Для совместимости с версией 1.4.0 сервис читает и записывает поле `catchHighlightingSource` через `CatchHighlightingSource`.
При загрузке `THROWABLE_CATCH` преобразуется в `PLUGIN`, а `JAVA` — в `JAVA` общей модели.

`getState()` формирует отдельный объект сериализации из одного снимка настроек.
`updateHighlightingSources()` публикует весь выбранный набор одним обновлением.

### `ThrowableHighlightingSettingsComponent`

Swing-компонент создаёт селект для каждого контекста и хранит выбранные значения как черновик страницы настроек. Массовые
действия меняют источники в том же черновике.

### `ThrowableHighlightingPreview`

Встроенный редактор использует Java-пример из `ThrowableColorSettingsPage` и сопоставляет его теги с контекстами и цветовыми
ключами из `ThrowableHighlightingStyles`. При смене источника обновляется разметка соответствующего контекста.

### `ThrowableHighlightingSettingsConfigurable`

Компонент загружает сохранённые источники при создании формы и при сбросе черновика.

При применении нового набора `Configurable` сохраняет источники и вызывает `DaemonCodeAnalyzer.restart(reason)`
один раз для каждого открытого проекта. Перезапуск анализа выполняется при изменении набора.

### `plugin.xml`

`plugin.xml` объявляет зависимости от IntelliJ Platform и Java-поддержки.

Файл регистрирует:

- Java-аннотатор `ThrowableAnnotator`;
- страницу настроек цветов `ThrowableColorSettingsPage`;
- страницу выбора источника подсветки `ThrowableHighlightingSettingsConfigurable`.

---

## Поток обработки

```text
PSI-элемент Java
    → определение поддерживаемого PSI-сценария
    → получение класса, контекста и диапазона
    → проверка необходимости аннотации для выбранного источника
    → получение описания оформления контекста из каталога
    → классификация разрешённого типа Throwable
    → выбор цветового ключа из описания оформления
    → аннотация с severity контекста
    → отображение по текущей цветовой схеме
```

---

## Ограничения

Плагин обрабатывает только Java-код.

Плагин не выполняет статический анализ исключений и не заменяет встроенные инспекции IntelliJ IDEA.

Поддерживаемые цели и диапазоны подсветки описаны в [контракте Java-подсветки](specification/java-highlighting-contract.md).
