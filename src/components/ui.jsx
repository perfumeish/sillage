import React from "react";
import { Link } from "react-router-dom";
import { colors } from "../lib/model";
export function Button({ children, to, ...props }) {
  return to ? (
    <Link className="btn" to={to} {...props}>
      {children}
    </Link>
  ) : (
    <button className="btn" {...props}>
      {children}
    </button>
  );
}
export function Field({ label, error, multiline, ...props }) {
  const Control = multiline ? "textarea" : "input";
  return (
    <label>
      {label}
      <Control aria-invalid={!!error} {...props} />
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
export function Empty({ title, children }) {
  return (
    <section className="center">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function ErrorState({ retry, children }) {
  return (
    <div role="alert">
      {children}
      {retry && <button onClick={retry}>다시 시도</button>}
    </div>
  );
}
export function Loading({ label }) {
  return (
    <p className="center" role="status">
      {label} 불러오는 중…
    </p>
  );
}
export function Result({ query, children }) {
  if (query.loading) return <Loading label="기록" />;
  if (query.error)
    return (
      <ErrorState retry={query.retry}>
        기록을 불러오지 못했습니다. 연결과 권한을 확인해 주세요.
      </ErrorState>
    );
  if (!query.data)
    return (
      <Empty title="기록을 찾을 수 없어요">
        <Button to="/items">목록으로</Button>
      </Empty>
    );
  return children(query.data);
}
export function Bottle({ family }) {
  return (
    <div
      className="art"
      style={{ "--tone": colors[family] }}
      aria-hidden="true"
    >
      <div className="glass">
        <span>
          Sillage<i>{family}</i>
        </span>
      </div>
    </div>
  );
}
export function Card({ note: n }) {
  const Wrap = n.id || n.sample ? Link : "div";
  return (
    <Wrap className="card" to={n.id ? "/items/" + n.id : "/guide/" + n.family}>
      <Bottle family={n.family} />
      <div className="row">
        <em>{n.brand}</em>
        <b>★ {n.rating}</b>
      </div>
      <h2>{n.name || "향수 이름"}</h2>
      <p>{n.body}</p>
    </Wrap>
  );
}
export function Grid({ notes }) {
  return (
    <div className="grid">
      {notes.map((n) => (
        <Card key={n.id || n.family} note={n} />
      ))}
    </div>
  );
}
