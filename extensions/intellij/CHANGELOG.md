# Changelog

All notable changes to this project are documented in this file.

The project follows Semantic Versioning.

## [Unreleased]

## [1.8.0] - 2026-12-13

### Added

- Separate color scheme attributes for checked types, runtime exceptions, and
  errors in explicit imports and Javadoc. The new categories inherit your
  existing `Import` and `Javadoc` attributes by default.
- Highlighting for links to Throwable classes in Javadoc `{@link}` and
  `{@linkplain}` tags on classes, methods, and constructors.

## [1.7.0] - 2026-11-29

### Added

- Separate color scheme attributes for checked types, runtime exceptions, and errors in `throws` clauses.
  Existing `Throws` attributes are inherited by default.
- A live Java preview in the highlighting source settings shows changes before you apply them.
- Actions to switch all contexts to Java or Throwable Highlighter at once.

### Changed

- The highlighting source settings use short context labels and link directly to the color scheme settings.

## [1.6.0] - 2026-11-20

### Added

- Separate color scheme attributes for checked types, runtime exceptions, and errors
  in class declarations and references.
- Separate category attributes for catch parameters, including mixed multi-catch.
  Existing catch attributes are inherited by default.

### Changed

- The color scheme preview demonstrates all three categories in class and catch contexts.
- Color settings are grouped under `Class` and `Catch`, with base and category attributes.
- Existing color keys and configured attributes are preserved.

## [1.5.0] - 2026-11-07

### Added

- Independent highlighting source selection for class declarations and references, explicit imports, `catch`, `throws`,
  and supported Javadoc tags under `Settings | Tools | Throwable Highlighter`.
  Existing `catch` source settings carry over on upgrade.

## [1.4.0] - 2026-10-30

### Added

- Configurable highlighting for Throwable class names in Javadoc `@throws` and `@exception` tags on methods and constructors.
- The `Throwable Javadoc` color key, which inherits the `Throwable class` color by default.
- A catch highlighting source selector with `Throwable catch` and `Java highlighting` options.
- Application-wide source settings under `Settings | Tools | Throwable Highlighter`.

### Changed

- Reduced unnecessary PSI ancestor traversal when determining highlighting contexts.

## [1.3.0] - 2026-10-15

### Added

- Configurable highlighting for Throwable types in `throws` clauses.
- The `Throwable throws` color key, which inherits the `Throwable class` color by default.

### Documentation

- Documented the `throws` highlighting context and its configuration.

## [1.2.0] - 2026-10-09

### Added

- Configurable highlighting for Throwable types in `catch` clauses.
- The `Throwable catch` color key, which inherits the `Throwable class` color by default.

### Documentation

- Added project documentation for architecture, configuration, roadmap,
  documentation language rules, and architectural decisions.
- Updated the README and plugin description to document import and catch highlighting.
- Clarified that highlighting applies to `Throwable` and its subclasses.

### Fixed

- Color settings preview preserves standard Java syntax highlighting for non-Throwable code.

## [1.1.0] - 2026-10-05

### Added

- Configurable highlighting for explicit imports of `Throwable` and its subclasses.
- The `Throwable import` color key.

### Changed

- Import highlighting applies only to the imported class name.
- `Throwable import` inherits the `Throwable class` color by default.

## [1.0.0] - 2026-09-30

### Added

- Initial release of Throwable Highlighter.
- Highlighting for declarations and references to `Throwable` and its subclasses.
- Support for custom exception classes and transitive inheritance.
- Configurable highlighting through the IntelliJ IDEA color scheme.

[Unreleased]: https://github.com/Hedgerock/throwable-highlighter/compare/intellij-v1.6.0...HEAD
[1.8.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.7.0...intellij-v1.8.0
[1.7.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.6.0...intellij-v1.7.0
[1.6.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.5.0...intellij-v1.6.0
[1.5.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Hedgerock/throwable-highlighter/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Hedgerock/throwable-highlighter/releases/tag/v1.0.0
