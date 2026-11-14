import { saveStatus, canSave, ERROR_STATES } from "./QraivySave";

const t = (k) => k;
const st = (state, dirty, savedV2 = true) => saveStatus({ save: { state }, dirty, savedV2, t }).key;

test("status order: saving > unsaved > saved > clean", () => {
  expect(st("saving", true)).toBe("saving");
  expect(st("idle", true)).toBe("unsaved");
  expect(st("saved", true)).toBe("unsaved"); // a change after saving is unsaved again
  expect(st("conflict", true)).toBe("unsaved"); // a failed save keeps the edits unsaved
  expect(st("saved", false)).toBe("saved");
  expect(st("idle", false)).toBe("clean");
  expect(saveStatus({ save: { state: "idle" }, dirty: false, savedV2: false, t }).text).toBe("qraivy.save.notInNewFormat");
});

test("Save is offered only when it changes something; never twice at once", () => {
  expect(canSave({ save: { state: "idle" }, dirty: true, savedV2: true })).toBe(true);
  expect(canSave({ save: { state: "idle" }, dirty: false, savedV2: true })).toBe(false); // nothing changed
  expect(canSave({ save: { state: "saved" }, dirty: false, savedV2: true })).toBe(false);
  expect(canSave({ save: { state: "idle" }, dirty: false, savedV2: false })).toBe(true); // first save in the new format
  expect(canSave({ save: { state: "saving" }, dirty: true, savedV2: true })).toBe(false);
  expect(canSave({ save: { state: "confirm" }, dirty: true, savedV2: false })).toBe(false);
  for (const s of ERROR_STATES) expect(canSave({ save: { state: s }, dirty: true, savedV2: true })).toBe(true); // retry after a failure
});
