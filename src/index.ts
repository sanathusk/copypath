import { copypathCommand } from "./commands/copypath-command";

function main() {
  copypathCommand.parse(process.argv);
}

main();
