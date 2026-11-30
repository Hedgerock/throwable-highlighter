type LexicalState = "code" | "lineComment" | "blockComment" | "string" | "character" | "textBlock";

export class JavaCodeMask {
    public maskNonCode(source: string): string {
        const decoded = this.decodeUnicodeEscapes(source);

        if (decoded === undefined) {
            return this.maskLexicalSource(source);
        }

        const masked = this.maskLexicalSource(decoded.text);
        const result = source.split("");

        for (let index = 0; index < masked.length; index++) {
            const start = decoded.offsets[index];
            const end = decoded.offsets[index + 1];
            const character = masked[index];

            if (character === " " || (end - start > 1 && /[\n\r\t\f]/.test(character))) {
                result.fill(" ", start, end);
            }
        }

        return result.join("");
    }

    private maskLexicalSource(source: string): string {
        const masked = source.split("");
        let state: LexicalState = "code";

        for (let index = 0; index < source.length; index++) {
            const current = source[index];
            const next = source[index + 1];
            const third = source[index + 2];

            if (state === "code") {
                if (current === "/" && next === "/") {
                    this.maskCharacter(masked, index);
                    this.maskCharacter(masked, index + 1);
                    index++;
                    state = "lineComment";
                    continue;
                }

                if (current === "/" && next === "*") {
                    this.maskCharacter(masked, index);
                    this.maskCharacter(masked, index + 1);
                    index++;
                    state = "blockComment";
                    continue;
                }

                if (current === '"' && next === '"' && third === '"') {
                    this.maskCharacter(masked, index);
                    this.maskCharacter(masked, index + 1);
                    this.maskCharacter(masked, index + 2);
                    index += 2;
                    state = "textBlock";
                    continue;
                }

                if (current === '"') {
                    this.maskCharacter(masked, index);
                    state = "string";
                    continue;
                }

                if (current === "'") {
                    this.maskCharacter(masked, index);
                    state = "character";
                }

                continue;
            }

            this.maskCharacter(masked, index);

            if (current === "\n" || current === "\r") {
                if (state === "lineComment" || state === "string" || state === "character") {
                    state = "code";
                }

                continue;
            }

            if (state === "lineComment") {
                continue;
            }

            if (state === "blockComment") {
                if (current === "*" && next === "/") {
                    this.maskCharacter(masked, index + 1);
                    index++;
                    state = "code";
                }

                continue;
            }

            if (state === "textBlock" && current === '"' && next === '"' && third === '"') {
                this.maskCharacter(masked, index + 1);
                this.maskCharacter(masked, index + 2);
                index += 2;
                state = "code";
                continue;
            }

            if (
                (state === "string" || state === "character" || state === "textBlock") &&
                current === "\\" &&
                next !== undefined &&
                next !== "\n" &&
                next !== "\r"
            ) {
                this.maskCharacter(masked, index + 1);
                index++;
                continue;
            }

            if (state === "string" && current === '"') {
                state = "code";
                continue;
            }

            if (state === "character" && current === "'") {
                state = "code";
            }
        }

        return masked.join("");
    }

    private decodeUnicodeEscapes(source: string): {text: string; offsets: number[]} | undefined {
        if (!source.includes("\\u")) {
            return undefined;
        }

        const characters: string[] = [];
        const offsets: number[] = [];
        let backslashes = 0;
        let previousWasEscape = false;

        for (let offset = 0; offset < source.length;) {
            offsets.push(offset);
            let character = source[offset++];
            const canStartEscape = character === "\\" && (previousWasEscape || backslashes % 2 === 0);

            previousWasEscape = false;
            if (canStartEscape && source[offset] === "u") {
                let digitsStart = offset + 1;
                while (source[digitsStart] === "u") {
                    digitsStart++;
                }

                const digits = source.slice(digitsStart, digitsStart + 4);
                if (/^[0-9a-fA-F]{4}$/.test(digits)) {
                    character = String.fromCharCode(Number.parseInt(digits, 16));
                    offset = digitsStart + 4;
                    previousWasEscape = true;
                }
            }

            characters.push(character);
            backslashes = character === "\\" ? backslashes + 1 : 0;
        }

        offsets.push(source.length);

        return {text: characters.join(""), offsets};
    }

    private maskCharacter(characters: string[], index: number): void {
        if (characters[index] !== "\n" && characters[index] !== "\r") {
            characters[index] = " ";
        }
    }
}
