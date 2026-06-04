import path from "node:path";
import { Command } from "commander";
import { z } from "zod";
import packageJson from "../../package.json";
import { clipcopy } from "../utils/clipboard";

const PathSchema = z
	.string()
	.refine(
		(val) => {
			return !val.includes("\0");
		},
		{
			message: "Path contains invalid characters (null bytes)",
		},
	)
	.transform((val) => (val === "" ? "." : val));

export async function copypath(inputPath: string) {
	// Zod input validation
	const parseResult = PathSchema.safeParse(inputPath);
	if (!parseResult.success) {
		console.error(`Validation Error: ${parseResult.error.issues[0]?.message}`);
		process.exit(1);
	}

	const file = parseResult.data;

	// Resolve absolute path without resolving symlinks
	const absolutePath = path.resolve(file);

	// Copy the absolute path without resolving symlinks
	try {
		await clipcopy(absolutePath);
	} catch (error) {
		console.error(
			"Failed to copy to clipboard:",
			error instanceof Error ? error.message : error,
		);
		process.exit(1);
	}

	// Output success message with bold path
	console.log(`\x1b[1m${absolutePath}\x1b[22m copied to clipboard.`);
}

export const copypathCommand = new Command()
	.name("copypath")
	.version(packageJson.version, "-v, --version", "output the current version")
	.description(
		"Copies the path of a given directory or file to the system clipboard.",
	)
	.argument("[path]", "path to copy", ".")
	.action(async (pathArg: string) => {
		await copypath(pathArg);
	});
