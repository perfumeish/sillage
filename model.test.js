import { test } from "node:test";
import assert from "node:assert/strict";
import { selectNotes, validate, empty } from "./src/lib/model.js";
const note = { ...empty, name: "Tam Dao", brand: "Diptyque", body: "우디" };
test("필수값 공백 차단", () =>
  assert.deepEqual(Object.keys(validate({ ...empty, body: "  " })), [
    "name",
    "brand",
    "body",
  ]));
test("완성된 입력", () => assert.deepEqual(validate(note), {}));
test("브랜드 대소문자와 향 계열을 함께 검색", () =>
  assert.deepEqual(
    selectNotes([note, { ...note, family: "Floral" }], "Woody", " DIP "),
    [note],
  ));
test("결과 없음", () => assert.deepEqual(selectNotes([note], "", "rose"), []));
