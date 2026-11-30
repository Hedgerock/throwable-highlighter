# Throwable Highlighter

Highlights Java types derived from `Throwable` in class declarations and references, imports, `catch` parameters, and
`throws` clauses.

## What's new in 0.3.0

- Resolves more standard Java exceptions and errors directly, including
  `SQLException` and `NoSuchFileException`, once their declarations are available.
- Keeps highlighting on subsequent lines while a string or character literal is incomplete.
- Handles Unicode escapes when finding the boundaries of Java comments and literals.

## What's new in 0.2.0

Throwable Highlighter recognizes more Java exception types, including classes with an annotated superclass.

[Changelog](https://github.com/Hedgerock/throwable-highlighter/blob/master/extensions/vscode/CHANGELOG.md)

## Preview

![Throwable types highlighted in Java code](https://raw.githubusercontent.com/Hedgerock/throwable-highlighter/master/docs/images/vs-code/title.png)

![Throwable Highlighter color settings](https://raw.githubusercontent.com/Hedgerock/throwable-highlighter/master/docs/images/vs-code/settings.png)

## Getting started

1. Install **Language Support for Java by Red Hat** (`redhat.java`) and use Standard mode.
2. Run **Throwable Highlighter: Open Color Settings** and choose a custom color for **Throwable class**.
3. Open a Java file. Set separate colors for imports, catch parameters, and throws clauses as needed.

Run **Throwable Highlighter: Open Diagnostics** to open the local log.

## Requirements

- Visual Studio Code `1.101.0` or later on Windows.
- Language Support for Java by Red Hat (`redhat.java`) in Standard mode for Java highlighting.
