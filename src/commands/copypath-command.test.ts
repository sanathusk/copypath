import {
	afterEach,
	beforeEach,
	describe,
	expect,
	mock,
	spyOn,
	test,
} from "bun:test";
import path from "node:path";

// Mock the clipboard module before importing copypath
const mockClipcopy = mock(async (text: string) => {
	if (text.includes("trigger-failure")) {
		throw new Error("Mocked clipboard failure");
	}
});

mock.module("../utils/clipboard", () => ({
	clipcopy: mockClipcopy,
}));

import { copypath, copypathCommand } from "./copypath-command";

describe("copypathCommand CLI", () => {
	// biome-ignore lint/suspicious/noExplicitAny: spies require generic mocks
	let logSpy: any;
	// biome-ignore lint/suspicious/noExplicitAny: spies require generic mocks
	let errorSpy: any;
	// biome-ignore lint/suspicious/noExplicitAny: spies require generic mocks
	let exitSpy: any;
	// biome-ignore lint/suspicious/noExplicitAny: spies require generic mocks
	let stdoutSpy: any;
	// biome-ignore lint/suspicious/noExplicitAny: spies require generic mocks
	let stderrSpy: any;

	beforeEach(() => {
		logSpy = spyOn(console, "log").mockImplementation(() => {});
		errorSpy = spyOn(console, "error").mockImplementation(() => {});
		stdoutSpy = spyOn(process.stdout, "write").mockImplementation(() => true);
		stderrSpy = spyOn(process.stderr, "write").mockImplementation(() => true);
		exitSpy = spyOn(process, "exit").mockImplementation((code?: number) => {
			throw new Error(`process.exit: ${code}`);
		});
		mockClipcopy.mockClear();
	});

	afterEach(() => {
		logSpy.mockRestore();
		errorSpy.mockRestore();
		stdoutSpy.mockRestore();
		stderrSpy.mockRestore();
		exitSpy.mockRestore();
	});

	describe("copypath function", () => {
		test("should successfully copy path and output message", async () => {
			const targetPath = "src/index.ts";
			const absolutePath = path.resolve(targetPath);

			await copypath(targetPath);

			expect(mockClipcopy).toHaveBeenCalledWith(absolutePath);
			expect(logSpy).toHaveBeenCalledWith(
				expect.stringContaining(absolutePath),
			);
			expect(exitSpy).not.toHaveBeenCalled();
		});

		test("should default empty path to .", async () => {
			const absolutePath = path.resolve(".");

			await copypath("");

			expect(mockClipcopy).toHaveBeenCalledWith(absolutePath);
			expect(logSpy).toHaveBeenCalledWith(
				expect.stringContaining(absolutePath),
			);
			expect(exitSpy).not.toHaveBeenCalled();
		});

		test("should fail on invalid path containing null bytes", async () => {
			const invalidPath = "src/index.ts\0";

			expect(copypath(invalidPath)).rejects.toThrow("process.exit: 1");

			try {
				await copypath(invalidPath);
			} catch (_e) {
				// expected exit exception
			}

			expect(errorSpy).toHaveBeenCalledWith(
				expect.stringContaining(
					"Validation Error: Path contains invalid characters",
				),
			);
			expect(exitSpy).toHaveBeenCalledWith(1);
		});

		test("should fail if clipboard copy fails", async () => {
			const targetPath = "trigger-failure";

			try {
				await copypath(targetPath);
			} catch (_e) {
				// expected exit exception
			}

			expect(errorSpy).toHaveBeenCalledWith(
				expect.stringContaining("Failed to copy to clipboard:"),
				"Mocked clipboard failure",
			);
			expect(exitSpy).toHaveBeenCalledWith(1);
		});
	});

	describe("Commander command parsing", () => {
		test("should execute copypath action with path argument", async () => {
			const targetPath = "package.json";
			const absolutePath = path.resolve(targetPath);

			await copypathCommand.parseAsync(["node", "copypath", targetPath]);

			expect(mockClipcopy).toHaveBeenCalledWith(absolutePath);
			expect(logSpy).toHaveBeenCalledWith(
				expect.stringContaining(absolutePath),
			);
		});

		test("should default to . when no path argument is provided", async () => {
			const absolutePath = path.resolve(".");

			await copypathCommand.parseAsync(["node", "copypath"]);

			expect(mockClipcopy).toHaveBeenCalledWith(absolutePath);
			expect(logSpy).toHaveBeenCalledWith(
				expect.stringContaining(absolutePath),
			);
		});

		test("should output help with --help flag", async () => {
			try {
				await copypathCommand.parseAsync(["node", "copypath", "--help"]);
			} catch (_e) {
				// expected exit exception
			}

			expect(exitSpy).toHaveBeenCalledWith(0);
			let helpOutput = "";
			for (const call of stdoutSpy.mock.calls) {
				helpOutput += call[0];
			}
			expect(helpOutput).toContain("Usage:");
			expect(helpOutput).toContain(
				"Copies the path of a given directory or file",
			);
		});

		test("should output version with --version flag", async () => {
			try {
				await copypathCommand.parseAsync(["node", "copypath", "--version"]);
			} catch (_e) {
				// expected exit exception
			}

			expect(exitSpy).toHaveBeenCalledWith(0);
			let versionOutput = "";
			for (const call of stdoutSpy.mock.calls) {
				versionOutput += call[0];
			}
			expect(versionOutput.trim()).toBe("1.0.0");
		});
	});
});
