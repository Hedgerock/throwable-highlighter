package io.github.hedgerock.throwablehighlighter;

import com.intellij.lang.annotation.AnnotationHolder;
import com.intellij.lang.annotation.Annotator;
import com.intellij.openapi.editor.colors.TextAttributesKey;
import com.intellij.psi.PsiCatchSection;
import com.intellij.psi.PsiClass;
import com.intellij.psi.PsiCodeBlock;
import com.intellij.psi.PsiElement;
import com.intellij.psi.PsiIdentifier;
import com.intellij.psi.PsiImportStatement;
import com.intellij.psi.PsiJavaCodeReferenceElement;
import com.intellij.psi.PsiMethod;
import com.intellij.psi.PsiParameter;
import com.intellij.psi.PsiTypeElement;
import com.intellij.psi.javadoc.PsiDocComment;
import com.intellij.psi.javadoc.PsiDocReferenceHolder;
import com.intellij.psi.javadoc.PsiDocTag;
import com.intellij.psi.javadoc.PsiInlineDocTag;
import com.intellij.psi.util.InheritanceUtil;
import com.intellij.psi.util.PsiTreeUtil;
import org.jetbrains.annotations.NotNull;

public final class ThrowableAnnotator implements Annotator {

    @Override
    public void annotate(@NotNull PsiElement psiElement, @NotNull AnnotationHolder annotationHolder) {
        if (psiElement instanceof PsiImportStatement importStatement) {
            annotateImport(importStatement, annotationHolder);
            return;
        }

        if (psiElement instanceof PsiDocTag docTag) {
            annotateJavadocTag(docTag, annotationHolder);
            return;
        }

        if (psiElement instanceof PsiJavaCodeReferenceElement referenceElement) {
            PsiElement parent = PsiTreeUtil.getParentOfType(
                    referenceElement,
                    PsiImportStatement.class,
                    PsiDocComment.class,
                    PsiCodeBlock.class,
                    PsiMethod.class,
                    PsiClass.class);

            if (parent instanceof PsiImportStatement || parent instanceof PsiDocComment) {
                return;
            }

            annotateReference(referenceElement, annotationHolder);
            return;
        }

        if (psiElement instanceof PsiClass psiClass) {
            annotateDeclaration(psiClass, annotationHolder);
        }
    }

    private void annotateImport(PsiImportStatement importStatement, AnnotationHolder annotationHolder) {
        if (importStatement.isOnDemand()) {
            return;
        }

        PsiElement resolved = importStatement.resolve();

        if (!(resolved instanceof PsiClass psiClass)) {
            return;
        }

        PsiJavaCodeReferenceElement importReference = importStatement.getImportReference();

        if (importReference == null) {
            return;
        }

        PsiElement className = importReference.getReferenceNameElement();

        if (className == null) {
            return;
        }

        annotateThrowableType(psiClass, className, ThrowableHighlightingContext.IMPORT, annotationHolder);
    }

    private void annotateDeclaration(PsiClass psiClass, AnnotationHolder annotationHolder) {
        PsiIdentifier identifier = psiClass.getNameIdentifier();

        if (identifier == null) {
            return;
        }

        annotateThrowableType(psiClass, identifier, ThrowableHighlightingContext.CLASS, annotationHolder);
    }

    private void annotateReference(PsiJavaCodeReferenceElement referenceElement, AnnotationHolder annotationHolder) {
        PsiElement resolved = referenceElement.resolve();

        if (!(resolved instanceof PsiClass psiClass)) {
            return;
        }

        ThrowableHighlightingContext context = getReferenceHighlightingContext(referenceElement);

        annotateThrowableType(psiClass, referenceElement, context, annotationHolder);
    }

    private void annotateJavadocTag(PsiDocTag docTag, AnnotationHolder annotationHolder) {
        String tagName = docTag.getName();
        PsiElement referenceContainer;

        if (docTag instanceof PsiInlineDocTag) {
            if (!"link".equals(tagName) && !"linkplain".equals(tagName)) {
                return;
            }

            PsiElement owner = docTag.getContainingComment().getOwner();
            if (!(owner instanceof PsiClass) && !(owner instanceof PsiMethod)) {
                return;
            }

            referenceContainer = docTag;
        } else {
            if (!"throws".equals(tagName) && !"exception".equals(tagName)) {
                return;
            }

            if (!(docTag.getContainingComment().getOwner() instanceof PsiMethod)) {
                return;
            }

            referenceContainer = docTag.getValueElement();
        }

        PsiDocReferenceHolder referenceHolder =
                PsiTreeUtil.getChildOfType(referenceContainer, PsiDocReferenceHolder.class);

        if (referenceHolder == null) {
            return;
        }

        PsiJavaCodeReferenceElement referenceElement =
                PsiTreeUtil.getChildOfType(referenceHolder, PsiJavaCodeReferenceElement.class);

        if (referenceElement == null) {
            return;
        }

        PsiElement className = referenceElement.getReferenceNameElement();

        if (className == null) {
            return;
        }

        PsiElement resolved = referenceElement.resolve();

        if (!(resolved instanceof PsiClass psiClass)) {
            return;
        }

        annotateThrowableType(psiClass, className, ThrowableHighlightingContext.JAVADOC, annotationHolder);
    }

    private ThrowableHighlightingContext getReferenceHighlightingContext(PsiJavaCodeReferenceElement referenceElement) {
        if (isCatchParameterType(referenceElement)) {
            return ThrowableHighlightingContext.CATCH;
        }

        return isThrowsType(referenceElement)
                ? ThrowableHighlightingContext.THROWS
                : ThrowableHighlightingContext.CLASS;
    }

    private boolean isThrowsType(PsiJavaCodeReferenceElement referenceElement) {
        PsiMethod method = PsiTreeUtil.getParentOfType(
                referenceElement, PsiMethod.class, true, PsiCodeBlock.class, PsiClass.class);

        return method != null && PsiTreeUtil.isAncestor(method.getThrowsList(), referenceElement, false);
    }

    private boolean isCatchParameterType(PsiJavaCodeReferenceElement referenceElement) {
        PsiCatchSection catchSection = PsiTreeUtil.getParentOfType(
                referenceElement, PsiCatchSection.class, true, PsiCodeBlock.class, PsiMethod.class, PsiClass.class);

        if (catchSection == null) {
            return false;
        }

        PsiParameter parameter = catchSection.getParameter();

        if (parameter == null) {
            return false;
        }

        PsiTypeElement typeElement = parameter.getTypeElement();

        return PsiTreeUtil.isAncestor(typeElement, referenceElement, false);
    }

    private void annotateThrowableType(
            PsiClass psiClass,
            PsiElement range,
            ThrowableHighlightingContext context,
            AnnotationHolder annotationHolder) {
        if (!shouldApplyHighlighting(context)) {
            return;
        }

        ThrowableHighlightingStyles.ContextStyles styles = ThrowableHighlightingStyles.forContext(context);

        TextAttributesKey textAttributesKey;

        if (styles.hasCategories()) {
            ThrowableCategory category = ThrowableTypeClassifier.classify(psiClass);

            if (category == null) {
                return;
            }

            textAttributesKey = styles.categoryStyle(category).attributesKey();
        } else {
            if (!isThrowableType(psiClass)) {
                return;
            }

            textAttributesKey = styles.baseStyleDefinition().attributesKey();
        }

        applyHighlight(range, context, textAttributesKey, annotationHolder);
    }

    private boolean shouldApplyHighlighting(ThrowableHighlightingContext context) {
        return ThrowableHighlightingSettings.getInstance().getHighlightingSource(context)
                == ThrowableHighlightingSource.PLUGIN;
    }

    private void applyHighlight(
            PsiElement range,
            ThrowableHighlightingContext context,
            TextAttributesKey textAttributesKey,
            AnnotationHolder annotationHolder) {
        annotationHolder
                .newSilentAnnotation(context.getSeverity())
                .range(range)
                .textAttributes(textAttributesKey)
                .create();
    }

    private boolean isThrowableType(PsiClass psiClass) {
        return InheritanceUtil.isInheritor(psiClass, Throwable.class.getName());
    }
}
