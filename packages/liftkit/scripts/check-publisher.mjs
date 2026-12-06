// Runs before every publish (prepublishOnly). Stops the publish unless it was started with pnpm.
//
// package.json has two sets of exports: the ones the workspace uses (pointing at src/, which isn't shipped) and
// publishConfig.exports (pointing at dist/). pnpm swaps the second set in when it publishes; npm ignores it, so a
// package published with `npm publish` would install but be broken.

const agent = process.env.npm_config_user_agent ?? "";

if (!agent.startsWith("pnpm/")) {
  console.error(`
Publish with pnpm, not npm:

  pnpm publish --tag next

\`npm publish\` ignores publishConfig.exports, so the published package would point at src/ files that aren't included.
(Detected: ${agent || "no package manager"}.)
`);
  process.exit(1);
}
