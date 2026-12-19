import React, { useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Plus, ArrowUpRight } from "lucide-react";
import { useNotes } from "../hooks/session";
import { colors, selectNotes } from "../lib/model";
import { write } from "../lib/api";
import {
  Button,
  Grid,
  Empty,
  Result,
  Bottle,
  ErrorState,
} from "../components/ui";
const examples = [
  {
    sample: true,
    brand: "Diptyque",
    name: "Tam Dao",
    family: "Woody",
    rating: 5,
    body: "비가 그친 뒤의 숲. 서늘한 나무 향이 천천히 부드러운 샌들우드로 변한다.",
  },
  {
    sample: true,
    brand: "Byredo",
    name: "Blanche",
    family: "Musk",
    rating: 4,
    body: "볕에 잘 마른 흰 셔츠처럼 말끔하다. 시간이 지나면 포근한 살냄새가 남는다.",
  },
  {
    sample: true,
    brand: "Jo Malone London",
    name: "Peony & Blush Suede",
    family: "Floral",
    rating: 4,
    body: "아삭한 사과 향 사이로 작약이 피어난다. 끝에는 스웨이드의 부드러운 결이 느껴진다.",
  },
];
export function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <em>OLFACTORY JOURNAL　 /　 01</em>
          <h1>
            향을 기억하는
            <br />
            나만의 노트
          </h1>
          <Button to="/items/new">
            첫 시향 기록하기 <ArrowUpRight size={18} />
          </Button>
        </div>
        <Bottle family="Amber" />
      </section>
      <div className="row">
        <h2>시향 노트 예시</h2>
        <Link to="/items">내 기록 보기 ↗</Link>
      </div>
      <Grid notes={examples} />
    </>
  );
}
export function Library() {
  const query = useNotes();
  const [q, set] = useState(""),
    [family, filter] = useState("");
  const notes = useMemo(
    () => selectNotes(query.data || [], family, q),
    [query.data, family, q],
  );
  return (
    <>
      <div className="row">
        <h1>내 기록</h1>
        <Button to="/items/new">
          <Plus size={17} />
          기록 추가
        </Button>
      </div>
      <input
        type="search"
        aria-label="향수 또는 브랜드 검색"
        placeholder="향수 또는 브랜드 검색"
        value={q}
        onChange={(e) => set(e.target.value)}
      />
      <div className="actions">
        {["", ...Object.keys(colors)].map((f) => (
          <button key={f} aria-pressed={family === f} onClick={() => filter(f)}>
            {f || "전체"}
          </button>
        ))}
      </div>
      <Result query={query}>
        {(rows) =>
          !rows.length ? (
            <Empty title="아직 기록이 없어요">
              <Button to="/items/new">첫 기록 작성</Button>
            </Empty>
          ) : notes.length ? (
            <Grid notes={notes} />
          ) : (
            <Empty title="검색 결과가 없어요">
              <button
                onClick={() => {
                  set("");
                  filter("");
                }}
              >
                필터 초기화
              </button>
            </Empty>
          )
        }
      </Result>
    </>
  );
}
export function Missing() {
  return (
    <Empty title="404 · 페이지를 찾을 수 없어요">
      <Button to="/">홈으로</Button>
    </Empty>
  );
}
export function Example() {
  const { family } = useParams();
  const n = examples.find((x) => x.family === family);
  return n ? <Detail note={n} /> : <Missing />;
}
export function Record() {
  const { id } = useParams();
  const query = useNotes(id);
  return <Result query={query}>{(note) => <Detail note={note} />}</Result>;
}
function Detail({ note: n }) {
  const go = useNavigate();
  const [status, set] = useState("");
  async function remove() {
    if (
      status === "busy" ||
      !confirm("이 기록을 삭제할까요? 되돌릴 수 없습니다.")
    )
      return;
    set("busy");
    try {
      await write(n.id, null);
      go("/items", { replace: true });
    } catch {
      set("error");
    }
  }
  return (
    <>
      <Link to={n.id ? "/items" : "/"}>
        ← {n.id ? "내 기록" : "시향 노트 예시"}
      </Link>
      <section className="split">
        <Bottle family={n.family} />
        <article>
          <em>{n.brand}</em>
          <h1>{n.name}</h1>
          <b>
            {n.family}　·　{"★".repeat(n.rating)}
          </b>
          <p>{n.body}</p>
          {n.id ? (
            <div className="actions">
              <Button to={"/items/" + n.id + "/edit"}>수정</Button>
              <button disabled={status === "busy"} onClick={remove}>
                {status === "busy" ? "삭제 중…" : "삭제"}
              </button>
            </div>
          ) : (
            <Button to="/items/new">나도 기록하기</Button>
          )}
          {status === "error" && (
            <ErrorState>삭제하지 못했습니다. 다시 시도해 주세요.</ErrorState>
          )}
        </article>
      </section>
    </>
  );
}
