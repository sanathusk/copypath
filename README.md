# copypath

A lightweight, cross-platform command-line interface (CLI) tool built with Bun and TypeScript to resolve and copy absolute file or folder paths to your system clipboard.

## Features

- **Cross-Platform**: Automatically uses `pbcopy` on macOS, `clip` on Windows, and fallback options (`xclip`/`xsel`) on Linux.
- **Robust Path Resolution**: Resolves relative paths to absolute paths without resolving symlinks.
- **Input Validation**: Uses Zod to validate input paths (e.g., catching null bytes and preventing invalid operations).
- **Defaults to Current Directory**: Calling `copypath` without arguments automatically copies the path of the current directory (`.`).
- **Standalone Binary**: Can be compiled into a single-file executable via Bun.

## Prerequisites

- [Bun](https://bun.sh) (v1.x or later installed on your system)

## Getting Started

### Development Setup

1. Clone the repository and navigate to the directory:
   ```bash
   git clone <your-repo-url>
   cd copypath
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Run in development:
   ```bash
   bun run start [path]
   ```

## Usage

Once compiled or installed, use the command as follows:

```bash
# Copy current directory path
copypath

# Copy path of a specific file or folder
copypath src/index.ts

# Show version
copypath --version

# Show help menu
copypath --help
```

## Available Scripts

- `bun run start` - Run the CLI tool in-place.
- `bun run test` - Run unit and integration tests using Bun's test runner.
- `bun run build` - Compile the script into a standalone binary at `dist/copypath`.
- `bun run apply` - Compile the tool and copy it to `~/.local/bin/` for system-wide CLI usage.
- `bun run check` - Verify formatting and linting rules using Biome.
- `bun run check:fix` - Apply Biome's formatting and lint fixes automatically.
- `bun run clean` - Remove build output directories.

## License

This project is licensed under the [Apache License 2.0](LICENSE).
