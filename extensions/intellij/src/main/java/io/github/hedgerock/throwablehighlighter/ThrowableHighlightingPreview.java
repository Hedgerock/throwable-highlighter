package io.github.hedgerock.throwablehighlighter;

import com.intellij.ide.highlighter.JavaFileType;
import com.intellij.openapi.editor.Editor;
import com.intellij.openapi.editor.EditorFactory;
import com.intellij.openapi.editor.EditorSettings;
import com.intellij.openapi.editor.colors.TextAttributesKey;
import com.intellij.openapi.editor.ex.EditorEx;
import com.intellij.openapi.editor.highlighter.EditorHighlighterFactory;
import com.intellij.openapi.editor.markup.HighlighterLayer;
import com.intellij.openapi.editor.markup.HighlighterTargetArea;
import com.intellij.openapi.editor.markup.MarkupModel;
import com.intellij.openapi.editor.markup.RangeHighlighter;
import com.intellij.ui.EditorTextField;
import com.intellij.util.ui.JBUI;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.swing.BorderFactory;

final class ThrowableHighlightingPreview extends EditorTextField {

    private static final Pattern PREVIEW_TAG = Pattern.compile("<(throwable[A-Za-z]+)>([^<>]+)</\\1>");
    private static final PreviewSample SAMPLE = createSample();

    private final Supplier<Map<ThrowableHighlightingContext, ThrowableHighlightingSource>> selectedSources;
    private final Map<ThrowableHighlightingContext, List<RangeHighlighter>> highlighters =
            new EnumMap<>(ThrowableHighlightingContext.class);

    ThrowableHighlightingPreview(
            Supplier<Map<ThrowableHighlightingContext, ThrowableHighlightingSource>> selectedSources) {
        super(EditorFactory.getInstance().createDocument(SAMPLE.text()), null, JavaFileType.INSTANCE, true, false);
        this.selectedSources = selectedSources;
    }

    void updateSource(ThrowableHighlightingContext context, ThrowableHighlightingSource source) {
        Editor editor = getEditor();
        if (editor != null) {
            updateHighlights(editor.getMarkupModel(), context, source);
        }
    }

    @Override
    protected EditorEx createEditor() {
        EditorEx editor = super.createEditor();
        var scheme = editor.getColorsScheme();

        editor.setFontSize(scheme.getEditorFontSize2D() + 2.0f);
        editor.setHighlighter(EditorHighlighterFactory.getInstance()
                .createEditorHighlighter(new ThrowableColorSettingsPage().getHighlighter(), scheme));
        editor.setBackgroundColor(scheme.getDefaultBackground());

        var scrollPane = editor.getScrollPane();
        scrollPane.setViewportBorder(
                BorderFactory.createCompoundBorder(scrollPane.getViewportBorder(), JBUI.Borders.empty(8, 10)));

        EditorSettings settings = editor.getSettings();
        settings.setWhitespacesShown(true);
        settings.setLeadingWhitespaceShown(true);
        settings.setInnerWhitespaceShown(false);
        settings.setTrailingWhitespaceShown(false);
        settings.setCaretRowShown(true);
        settings.setRightMargin(110);
        settings.setRightMarginShown(true);

        editor.setVerticalScrollbarVisible(true);
        editor.setHorizontalScrollbarVisible(true);
        editor.getCaretModel().moveToOffset(0);

        highlighters.clear();
        MarkupModel markup = editor.getMarkupModel();
        selectedSources.get().forEach((context, source) -> updateHighlights(markup, context, source));

        return editor;
    }

    @Override
    public void removeNotify() {
        super.removeNotify();
        highlighters.clear();
    }

    private void updateHighlights(
            MarkupModel markup, ThrowableHighlightingContext context, ThrowableHighlightingSource source) {
        List<RangeHighlighter> previous = highlighters.remove(context);
        if (previous != null) {
            previous.forEach(markup::removeHighlighter);
        }

        if (source == ThrowableHighlightingSource.PLUGIN) {
            List<RangeHighlighter> current = SAMPLE.ranges().stream()
                    .filter(range -> range.style().context() == context)
                    .map(range -> markup.addRangeHighlighter(
                            range.style().key(),
                            range.startOffset(),
                            range.endOffset(),
                            HighlighterLayer.ADDITIONAL_SYNTAX,
                            HighlighterTargetArea.EXACT_RANGE))
                    .toList();
            highlighters.put(context, current);
        }
    }

    private static PreviewSample createSample() {
        Map<String, PreviewStyle> stylesByTag = new HashMap<>();
        for (ThrowableHighlightingContext context : ThrowableHighlightingContext.values()) {
            var styles = ThrowableHighlightingStyles.forContext(context);
            addPreviewStyle(stylesByTag, context, styles.baseStyleDefinition());
            styles.categoryStyles().values().forEach(style -> addPreviewStyle(stylesByTag, context, style));
        }

        String demo = new ThrowableColorSettingsPage().getDemoText();
        Matcher matcher = PREVIEW_TAG.matcher(demo);
        StringBuilder javaText = new StringBuilder(demo.length());
        List<PreviewRange> ranges = new ArrayList<>();
        int previousEnd = 0;

        while (matcher.find()) {
            javaText.append(demo, previousEnd, matcher.start());
            int startOffset = javaText.length();
            javaText.append(matcher.group(2));

            PreviewStyle style = stylesByTag.get(matcher.group(1));
            if (style != null) {
                ranges.add(new PreviewRange(startOffset, javaText.length(), style));
            }

            previousEnd = matcher.end();
        }

        javaText.append(demo, previousEnd, demo.length());
        return new PreviewSample(javaText.toString(), List.copyOf(ranges));
    }

    private static void addPreviewStyle(
            Map<String, PreviewStyle> stylesByTag,
            ThrowableHighlightingContext context,
            ThrowableHighlightingStyles.StyleDefinition style) {
        String tag = style.previewTag();
        if (tag != null) {
            stylesByTag.put(tag, new PreviewStyle(context, style.attributesKey()));
        }
    }

    private record PreviewSample(String text, List<PreviewRange> ranges) {}

    private record PreviewRange(int startOffset, int endOffset, PreviewStyle style) {}

    private record PreviewStyle(ThrowableHighlightingContext context, TextAttributesKey key) {}
}
