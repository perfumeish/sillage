import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Field, ErrorState, Card } from "./ui";
import { empty, validate, colors } from "../lib/model";
import { write } from "../lib/api";
export function NoteForm({ initial = empty }) {
  const { name, brand, body, family, rating } = initial;
  const [note, set] = useState({ name, brand, body, family, rating });
  const [status, change] = useState("");
  const go = useNavigate();
  const errors = status ? validate(note) : {};
  function bind(key) {
    return {
      value: note[key],
      error: errors[key],
      onChange: (e) => set({ ...note, [key]: e.target.value }),
    };
  }
  async function save(e) {
    e.preventDefault();
    if (Object.keys(validate(note)).length) return change("invalid");
    change("busy");
    try {
      const id = await write(initial.id, {
        ...note,
        name: note.name.trim(),
        brand: note.brand.trim(),
        body: note.body.trim(),
      });
      go("/items/" + id, { replace: true });
    } catch {
      change("error");
    }
  }
  return (
    <section className="split">
      <form onSubmit={save}>
        <h2>{initial.id ? "기록 수정" : "새 시향 기록"}</h2>
        <fieldset disabled={status === "busy"}>
          <Field label="향수 이름" maxLength={60} {...bind("name")} />
          <Field label="브랜드" maxLength={50} {...bind("brand")} />
          <label>
            향 계열
            <select value={note.family} onChange={bind("family").onChange}>
              {Object.keys(colors).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            평점
            <select
              value={note.rating}
              onChange={(e) => set({ ...note, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {"★".repeat(r)}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="시향 메모"
            multiline
            maxLength={1000}
            {...bind("body")}
          />
          {status === "error" && (
            <ErrorState>
              저장하지 못했습니다. 연결을 확인하고 다시 시도해 주세요.
            </ErrorState>
          )}
          <Button>{status === "busy" ? "저장 중…" : "저장"}</Button>{" "}
          <button
            type="button"
            onClick={() => go(initial.id ? "/items/" + initial.id : "/items")}
          >
            취소
          </button>
        </fieldset>
      </form>
      <div className="preview">
        <em>LIVE PREVIEW</em>
        <Card note={note} />
      </div>
    </section>
  );
}
