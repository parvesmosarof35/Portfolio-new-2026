import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const args = process.argv.slice(2);
const command = args[0] || "start";
const restArgs = args.slice(1);

const finalArgs = [command, ...restArgs];

if (command === "start") {
  const hasPortFlag = restArgs.some(
    (arg) => arg === "-p" || arg === "--port" || arg.startsWith("--port=")
  );
  if (!hasPortFlag) {
    const port = process.env.PORT || "5011";
    finalArgs.push("-p", String(port));
  }

  const hasHostFlag = restArgs.some(
    (arg) => arg === "-H" || arg === "--hostname" || arg.startsWith("--hostname=")
  );
  if (!hasHostFlag && process.env.HOSTNAME) {
    finalArgs.push("-H", process.env.HOSTNAME);
  }
}

const env = {
  ...process.env,
};

if (command === "build" || command === "start") {
  env.NODE_ENV = "production";
}

const child = spawn(process.execPath, [nextBin, ...finalArgs], {
  stdio: "inherit",
  env,
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
