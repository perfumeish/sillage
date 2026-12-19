import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Link, NavLink } from "react-router-dom";
import { Home, Library, Example, Record, Missing } from "./pages/Library";
import { Edit, Guard, Login } from "./pages/Account";
import { NoteForm } from "./components/NoteForm";
import { Provider, useSession } from "./hooks/session";
import { db } from "./lib/api";
import "./style.css";
function App() {
  const user = useSession();
  const [error, set] = useState(false);
  async function logout() {
    try {
      const { error } = await db.auth.signOut({ scope: "local" });
      set(!!error);
    } catch {
      set(true);
    }
  }
  return (
    <>
      <header>
        <Link className="logo" to="/">
          Sillage
        </Link>
        <nav>
          <NavLink to="/">홈</NavLink>
          <NavLink to="/items">내 기록</NavLink>
          {user ? (
            <button onClick={logout}>로그아웃</button>
          ) : (
            <Link to="/login">로그인</Link>
          )}
        </nav>
      </header>
      {error && <p role="alert">로그아웃 실패 · 다시 시도해 주세요.</p>}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/guide/:family" element={<Example />} />
          <Route path="/login" element={<Login />} />
          <Route element={<Guard />}>
            <Route path="/items" element={<Library />} />
            <Route path="/items/new" element={<NoteForm />} />
            <Route path="/items/:id" element={<Record />} />
            <Route path="/items/:id/edit" element={<Edit />} />
          </Route>
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <footer>Sillage　 /　 상현　 © 2026</footer>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Provider>
      <App />
    </Provider>
  </BrowserRouter>,
);
