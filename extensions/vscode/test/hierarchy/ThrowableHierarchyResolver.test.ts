import assert from "node:assert/strict";
import {test} from "node:test";

import {ThrowableHierarchyResolver} from "@throwable-highlighter/resolution/hierarchy/ThrowableHierarchyResolver";
import {ThrowableTypeCatalog} from "@throwable-highlighter/resolution/ThrowableTypeCatalog";
import type {
    ClassDeclaration,
    ClassDeclarationResolution,
    HierarchyResolutionContext,
    ThrowableTypeResolution,
    TypeReference
} from "@throwable-highlighter/resolution/hierarchy/index";

type Reference = TypeReference;

test("keeps the last confirmed declaration when its superclass cannot be read", async () => {
    const resolver = createResolver();
    const child = declarationWithSuperclass("ChildException", "ParentException");
    const parent: ClassDeclaration<Reference> = {
        ...declarationWithoutSuperclass("ParentException"),
        directSuperclass: {kind: "unavailable"}
    };

    const result = await resolver.resolve(
        child.nameReference,
        context(3),
        async () => declarationsOf([child]),
        async (parentReference, parentContext) =>
            resolver.resolve(
                parentReference,
                parentContext,
                async () => declarationsOf([parent]),
                async () => assert.fail("The unreadable superclass must not be resolved by the primary traversal.")
            )
    );

    assert.deepEqual(result, {
        kind: "unavailable",
        fallback: {
            declaration: parent,
            visitedDeclarations: new Set(["ChildException"]),
            remainingDepth: 2
        }
    });
});

test("returns no fallback for ambiguous declarations or exhausted depth", async () => {
    const resolver = createResolver();
    const unreadable: ClassDeclaration<Reference> = {
        ...declarationWithoutSuperclass("UnreadableException"),
        directSuperclass: {kind: "unavailable"}
    };
    const scenarios = [
        {declarations: declarationsOf([unreadable, declarationWithoutSuperclass("OtherException")]), depth: 3},
        {declarations: declarationsOf([unreadable], true), depth: 3},
        {declarations: declarationsOf([unreadable]), depth: 0}
    ];

    for (const scenario of scenarios) {
        const result = await resolver.resolve(
            unreadable.nameReference,
            context(scenario.depth),
            async () => scenario.declarations,
            async () => assert.fail("The primary traversal must not resolve an unreadable superclass.")
        );

        assert.deepEqual(result, unavailable());
    }
});

test("returns unavailable when declarations cannot be resolved", async () => {
    const resolver = createResolver();
    let parentWasResolved = false;

    const result = await resolver.resolve(
        reference("UnknownException"),
        context(),
        async () => unavailableDeclarations(),
        async () => {
            parentWasResolved = true;
            return confirmed(true);
        }
    );

    assert.deepEqual(result, unavailable());
    assert.equal(parentWasResolved, false);
});

test("preserves an unavailable result when no declaration confirms Throwable", async () => {
    const resolver = createResolver();

    const result = await resolver.resolve(
        reference("AmbiguousType"),
        context(),
        async () => declarationsOf([declarationWithoutSuperclass("AmbiguousType")], true),
        async () => unavailable()
    );

    assert.deepEqual(result, unavailable());
});

test("returns unavailable for a cycle in the inheritance graph", async () => {
    const resolver = createResolver();

    const declarations = new Map<string, ClassDeclaration<Reference>>([
        ["FirstException", declarationWithSuperclass("FirstException", "SecondException")],
        ["SecondException", declarationWithSuperclass("SecondException", "FirstException")]
    ]);

    const resolvedDeclarations = async (
        currentReference: Reference
    ): Promise<ClassDeclarationResolution<Reference>> => {
        const declaration = declarations.get(currentReference.name);

        return declaration === undefined ? {kind: "unavailable"} : declarationsOf([declaration]);
    };

    const resolveReference = async (
        currentReference: Reference,
        currentContext: HierarchyResolutionContext
    ): Promise<ThrowableTypeResolution> =>
        resolver.resolve(currentReference, currentContext, resolvedDeclarations, resolveReference);

    const result = await resolveReference(reference("FirstException"), context());

    assert.deepEqual(result, unavailable());
});

test("returns unavailable when the depth limit is reached", async () => {
    const resolver = createResolver();
    let parentWasResolved = false;

    const result = await resolver.resolve(
        reference("NestedException"),
        context(0),
        async () => declarationsOf([declarationWithSuperclass("NestedException", "BaseException")]),
        async () => {
            parentWasResolved = true;
            return confirmed(true);
        }
    );

    assert.deepEqual(result, unavailable());
    assert.equal(parentWasResolved, false);
});

test("confirms a class without a superclass as non-Throwable", async () => {
    const resolver = createResolver();

    const result = await resolver.resolve(
        reference("PlainClass"),
        context(),
        async () => declarationsOf([declarationWithoutSuperclass("PlainClass")]),
        async () => unavailable()
    );

    assert.deepEqual(result, confirmed(false));
});

test("passes traversal context to a transitive parent", async () => {
    const resolver = createResolver();

    const result = await resolver.resolve(
        reference("NestedException"),
        context(),
        async () => declarationsOf([declarationWithSuperclass("NestedException", "BaseException")]),
        async (parentReference, parentContext) => {
            assert.equal(parentReference.name, "BaseException");
            assert.deepEqual([...parentContext.visitedDeclarations], ["NestedException"]);
            assert.equal(parentContext.remainingDepth, 15);

            return confirmed(true);
        }
    );

    assert.deepEqual(result, confirmed(true));
});

test("resolves known-named parents instead of confirming them by name", async () => {
    for (const parentResolution of [confirmed(true), confirmed(false), unavailable()]) {
        const resolver = createResolver();
        let parentWasResolved = false;

        const result = await resolver.resolve(
            reference("CustomException"),
            context(),
            async () => declarationsOf([declarationWithSuperclass("CustomException", "RuntimeException")]),
            async parentReference => {
                parentWasResolved = true;
                assert.equal(parentReference.name, "RuntimeException");

                return parentResolution;
            }
        );

        assert.deepEqual(result, parentResolution);
        assert.equal(parentWasResolved, true);
    }
});

test("requires a resolved class declaration even for known type names", async () => {
    for (const name of ["RuntimeException", "java.lang.RuntimeException", "SQLException", "java.sql.SQLException"]) {
        for (const declarationResolution of [unavailableDeclarations(), declarationsOf([])]) {
            const resolver = createResolver();
            let wasResolved = false;
            let parentWasResolved = false;

            const result = await resolver.resolve(
                reference(name),
                context(),
                async () => {
                    wasResolved = true;
                    return declarationResolution;
                },
                async () => {
                    parentWasResolved = true;
                    return confirmed(true);
                }
            );

            assert.deepEqual(result, unavailable());
            assert.equal(wasResolved, true);
            assert.equal(parentWasResolved, false);
        }
    }
});

test("confirms known types by the qualified name of their declarations", async () => {
    for (const qualifiedName of ThrowableTypeCatalog.KNOWN_TYPES) {
        const resolver = createResolver();
        const name = qualifiedName.slice(qualifiedName.lastIndexOf(".") + 1);
        let parentWasResolved = false;

        const result = await resolver.resolve(
            reference(name),
            context(0),
            async () =>
                declarationsOf([
                    {
                        identity: qualifiedName,
                        nameReference: reference(name),
                        qualifiedName,
                        directSuperclass: {
                            kind: "unavailable"
                        }
                    }
                ]),
            async () => {
                parentWasResolved = true;
                return unavailable();
            }
        );

        assert.deepEqual(result, confirmed(true), qualifiedName);
        assert.equal(parentWasResolved, false);
    }
});

test("confirms java.sql.SQLException without resolving its superclass", async () => {
    const resolver = createResolver();
    const declaration = {
        ...declarationWithSuperclass("SQLException", "Exception"),
        qualifiedName: "java.sql.SQLException"
    };

    let parentRequests = 0;

    const result = await resolver.resolve(
        declaration.nameReference,
        context(),
        async () => declarationsOf([declaration]),
        async () => {
            parentRequests++;
            return unavailable();
        }
    );

    assert.deepEqual(result, confirmed(true));
    assert.equal(parentRequests, 0);
});

test("does not confirm unrelated classes with known simple names", async () => {
    for (const qualifiedName of [
        "RuntimeException",
        "example.RuntimeException",
        "java.lang.Outer.RuntimeException",
        "example.SQLException"
    ]) {
        const resolver = createResolver();
        const name = qualifiedName.slice(qualifiedName.lastIndexOf(".") + 1);

        const result = await resolver.resolve(
            reference(name),
            context(),
            async () =>
                declarationsOf([
                    {
                        ...declarationWithoutSuperclass(name),
                        qualifiedName
                    }
                ]),
            async () => unavailable()
        );

        assert.deepEqual(result, confirmed(false), qualifiedName);
    }
});

test("checks inheritance when the qualified name is unknown or outside the catalog", async () => {
    for (const qualifiedName of [
        undefined,
        "RuntimeException",
        "example.RuntimeException",
        "java.lang.Outer.RuntimeException"
    ]) {
        const resolver = createResolver();
        let parentWasResolved = false;

        const result = await resolver.resolve(
            reference("RuntimeException"),
            context(),
            async () =>
                declarationsOf([
                    {
                        ...declarationWithSuperclass("RuntimeException", "Throwable"),
                        qualifiedName
                    }
                ]),
            async parentReference => {
                parentWasResolved = true;
                assert.equal(parentReference.name, "Throwable");

                return confirmed(true);
            }
        );

        assert.deepEqual(result, confirmed(true));
        assert.equal(parentWasResolved, true);
    }
});

function reference(name: string): Reference {
    return {name};
}

function context(remainingDepth = 16): HierarchyResolutionContext {
    return {
        visitedDeclarations: new Set(),
        remainingDepth
    };
}

function confirmed(isThrowable: boolean): ThrowableTypeResolution {
    return {
        kind: "confirmed",
        isThrowable
    };
}

function unavailable(): ThrowableTypeResolution {
    return {
        kind: "unavailable"
    };
}

function unavailableDeclarations(): ClassDeclarationResolution<Reference> {
    return {
        kind: "unavailable"
    };
}

function declarationWithoutSuperclass(identity: string): ClassDeclaration<Reference> {
    return {
        identity,
        nameReference: reference(identity),
        qualifiedName: "example." + identity,
        directSuperclass: {
            kind: "none"
        }
    };
}

function declarationWithSuperclass(identity: string, parentName: string): ClassDeclaration<Reference> {
    return {
        identity,
        qualifiedName: "example." + identity,
        nameReference: reference(identity),
        directSuperclass: {
            kind: "found",
            reference: reference(parentName)
        }
    };
}

function declarationsOf(
    declarations: readonly ClassDeclaration<Reference>[],
    hasUnavailable = false
): ClassDeclarationResolution<Reference> {
    return {
        kind: "found",
        declarations,
        hasUnavailable
    };
}

function createResolver(): ThrowableHierarchyResolver<Reference> {
    return new ThrowableHierarchyResolver(qualifiedName => ThrowableTypeCatalog.isKnownThrowableType(qualifiedName));
}
