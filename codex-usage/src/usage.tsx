import { alignRows } from "./alignment";
import {
  Cache,
  Color,
  getPreferenceValues,
  Icon,
  MenuBarExtra,
  open,
  openCommandPreferences,
} from "@raycast/api";
import { useEffect, useState } from "react";
import { readLimits, windows, type Snapshot, type WindowUsage } from "./limits";
const cache = new Cache();
const prefs = getPreferenceValues<Preferences.Usage>();
function cached(): Snapshot | undefined {
  try {
    return JSON.parse(cache.get("limits") || "");
  } catch {
    return undefined;
  }
}
function percent(w: WindowUsage) {
  return (
    (prefs.mode === "left" ? Math.max(0, 100 - w.usedPercent) : w.usedPercent) +
    "%"
  );
}
function duration(w: WindowUsage) {
  if (!w.resetsAt) return "";
  const m = Math.max(0, Math.ceil((w.resetsAt * 1000 - Date.now()) / 60000));
  return m >= 1440
    ? Math.floor(m / 1440) + "d " + Math.floor((m % 1440) / 60) + "h"
    : m >= 60
      ? Math.floor(m / 60) + "h " + (m % 60) + "m"
      : m + "m";
}
function icon(w?: WindowUsage) {
  if (prefs.style === "color") return "mark.svg";
  if (prefs.style !== "pie" || !w)
    return { source: "mark.svg", tintColor: Color.PrimaryText };
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="64" height="64"><circle cx="16" cy="16" r="15" stroke="#408AFF" stroke-width="2" fill="none"/><circle cx="16" cy="16" r="7" stroke="#408AFF" stroke-width="14" fill="none" transform="rotate(-90 16 16)" stroke-dasharray="' +
    Math.min(100, w.usedPercent) * Math.PI * 0.14 +
    ' 44"/></svg>';
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}
function limitRows(items: WindowUsage[], refresh: () => Promise<void>) {
  const rows = items.map((w, i) => {
    const label =
      w.windowDurationMins === 300
        ? "5-Hour"
        : w.windowDurationMins === 10080
          ? "7-Day"
          : w.windowDurationMins
            ? w.windowDurationMins + " min"
            : "Limit " + (i + 1);
    const value = prefs.mode === "left" ? 100 - w.usedPercent : w.usedPercent;
    const filled = Math.max(0, Math.min(22, Math.round((value * 22) / 100)));
    // The figure dash (U+2012) matches the width of # in the macOS menu font.
    const bar = "#".repeat(filled) + "\u2012".repeat(22 - filled);
    return {
      label,
      bar,
      usage: percent(w),
      time: w.resetsAt ? duration(w) : "N/A",
    };
  });
  return alignRows(rows).map((row, i) => (
    <MenuBarExtra.Item key={i} icon={Icon.Gauge} {...row} onAction={refresh} />
  ));
}
export default function Command() {
  const [data, setData] = useState(cached);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function refresh() {
    setLoading(true);
    try {
      const result = await readLimits(prefs.binary);
      setData(result);
      cache.set("limits", JSON.stringify(result));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not fetch usage");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const all = data ? windows(data.rateLimits) : [];
  const current =
    (prefs.display === "week"
      ? all.find((w) => w.windowDurationMins === 10080)
      : all.find((w) => w.windowDurationMins === 300)) || all[0];
  const title =
    prefs.display === "none"
      ? ""
      : current
        ? (prefs.display === "both"
            ? all.map(percent).join(" · ")
            : percent(current)) +
          (prefs.timer && current.resetsAt ? " " + duration(current) : "")
        : "";
  const mode = prefs.mode === "left" ? "remaining" : "used";
  return (
    <MenuBarExtra
      icon={icon(current)}
      title={title + (error ? " ⚠" : "")}
      isLoading={loading}
      tooltip={"Codex · " + mode + (error ? " · " + error : "")}
    >
      {error && <MenuBarExtra.Item title={error} icon={Icon.ExclamationMark} />}
      {data && (
        <MenuBarExtra.Section
          title={
            prefs.mode === "left"
              ? "Rate Limits · Remaining"
              : "Rate Limits · Consumed"
          }
        >
          {limitRows(all, refresh)}
        </MenuBarExtra.Section>
      )}
      {prefs.extras &&
        Object.entries(data?.rateLimitsByLimitId || {})
          .filter(([id, l]) => id !== "codex" && windows(l).length)
          .map(([id, l]) => (
            <MenuBarExtra.Section key={id} title={l.limitName || id}>
              {limitRows(windows(l), refresh)}
            </MenuBarExtra.Section>
          ))}
      <MenuBarExtra.Section
        title={
          data
            ? "Last updated " +
              new Date(data.at).toLocaleString("en-GB", {
                dateStyle: "short",
                timeStyle: "short",
              })
            : "Codex"
        }
      >
        <MenuBarExtra.Item
          title="Refresh Now"
          icon={Icon.ArrowClockwise}
          onAction={refresh}
        />
        <MenuBarExtra.Item
          title="Open Codex Usage"
          icon={Icon.Globe}
          onAction={() => open("https://chatgpt.com/codex/settings/usage")}
        />
        <MenuBarExtra.Item
          title="Settings…"
          icon={Icon.Gear}
          onAction={openCommandPreferences}
        />
      </MenuBarExtra.Section>
    </MenuBarExtra>
  );
}
