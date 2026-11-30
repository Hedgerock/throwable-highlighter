# Changelog

## Unreleased

- Recognizes more standard Java exceptions and errors, including `SQLException`
  and `NoSuchFileException`, as soon as their declarations are resolved.
- Keeps highlighting on subsequent lines while a string or character literal is incomplete.
- Handles Unicode escapes when finding the boundaries of Java comments and literals.

## 0.2.0

- Highlights more Java exception and error types, including subclasses with a type annotation in their `extends` clause.

## 0.1.0

- First public release of Throwable Highlighter for VS Code on Windows.
