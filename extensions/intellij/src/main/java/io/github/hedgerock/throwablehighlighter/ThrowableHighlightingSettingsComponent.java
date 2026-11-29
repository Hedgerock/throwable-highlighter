package io.github.hedgerock.throwablehighlighter;

import com.intellij.application.options.colors.ColorAndFontOptions;
import com.intellij.ide.DataManager;
import com.intellij.openapi.ui.ComboBox;
import com.intellij.ui.TitledSeparator;
import com.intellij.ui.components.ActionLink;
import com.intellij.ui.components.JBLabel;
import com.intellij.util.ui.FormBuilder;
import com.intellij.util.ui.JBUI;
import com.intellij.util.ui.UIUtil;
import java.awt.BorderLayout;
import java.awt.event.ItemEvent;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import javax.swing.Box;
import javax.swing.DefaultListCellRenderer;
import javax.swing.JComponent;
import javax.swing.JPanel;
import javax.swing.ListCellRenderer;
import org.jetbrains.annotations.NotNull;

public final class ThrowableHighlightingSettingsComponent {

    private final EnumMap<ThrowableHighlightingContext, ComboBox<ThrowableHighlightingSource>> sourceComboBoxes =
            new EnumMap<>(ThrowableHighlightingContext.class);
    private final JPanel panel;

    public ThrowableHighlightingSettingsComponent() {
        FormBuilder sources = FormBuilder.createFormBuilder().setVerticalGap(8).setHorizontalGap(12);

        for (ThrowableHighlightingContext context : ThrowableHighlightingContext.values()) {
            ComboBox<ThrowableHighlightingSource> comboBox = new ComboBox<>(ThrowableHighlightingSource.values());
            comboBox.setName(context.name());
            comboBox.setRenderer(createSourceRenderer());

            sourceComboBoxes.put(context, comboBox);
            JBLabel label = new JBLabel(context.getDisplayName());
            label.setLabelFor(comboBox);
            sources.addLabeledComponent(label, JBUI.Panels.simplePanel().addToLeft(comboBox));
        }

        JBLabel scope = new JBLabel("Applies to all projects.", UIUtil.ComponentStyle.SMALL, UIUtil.FontColor.BRIGHTER);

        ActionLink colorSchemeLink = new ActionLink("Open Color Scheme settings");
        colorSchemeLink.addActionListener(event -> ColorAndFontOptions.selectOrEditColor(
                DataManager.getInstance().getDataContext(colorSchemeLink), null, ThrowableColorSettingsPage.class));

        ActionLink usePluginForAll = new ActionLink("Use plugin for all");
        usePluginForAll.addActionListener(event -> setSourceForAll(ThrowableHighlightingSource.PLUGIN));

        ActionLink useJavaForAll = new ActionLink("Use Java for all");
        useJavaForAll.addActionListener(event -> setSourceForAll(ThrowableHighlightingSource.JAVA));

        Box bulkActions = Box.createHorizontalBox();
        bulkActions.add(useJavaForAll);
        bulkActions.add(Box.createHorizontalStrut(JBUI.scale(12)));
        bulkActions.add(usePluginForAll);

        ThrowableHighlightingPreview preview = new ThrowableHighlightingPreview(this::getSelectedSources);
        sourceComboBoxes.forEach((context, comboBox) -> comboBox.addItemListener(event -> {
            if (event.getStateChange() == ItemEvent.SELECTED) {
                preview.updateSource(context, (ThrowableHighlightingSource) event.getItem());
            }
        }));

        JPanel controls = FormBuilder.createFormBuilder()
                .addComponent(JBUI.Panels.simplePanel().addToLeft(bulkActions))
                .addComponent(sources.getPanel(), 8)
                .addComponent(JBUI.Panels.simplePanel().addToLeft(colorSchemeLink), 12)
                .addComponentFillVertically(new JPanel(), 0)
                .getPanel();

        JPanel previewPanel = new JPanel(new BorderLayout(0, JBUI.scale(6)));
        previewPanel.add(new JBLabel("Preview"), BorderLayout.NORTH);
        previewPanel.add(preview, BorderLayout.CENTER);
        previewPanel.setPreferredSize(JBUI.size(360, 260));

        JPanel body = new JPanel(new BorderLayout(JBUI.scale(16), 0));
        body.add(controls, BorderLayout.WEST);
        body.add(previewPanel, BorderLayout.CENTER);

        panel = FormBuilder.createFormBuilder()
                .addComponent(new TitledSeparator("Highlighting Sources"))
                .addComponent(scope, 4)
                .addComponentFillVertically(body, 8)
                .getPanel();
    }

    public @NotNull JPanel getPanel() {
        return panel;
    }

    public @NotNull JComponent getPreferredFocusedComponent() {
        return Objects.requireNonNull(sourceComboBoxes.get(ThrowableHighlightingContext.CLASS));
    }

    @NotNull
    Map<ThrowableHighlightingContext, ThrowableHighlightingSource> getSelectedSources() {
        EnumMap<ThrowableHighlightingContext, ThrowableHighlightingSource> selectedSources =
                new EnumMap<>(ThrowableHighlightingContext.class);

        sourceComboBoxes.forEach((context, comboBox) -> selectedSources.put(
                context, Objects.requireNonNull((ThrowableHighlightingSource) comboBox.getSelectedItem())));

        return selectedSources;
    }

    void setSelectedSources(@NotNull Map<ThrowableHighlightingContext, ThrowableHighlightingSource> sources) {
        sourceComboBoxes.forEach((context, comboBox) -> comboBox.setSelectedItem(sources.get(context)));
    }

    private static ListCellRenderer<ThrowableHighlightingSource> createSourceRenderer() {
        DefaultListCellRenderer renderer = new DefaultListCellRenderer();
        return (list, source, index, selected, focused) -> {
            renderer.getListCellRendererComponent(list, source, index, selected, focused);
            renderer.setText(
                    source == null
                            ? ""
                            : switch (source) {
                                case PLUGIN -> "Throwable Highlighter";
                                case JAVA -> "Java highlighting";
                            });
            return renderer;
        };
    }

    private void setSourceForAll(ThrowableHighlightingSource source) {
        sourceComboBoxes.values().forEach(comboBox -> comboBox.setSelectedItem(source));
    }
}
