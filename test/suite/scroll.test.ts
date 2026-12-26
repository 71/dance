import * as assert from "assert";
import * as vscode from "vscode";

suite("Half-page scrolling", function () {
  test("keeps the cursor at the same screen row in both directions", async () => {
    const document = await vscode.workspace.openTextDocument({ content: "abc\n".repeat(500) }),
          editor = await vscode.window.showTextDocument(document);

    try {
      await vscode.extensions.getExtension("gregoire.dance")!.activate();
      await vscode.commands.executeCommand("workbench.action.focusActiveEditorGroup");

      editor.selection = new vscode.Selection(102, 0, 102, 0);
      editor.revealRange(new vscode.Range(100, 0, 100, 0), vscode.TextEditorRevealType.AtTop);
      await new Promise((resolve) => setTimeout(resolve, 250));

      for (const direction of [1, -1]) {
        const range = editor.visibleRanges[0],
              distance = Math.floor((range.end.line - range.start.line) / 2) * direction,
              line = editor.selection.active.line;

        await vscode.commands.executeCommand("dance.select.vertically", {
          by: "halfPage", direction, shift: "jump", scroll: true,
        });
        await new Promise((resolve) => setTimeout(resolve, 250));

        assert.strictEqual(editor.selection.active.line, line + distance);
        assert.strictEqual(editor.visibleRanges[0].start.line, range.start.line + distance);
      }
    } finally {
      await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
    }
  });
});
