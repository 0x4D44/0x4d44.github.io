import assert from "node:assert/strict";
import test from "node:test";
import { spawn } from "node:child_process";
import { chmod, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BROWSER_TEST = join(ROOT, "mdbench/tests/browser.test.mjs");
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

function isAlive(pid) {
  try { process.kill(pid, 0); return true; } catch { return false; }
}

async function waitForFile(path, ms = 5000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    try {
      const txt = (await readFile(path, "utf8")).trim();
      if (txt) return txt;
    } catch { /* retry */ }
    await delay(30);
  }
  throw new Error(`Timed out waiting for ${path}`);
}

async function waitGone(pid, ms = 2000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (!isAlive(pid)) return true;
    await delay(25);
  }
  return !isAlive(pid);
}

test("mdbench browser test cleans up detached Chrome process group and temp profile on SIGTERM and on post-start failure (ALM-BUG-FLU-00025)", async () => {
  const box = await mkdtemp(join(tmpdir(), "mdbench-leak-test-"));
  const fakeChrome = join(box, "fake-chrome.mjs");
  const pidsToReap = [];
  try {
    // Fake Chrome binary: records its PID + a child helper PID, and in "fail-ws" mode serves a dead WebSocket URL on /json/version.
    await writeFile(fakeChrome, `#!/usr/bin/env node
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
const portArg = process.argv.find((a) => a.startsWith("--remote-debugging-port="));
const port = Number(portArg.split("=")[1]);
const helper = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore" });
const mode = process.env.FAKE_CHROME_MODE || "hang";
if (mode === "fail-ws") {
  const srv = createServer((req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ webSocketDebuggerUrl: "ws://127.0.0.1:1/dead" }));
  });
  srv.listen(port, "127.0.0.1", () => {
    writeFileSync(process.env.FAKE_CHROME_PIDS, JSON.stringify({ leader: process.pid, helper: helper.pid }));
  });
} else {
  writeFileSync(process.env.FAKE_CHROME_PIDS, JSON.stringify({ leader: process.pid, helper: helper.pid }));
}
setInterval(() => {}, 1000);
`);
    await chmod(fakeChrome, 0o755);

    // Case 1: SIGTERM while browser.test.mjs is running
    {
      const isoTmp = join(box, "tmp-sigterm");
      const pidFile = join(box, "pids-sigterm.json");
      await writeFile(pidFile, "");
      await rm(pidFile);
      const { mkdir } = await import("node:fs/promises");
      await mkdir(isoTmp, { recursive: true });
      const child = spawn(process.execPath, [BROWSER_TEST], {
        env: { ...process.env, CHROME_PATH: fakeChrome, TMPDIR: isoTmp, FAKE_CHROME_PIDS: pidFile, FAKE_CHROME_MODE: "hang" },
        stdio: "ignore",
      });
      const { leader, helper } = JSON.parse(await waitForFile(pidFile));
      pidsToReap.push(leader, helper);
      child.kill("SIGTERM");
      await new Promise((r) => child.once("exit", r));
      const leaderGone = await waitGone(leader);
      const helperGone = await waitGone(helper);
      const leftover = (await readdir(isoTmp)).filter((n) => n.startsWith("mdbench-"));
      assert.equal(leaderGone, true, `SIGTERM leaked Chrome launcher pid ${leader}`);
      assert.equal(helperGone, true, `SIGTERM leaked Chrome helper pid ${helper}`);
      assert.deepEqual(leftover, [], `SIGTERM leaked temp profile(s): ${leftover.join(", ")}`);
    }

    // Case 2: Exception after Chrome starts (WebSocket error after /json/version)
    {
      const isoTmp = join(box, "tmp-throw");
      const pidFile = join(box, "pids-throw.json");
      const { mkdir } = await import("node:fs/promises");
      await mkdir(isoTmp, { recursive: true });
      const child = spawn(process.execPath, [BROWSER_TEST], {
        env: { ...process.env, CHROME_PATH: fakeChrome, TMPDIR: isoTmp, FAKE_CHROME_PIDS: pidFile, FAKE_CHROME_MODE: "fail-ws" },
        stdio: "ignore",
      });
      const { leader, helper } = JSON.parse(await waitForFile(pidFile));
      pidsToReap.push(leader, helper);
      const code = await new Promise((r) => child.once("exit", r));
      assert.notEqual(code, 0, "browser.test.mjs must exit non-zero on WebSocket failure");
      const leaderGone = await waitGone(leader);
      const helperGone = await waitGone(helper);
      const leftover = (await readdir(isoTmp)).filter((n) => n.startsWith("mdbench-"));
      assert.equal(leaderGone, true, `post-start exception leaked Chrome launcher pid ${leader}`);
      assert.equal(helperGone, true, `post-start exception leaked Chrome helper pid ${helper}`);
      assert.deepEqual(leftover, [], `post-start exception leaked temp profile(s): ${leftover.join(", ")}`);
    }
  } finally {
    for (const pid of pidsToReap) {
      try { process.kill(-pid, "SIGKILL"); } catch { /* gone */ }
      try { process.kill(pid, "SIGKILL"); } catch { /* gone */ }
    }
    await rm(box, { recursive: true, force: true }).catch(() => {});
  }
});
