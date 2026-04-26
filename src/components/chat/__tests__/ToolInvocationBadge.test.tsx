import { describe, it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { getToolLabel, ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

describe("getToolLabel", () => {
  it("returns 'Creating' for str_replace_editor create", () => {
    expect(getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating /App.jsx");
  });

  it("returns 'Editing' for str_replace_editor str_replace", () => {
    expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Card.jsx" })).toBe("Editing /components/Card.jsx");
  });

  it("returns 'Editing' for str_replace_editor insert", () => {
    expect(getToolLabel("str_replace_editor", { command: "insert", path: "/App.jsx" })).toBe("Editing /App.jsx");
  });

  it("returns 'Reading' for str_replace_editor view", () => {
    expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Reading /App.jsx");
  });

  it("returns 'Undoing edit' for str_replace_editor undo_edit", () => {
    expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit in /App.jsx");
  });

  it("returns 'Renaming' for file_manager rename", () => {
    expect(getToolLabel("file_manager", { command: "rename", path: "/old.jsx" })).toBe("Renaming /old.jsx");
  });

  it("returns 'Deleting' for file_manager delete", () => {
    expect(getToolLabel("file_manager", { command: "delete", path: "/App.jsx" })).toBe("Deleting /App.jsx");
  });

  it("falls back to tool name for unknown tools", () => {
    expect(getToolLabel("some_other_tool", {})).toBe("some_other_tool");
  });
});

describe("ToolInvocationBadge", () => {
  it("shows the correct label", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "call" }}
      />
    );
    expect(screen.getByText("Creating /App.jsx")).toBeDefined();
  });

  it("shows spinner when in progress", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "call" }}
      />
    );
    expect(screen.getByTestId("status-loading")).toBeDefined();
    expect(screen.queryByTestId("status-done")).toBeNull();
  });

  it("shows green dot when done", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", args: { command: "create", path: "/App.jsx" }, state: "result" }}
      />
    );
    expect(screen.getByTestId("status-done")).toBeDefined();
    expect(screen.queryByTestId("status-loading")).toBeNull();
  });

  it("shows partial-call state as in progress", () => {
    render(
      <ToolInvocationBadge
        tool={{ toolName: "str_replace_editor", args: { command: "str_replace", path: "/App.jsx" }, state: "partial-call" }}
      />
    );
    expect(screen.getByTestId("status-loading")).toBeDefined();
  });
});
