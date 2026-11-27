"use client";

import { Monitor, Moon, Sun, SunMoon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function subscribe() {
  return () => undefined;
}

function getMountedSnapshot() {
  return true;
}

function getServerMountedSnapshot() {
  return false;
}

const THEME_LABELS: Record<string, string> = {
  light: "浅色 · 白天",
  dark: "深色 · 黑夜",
  system: "跟随系统",
};

export function ThemeControl() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, getMountedSnapshot, getServerMountedSnapshot);
  const selectedTheme = mounted ? theme ?? "system" : "system";

  return (
    <Select value={selectedTheme} onValueChange={(value) => value && setTheme(value)}>
      <SelectTrigger className="theme-select" aria-label="主题模式">
        <SunMoon size={15} />
        <SelectValue>{THEME_LABELS[selectedTheme] ?? "跟随系统"}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end">
        <SelectItem value="light"><Sun size={14} />浅色 · 白天</SelectItem>
        <SelectItem value="dark"><Moon size={14} />深色 · 黑夜</SelectItem>
        <SelectItem value="system"><Monitor size={14} />跟随系统</SelectItem>
      </SelectContent>
    </Select>
  );
}
