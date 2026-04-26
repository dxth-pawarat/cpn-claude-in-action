"use client";

import { Loader2 } from "lucide-react";

interface ToolCall {
  toolName: string;
  args: Record<string, unknown>;
  state: string;
}

export function getToolLabel(
  toolName: string,
  args: Record<string, unknown>
): string {
  const path = args.path as string | undefined;
  const command = args.command as string | undefined;

  if (toolName === "str_replace_editor" && path) {
    switch (command) {
      case "create":
        return `Creating ${path}`;
      case "str_replace":
      case "insert":
        return `Editing ${path}`;
      case "view":
        return `Reading ${path}`;
      case "undo_edit":
        return `Undoing edit in ${path}`;
      default:
        return `Editing ${path}`;
    }
  }

  if (toolName === "file_manager" && path) {
    switch (command) {
      case "rename":
        return `Renaming ${path}`;
      case "delete":
        return `Deleting ${path}`;
      default:
        return path;
    }
  }

  return toolName;
}

interface ToolInvocationBadgeProps {
  tool: ToolCall;
}

export function ToolInvocationBadge({ tool }: ToolInvocationBadgeProps) {
  const isDone = tool.state === "result";
  const label = getToolLabel(tool.toolName, tool.args);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div data-testid="status-done" className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 data-testid="status-loading" className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
