import { $ } from "bun";

export async function clipcopy(text: string): Promise<void> {
	const blob = new Blob([text]);
	if (process.platform === "darwin") {
		await $`pbcopy < ${blob}`;
	} else if (process.platform === "win32") {
		await $`clip < ${blob}`;
	} else {
		try {
			await $`xclip -selection clipboard < ${blob}`;
		} catch {
			await $`xsel --clipboard --input < ${blob}`;
		}
	}
}
