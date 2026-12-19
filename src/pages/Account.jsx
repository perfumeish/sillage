import React, { useState } from "react";
import { Navigate, useLocation, useParams, Outlet } from "react-router-dom";
import { useSession, useNotes } from "../hooks/session";
import { db } from "../lib/api";
import { Button, Field, Loading, ErrorState, Result } from "../components/ui";
import { NoteForm } from "../components/NoteForm";
export function Guard() {
  const user = useSession(),
    location = useLocation();
  if (user === undefined) return <Loading label="계정" />;
  return user ? (
    <Outlet />
  ) : (
    <Navigate replace to="/login" state={{ from: location.pathname }} />
  );
}
export function Edit() {
  const { id } = useParams();
  const query = useNotes(id);
  return (
    <Result query={query}>
      {(note) => <NoteForm key={id} initial={note} />}
    </Result>
  );
}
export function Login() {
  const user = useSession(),
    location = useLocation();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [signup, toggle] = useState(false),
    [status, set] = useState("");
  if (user === undefined) return <Loading label="계정" />;
  if (user) return <Navigate replace to={location.state?.from || "/items"} />;
  if (!db)
    return (
      <ErrorState>
        Supabase 연결 설정이 필요합니다. 프로젝트 URL과 공개 키를 등록해 주세요.
      </ErrorState>
    );
  async function submit(e) {
    e.preventDefault();
    set("busy");
    try {
      const { data, error } = await (signup
        ? db.auth.signUp({ email, password })
        : db.auth.signInWithPassword({ email, password }));
      if (error) throw error;
      if (!data.session) {
        toggle(false);
        set("verify");
      }
    } catch {
      set("error");
    }
  }
  return (
    <form className="login" onSubmit={submit}>
      <em>SILLAGE　/　ACCOUNT</em>
      <h2>{signup ? "회원가입" : "로그인"}</h2>
      <p>나만 볼 수 있는 시향 노트를 만들어 보세요.</p>
      <fieldset disabled={status === "busy"}>
        <Field
          label="이메일"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="비밀번호 (6자 이상)"
          required
          type="password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {status === "verify" && (
          <p role="status">메일의 인증 링크를 누른 뒤 로그인해 주세요.</p>
        )}
        {status === "error" && (
          <ErrorState>
            요청에 실패했습니다. 이메일 인증과 입력 정보, 네트워크를 확인해
            주세요.
          </ErrorState>
        )}
        <Button>
          {status === "busy" ? "처리 중…" : signup ? "가입하기" : "로그인"}
        </Button>{" "}
        <button
          type="button"
          onClick={() => {
            toggle(!signup);
            set("");
          }}
        >
          {signup ? "로그인으로" : "회원가입"}
        </button>
      </fieldset>
    </form>
  );
}
