# Profile artwork

The [daily profile workflow](../../.github/workflows/rotate-profile.yml) picks one of the designs in [catalog.json](catalog.json) at 00:17 India time. A second check at 05:17 covers a missed run. The first successful run of each local day uses one remaining design. The next cycle starts with a different design from the one that finished the previous cycle.

The original Bengaluru artwork stays in the parent directory. Each alternate directory has a matching set of 30 SVGs, including the smaller screens and navigation variants. Demos, project text and links stay in the main README. Edit that file normally. The workflow only changes the themed image paths, the description of the banner and its separate state file.

## Operation

- To retry, use **Actions → Daily profile theme → Run workflow** on main. Repeating a successful day has no effect.
- To pause, disable **Daily profile theme** in Actions. Re-enable the workflow to resume the unfinished cycle.
- To preview the tests from the repository root, run `node --test scripts/rotate-profile.test.mjs`. Running `node scripts/rotate-profile.mjs` writes the current day's selection locally.
- To add a design, mirror the files in an existing theme directory, keep each image's dimensions, and register its name and description in the catalog. It will join the next cycle.

Lettering in the alternate illustrations uses outlines from Inter Tight, Newsreader and JetBrains Mono. The deployed SVGs are self-contained.
