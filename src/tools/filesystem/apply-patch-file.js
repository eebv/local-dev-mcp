import fs from "node:fs";
import { assertReadablePath, assertWritablePath } from "../../utils/paths.js";

function applySinglePatch(content, patch, index) {
  const {
    old_text,
    new_text,
    replace_all = false
  } = patch;

  if (typeof old_text !== "string" || old_text.length === 0) {
    throw new Error(`Patch #${index + 1} old_text must be a non-empty string`);
  }
  if (typeof new_text !== "string") {
    throw new Error(`Patch #${index + 1} new_text must be a string`);
  }

  if (!content.includes(old_text)) {
    throw new Error(`Patch #${index + 1} old_text not found in file`);
  }

  let replacementCount = 0;
  let nextContent = content;

  if (replace_all) {
    const parts = nextContent.split(old_text);
    replacementCount = parts.length - 1;
    nextContent = parts.join(new_text);
  } else {
    nextContent = nextContent.replace(old_text, () => {
      replacementCount += 1;
      return new_text;
    });
  }

  return {
    content: nextContent,
    replacement_count: replacementCount
  };
}

export function applyPatchFileTool({
  file_path,
  patches,
  dry_run = false
}) {
  const readablePath = assertReadablePath(file_path);
  const writablePath = assertWritablePath(file_path, { mustExist: true });
  const originalContent = fs.readFileSync(readablePath, "utf8");
  let nextContent = originalContent;
  let totalReplacementCount = 0;

  if (!Array.isArray(patches) || patches.length === 0) {
    throw new Error("patches must be a non-empty array");
  }

  const applied = patches.map((patch, index) => {
    const result = applySinglePatch(nextContent, patch, index);
    nextContent = result.content;
    totalReplacementCount += result.replacement_count;
    return {
      index,
      replacement_count: result.replacement_count,
      replace_all: Boolean(patch.replace_all)
    };
  });

  if (!dry_run && nextContent !== originalContent) {
    fs.writeFileSync(writablePath, nextContent, "utf8");
  }

  return {
    ok: true,
    path: writablePath,
    dry_run,
    changed: nextContent !== originalContent,
    patch_count: patches.length,
    total_replacement_count: totalReplacementCount,
    applied
  };
}
