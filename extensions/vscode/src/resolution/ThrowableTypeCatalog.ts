export class ThrowableTypeCatalog {
    public static readonly KNOWN_TYPES = [
        "java.lang.Throwable",
        "java.lang.Exception",
        "java.lang.RuntimeException",
        "java.io.IOException",
        "java.lang.IllegalArgumentException",
        "java.lang.IllegalStateException",
        "java.lang.Error",
        "java.lang.AssertionError",
        "java.lang.LinkageError",
        "java.lang.NullPointerException",
        "java.lang.UnsupportedOperationException",
        "java.lang.NumberFormatException",
        "java.lang.InterruptedException",
        "java.io.FileNotFoundException",
        "java.io.UncheckedIOException",
        "java.nio.file.NoSuchFileException",
        "java.sql.SQLException",
        "java.util.concurrent.TimeoutException",
        "java.util.concurrent.CompletionException"
    ] as const;

    public static isKnownThrowableType(qualifiedName: string): boolean {
        return this.KNOWN_TYPES.some(knownType => knownType === qualifiedName);
    }
}
