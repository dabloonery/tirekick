// Copies the extension's plain rule files into the phone workbench (site/app/lib/), so the phone and the extension
// run the same rules. The site is published as plain files with no build step, so the copies are checked in;
// tests/unit/phone.test.mjs fails when one differs from its source. Run after changing any of them:
//   deno task phone:sync
const ROOT = new URL("..", import.meta.url);
export const PHONE_LIBS = [["lib/sites.js", "sites.js"], ["content/rules.js", "rules.js"], ["content/adapters.js", "adapters.js"], ["lib/shared.js", "shared.js"], ["lib/theme.js", "theme.js"]];
if (import.meta.main) {
  for (const [from, to] of PHONE_LIBS) {
    await Deno.copyFile(new URL(from, ROOT), new URL(`site/app/lib/${to}`, ROOT));
    console.log(`site/app/lib/${to} <- ${from}`);
  }
}
