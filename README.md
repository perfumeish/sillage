# Sillage | 상현의 시향 노트

시향한 향수의 브랜드, 이름, 향 계열, 평점과 감상을 개인별로 보관하는 SPA입니다. 홈의 세 가지 예시는 읽기 전용입니다. 내 기록은 Supabase에 저장되며 가입 직후에는 비어 있습니다.

## 실행과 배포

React 19, React Router 7, JavaScript, Vite 8, CSS, Lucide, Supabase Auth와 PostgreSQL을 사용합니다. Node.js 22.12 이상을 권장합니다.

1. 새 Supabase 프로젝트의 SQL Editor에서 schema.sql 전체를 한 번 실행합니다. Authentication에서 Email 로그인을 활성화합니다.
2. 아래 명령으로 설치 후 .env에 프로젝트 URL과 publishable 키를 입력합니다. VITE_ 값은 브라우저에 노출되므로 secret 또는 service_role 키 사용을 금지합니다. 데이터 접근은 RLS로 소유자만 허용합니다.

```sh
npm ci
cp .env.example .env
npm run dev
```

3. npm test로 입력과 필터를 검사하고 npm run build로 dist를 생성합니다.
4. Vercel에서 저장소를 가져와 Vite를 선택하고 Environment Variables에 VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY를 각각 등록한 뒤 배포합니다. 변경 시 재배포합니다. vercel.json이 상세 주소 새로고침을 처리합니다.
5. Supabase Authentication → URL Configuration에서 Site URL을 배포 주소로 지정합니다. 로컬 인증이 필요하면 Redirect URLs에 http://localhost:5173 을 추가합니다.

## 화면과 역할

- / 홈과 /guide/:family 예시 상세, /login 가입 및 로그인은 공개입니다.
- /items 목록, /items/new 등록, /items/:id 상세, /items/:id/edit 수정은 Guard가 보호합니다. 로그인하면 요청했던 주소로 돌아갑니다. 나머지 경로는 404를 표시합니다.
- src/pages는 경로와 요청 결과를 조합합니다. src/components는 같은 동작과 디자인이 반복되는 부분을 분리합니다. 예컨대 등록과 수정이 NoteForm을 공유하므로 검증 규칙을 한 번만 고칩니다.
- Button(to), Field(error), Bottle(family), Card(note), Grid(notes), Empty(title), Loading(label), ErrorState(retry), Result(query), NoteForm(initial)이 props에 따라 달라집니다.
- src/hooks/session.jsx가 인증과 조회 생명주기를 맡고 src/lib/api.js는 네트워크, model.js는 검증과 검색을 담당합니다.

## 과제 목표별 설명

1. **컴포넌트 분리** — 경로가 달라지면 페이지를 나누고, 표시 방식이 같고 데이터만 다르면 props를 받는 UI로 분리했습니다. 카드와 폼 미리보기는 같은 Card를 사용합니다.
2. **props와 state** — props는 부모가 전달한 값이고 state는 해당 컴포넌트가 기억하고 갱신하는 값입니다. NoteForm이 입력값을 가지고 Field에 value와 onChange를 내려줍니다. 입력 이벤트가 부모의 콜백을 호출하면 새 객체로 state를 바꾸고 같은 값이 미리보기에도 반영됩니다. 인증은 헤더와 Guard 모두 필요해 Provider의 Context로 올렸고 검색어는 목록에만 둡니다.
3. **useEffect** — 첫 렌더링이 화면에 반영된 뒤 useNotes가 데이터를 요청합니다. 의존성은 사용자 ID, 기록 ID, 재시도 횟수를 합친 key와 id입니다. 값이 바뀌면 이전 요청을 중단하고 다시 조회합니다. 검색어 변경은 요청을 만들지 않습니다. 인증 구독은 빈 의존성 배열로 마운트 시 등록하고 언마운트 시 해제합니다.
4. **비동기 UI** — 새 요청 키에 맞는 결과가 없으면 Loading, 실패하면 ErrorState가 나타납니다. 재시도는 횟수를 바꿔 조회를 다시 시작합니다. 성공 시 배열이 비면 Empty, 데이터가 있으면 Grid가 카드를 그립니다. 상세 조회 결과가 null이면 목록 복귀를 안내합니다.
5. **수정 흐름** — 상세에서 수정을 누르면 /items/:id/edit에서 Edit가 id로 조회합니다. NoteForm은 initial로 입력값을 초기화합니다. 저장 이벤트가 공백을 검증하고 busy로 바꾸면 버튼이 비활성화됩니다. update 성공 후 상세로 이동해 최신 값을 조회합니다. 실패하면 입력을 유지하며 오류를 표시합니다. 삭제는 확인 후 성공해야 목록으로 돌아갑니다.

## 보너스와 확인 방법

- Context로 인증 상태를 공유하고 Supabase Auth의 세션 변경에 따라 보호 화면을 전환합니다.
- useMemo는 원본 배열, 향 계열, 검색어가 같을 때 필터 계산 결과를 재사용합니다. 컴포넌트 자체의 렌더링을 막지는 않습니다.
- 새 계정으로 가입하고 메일 인증 후 로그인합니다. 빈 목록 → 공백 제출 → 입력과 미리보기 → 저장 → 상세 새로고침 → 수정 → 검색 및 필터 초기화 → 삭제를 확인합니다.
- 네트워크를 끊고 목록으로 이동해 오류를 확인한 뒤 다시 연결하고 재시도합니다. 로그아웃 후 상세 주소에 직접 접근하면 로그인으로 이동합니다. 다른 계정에서는 이전 기록을 읽을 수 없어야 합니다.
