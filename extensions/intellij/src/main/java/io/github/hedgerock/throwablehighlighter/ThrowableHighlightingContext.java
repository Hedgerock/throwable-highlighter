package io.github.hedgerock.throwablehighlighter;

import com.intellij.lang.annotation.HighlightSeverity;
import org.jetbrains.annotations.Nls;
import org.jetbrains.annotations.NotNull;

enum ThrowableHighlightingContext {
    CLASS("Class", HighlightSeverity.INFORMATION),
    IMPORT("Import", HighlightSeverity.TEXT_ATTRIBUTES),
    CATCH("Catch", HighlightSeverity.INFORMATION),
    THROWS("Throws", HighlightSeverity.INFORMATION),
    JAVADOC("Javadoc", HighlightSeverity.INFORMATION);

    private final @Nls String displayName;
    private final HighlightSeverity severity;

    ThrowableHighlightingContext(@Nls String displayName, HighlightSeverity severity) {
        this.displayName = displayName;
        this.severity = severity;
    }

    @Nls
    @NotNull
    public String getDisplayName() {
        return displayName;
    }

    @NotNull
    public HighlightSeverity getSeverity() {
        return severity;
    }
}
