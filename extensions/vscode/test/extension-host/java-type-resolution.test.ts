import assert from "node:assert/strict";
import {mock} from "node:test";

import * as vscode from "vscode";

import {JavaCodeMask} from "@throwable-highlighter/java/JavaCodeMask";
import {JavaClassDeclarationReader} from "@throwable-highlighter/resolution/JavaClassDeclarationReader";
import {JavaTypeDefinitionResolver} from "@throwable-highlighter/resolution/JavaTypeDefinitionResolver";
import {ThrowableTypeCatalog} from "@throwable-highlighter/resolution/ThrowableTypeCatalog";

import {openJavaFixture, positionOf, waitForJavaSupport} from "./support/javaSupport";
import {waitForThrowableType} from "./support/throwableResolution";

const THROWABLE_SCENARIOS = [
    {
        name: "recognizes a standard Throwable type",
        path: ["exception", "BaseException.java"],
        reference: "RuntimeException"
    },
    {
        name: "recognizes a direct subclass declared in another file",
        path: ["exception", "NestedException.java"],
        reference: "BaseException"
    },
    {
        name: "recognizes a transitive subclass declared in another file",
        path: ["usage", "TransitiveContextFixture.java"],
        reference: "NestedException nestedException"
    }
] as const;

suite("Java type resolution", () => {
    suiteSetup(async () => {
        await waitForJavaSupport();
    });

    for (const scenario of THROWABLE_SCENARIOS) {
        test(scenario.name, async () => {
            const document = await openJavaFixture(...scenario.path);
            const position = positionOf(document, scenario.reference);
            const resolver = new JavaTypeDefinitionResolver(new JavaCodeMask());

            await waitForThrowableType(resolver, document, position);
        });
    }

    test("rejects a class declaration outside the Throwable hierarchy", async () => {
        const document = await openJavaFixture("usage", "TransitiveContextFixture.java");
        const position = positionOf(document, "TransitiveContextFixture");
        const resolver = new JavaTypeDefinitionResolver(new JavaCodeMask());

        assert.equal(await resolver.isThrowableType(document, position), false);
    });

    if (process.env.THROWABLE_HIGHLIGHTER_MEASURE_JAVA === "1") {
        test("measures standard Throwable catalog with real Java support", async () => {
            const document = await openJavaFixture("usage", "StandardThrowableContextFixture.java");
            const targets = [
                {type: "SQLException", position: positionOf(document, "SQLException, NoSuchFileException")},
                {type: "NoSuchFileException", position: positionOf(document, "NoSuchFileException {")}
            ];

            const baselineCatalog = new Set([
                "java.lang.Throwable",
                "java.lang.Exception",
                "java.lang.RuntimeException",
                "java.io.IOException",
                "java.lang.IllegalArgumentException",
                "java.lang.IllegalStateException"
            ]);

            const expandedMatches = ThrowableTypeCatalog.isKnownThrowableType.bind(ThrowableTypeCatalog);
            const resolver = new JavaTypeDefinitionResolver(new JavaCodeMask());
            const providerRequests = mock.method(resolver["providerRequestLimiter"], "run");
            const matchType = mock.method(ThrowableTypeCatalog, "isKnownThrowableType");

            try {
                const variants = [
                    {name: "vscode-0.2.0", matches: (name: string) => baselineCatalog.has(name)},
                    {name: "expanded", matches: expandedMatches}
                ] as const;

                const measure = async (target: (typeof targets)[number], variant: (typeof variants)[number]) => {
                    matchType.mock.mockImplementation(variant.matches);
                    resolver.clearCache();
                    providerRequests.mock.resetCalls();

                    const startedAt = performance.now();
                    const confirmed = await resolver.isThrowableType(document, target.position);
                    const elapsedMs = Number((performance.now() - startedAt).toFixed(3));

                    if (variant.name === "expanded") {
                        assert.equal(confirmed, true, target.type);
                    }

                    return {
                        type: target.type,
                        variant: variant.name,
                        confirmed,
                        providerRequests: providerRequests.mock.callCount(),
                        elapsedMs
                    };
                };

                for (const target of targets) {
                    await waitForThrowableType(resolver, document, target.position);
                }

                for (const target of targets) {
                    for (const variant of variants) {
                        await measure(target, variant);
                    }
                }

                const repetitions = 10;
                const measurements = [];

                for (let repetition = 1; repetition <= repetitions; repetition++) {
                    const order = repetition % 2 === 1 ? variants : [...variants].reverse();
                    for (const target of targets) {
                        for (const variant of order) {
                            measurements.push({
                                repetition,
                                ...(await measure(target, variant))
                            });
                        }
                    }
                }

                console.log(
                    "[java-standard-throwable-catalog-benchmark] " +
                        JSON.stringify({
                            vscodeVersion: vscode.version,
                            repetitions,
                            measurements
                        })
                );
            } finally {
                matchType.mock.restore();
                providerRequests.mock.restore();
                resolver.dispose();
            }
        });

        test("measures Type Hierarchy fallback with real Java support", async () => {
            const usage = await openJavaFixture("usage", "HierarchyResolutionUsage.java");
            const scenarios = [
                {
                    path: "definition",
                    declaration: ["exception", "BaseException.java"],
                    name: "BaseException",
                    reference: "BaseException directFailure",
                    superclassKind: "found"
                },
                {
                    path: "type-hierarchy",
                    declaration: ["hierarchy", "AnnotatedFailure.java"],
                    name: "AnnotatedFailure",
                    reference: "AnnotatedFailure annotatedFailure",
                    superclassKind: "unavailable"
                }
            ] as const;

            const codeMask = new JavaCodeMask();
            const reader = new JavaClassDeclarationReader(codeMask);
            const targets = await Promise.all(
                scenarios.map(async scenario => {
                    const document = await openJavaFixture(...scenario.declaration);
                    const reference = reader.readTypeReference(document, positionOf(document, scenario.name));
                    assert.ok(reference);
                    assert.equal(
                        reader.readClassDeclaration(reference)?.directSuperclass.kind,
                        scenario.superclassKind
                    );
                    return {path: scenario.path, position: positionOf(usage, scenario.reference)};
                })
            );

            const resolver = new JavaTypeDefinitionResolver(codeMask);
            const measure = async (position: vscode.Position): Promise<number> => {
                const startedAt = performance.now();
                const confirmed = await resolver.isThrowableType(usage, position);
                const elapsedMs = performance.now() - startedAt;
                assert.equal(confirmed, true);
                return Number(elapsedMs.toFixed(3));
            };

            const repetitions = 10;
            const measurements = [];

            try {
                for (const {position} of targets) {
                    await waitForThrowableType(resolver, usage, position);
                }

                for (let repetition = 1; repetition <= repetitions; repetition++) {
                    const order = repetition % 2 === 1 ? targets : [...targets].reverse();
                    for (const {path, position} of order) {
                        resolver.clearCache();
                        const coldCacheMs = await measure(position);
                        const warmCacheMs = await measure(position);
                        measurements.push({repetition, path, coldCacheMs, warmCacheMs});
                    }
                }

                console.log(
                    "[java-type-hierarchy-benchmark] " +
                        JSON.stringify({vscodeVersion: vscode.version, repetitions, measurements})
                );
            } finally {
                resolver.dispose();
            }
        });

        test("measures transitive Throwable resolution with real Java support", async () => {
            const document = await openJavaFixture("usage", "TransitiveContextFixture.java");
            const position = positionOf(document, "NestedException nestedException");
            const resolver = new JavaTypeDefinitionResolver(new JavaCodeMask());

            await waitForThrowableType(resolver, document, position);

            const measure = async (): Promise<number> => {
                const startedAt = performance.now();
                const confirmed = await resolver.isThrowableType(document, position);
                const elapsedMs = performance.now() - startedAt;

                assert.equal(confirmed, true);

                return Number(elapsedMs.toFixed(3));
            };

            const measurements = [];

            for (let repetition = 1; repetition <= 10; repetition++) {
                resolver.clearCache();
                const coldCacheMs = await measure();
                const warmCacheMs = await measure();

                measurements.push({coldCacheMs, warmCacheMs});
            }

            console.log("[java-resolution-benchmark] " + JSON.stringify(measurements));
        });
    }
});
