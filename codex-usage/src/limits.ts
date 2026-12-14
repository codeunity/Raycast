import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname } from "node:path";
import { createInterface } from "node:readline";

export type WindowUsage = {
  usedPercent: number;
  windowDurationMins: number | null;
  resetsAt: number | null;
};
export type Limits = {
  primary?: WindowUsage | null;
  secondary?: WindowUsage | null;
  planType?: string;
  limitName?: string;
};
export type Snapshot = {
  rateLimits: Limits;
  rateLimitsByLimitId?: Record<string, Limits>;
  at: number;
};
export function windows(l: Limits) {
  return [l.primary, l.secondary].filter(
    (w): w is WindowUsage => !!w && Number.isFinite(w.usedPercent),
  );
}
export function readLimits(path?: string): Promise<Snapshot> {
  const bin =
    path?.trim() ||
    [
      homedir() + "/.local/bin/codex",
      "/opt/homebrew/bin/codex",
      "/usr/local/bin/codex",
      "/Applications/Codex.app/Contents/Resources/codex",
    ].find((p) => existsSync(p));
  if (!bin)
    return Promise.reject(
      new Error("Codex CLI not found. Set its path in Settings."),
    );
  return new Promise((resolve, reject) => {
    const child = spawn(bin, ["app-server"], {
      cwd: homedir(),
      stdio: ["pipe", "pipe", "ignore"],
      env: {
        ...process.env,
        PATH: [
          dirname(bin),
          "/opt/homebrew/bin",
          "/usr/local/bin",
          process.env.PATH,
        ].join(":"),
      },
    });
    const lines = createInterface({ input: child.stdout });
    const timer = setTimeout(() => finish("Codex request timed out"), 15000);
    let done = false;
    function finish(reason: string, result?: Snapshot) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      lines.close();
      child.stdin.end();
      child.kill();
      if (result) resolve(result);
      else reject(new Error(reason));
    }
    child.on("error", () => finish("Could not start Codex CLI"));
    child.stdin.on("error", () => finish("Could not connect to Codex"));
    child.on("exit", () => finish("Codex exited unexpectedly"));
    function send(method: string, params: object, id?: number) {
      child.stdin.write(JSON.stringify({ id, method, params }) + "\n");
    }
    lines.on("line", (line) => {
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        return;
      }
      if (done || !msg || !("id" in Object(msg)) || msg.method) return;
      if (msg.error)
        return finish("Could not fetch usage. Check your Codex sign-in.");
      if (msg.id === 1) {
        send("initialized", {});
        send("account/rateLimits/read", {}, 2);
      }
      if (msg.id === 2) {
        const data = msg.result;
        if (!data?.rateLimits || !windows(data.rateLimits).length)
          return finish("No Codex limits available");
        finish("", {
          rateLimits: data.rateLimits,
          rateLimitsByLimitId: data.rateLimitsByLimitId,
          at: Date.now(),
        });
      }
    });
    send(
      "initialize",
      { clientInfo: { name: "raycast_usage", version: "1.0" } },
      1,
    );
  });
}
