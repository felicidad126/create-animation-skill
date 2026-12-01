import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setEntryPoint('src/index.ts');
// A browser already on the machine (e.g. a Playwright Chromium), instead of Remotion downloading its own:
//   export REMOTION_BROWSER_EXECUTABLE=/path/to/chrome
if (process.env.REMOTION_BROWSER_EXECUTABLE) Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
