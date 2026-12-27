// @vitest-environment node
import ts from "typescript";
import { expect, test } from "vitest";

test("JSX knows the tags and their attributes", () => {
    const { config } = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
    const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, ".");
    const program = ts.createProgram(["test/fixtures/tags.tsx"], { ...options, noEmit: true });
    const problems = ts.getPreEmitDiagnostics(program)
        .map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, "\n"));
    expect(problems).toEqual([]);
}, 20_000);
