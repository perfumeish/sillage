# Sillage | 상현의 시향 노트

시향한 향수의 브랜드, 이름, 향 계열, 평점과 감상을 개인별로 보관하는 SPA입니다. 홈의 세 가지 예시는 읽기 전용입니다. 내 기록은 Supabase에 저장되며 가입 직후에는 비어 있습니다.

## 배포 URL 및 실제 CRUD 검증 결과

- **Vercel 배포 URL** — https://sillage-two-chi.vercel.app/
- **소스 코드** — https://github.com/perfumeish/sillage
- [회원가입·로그인](https://sillage-two-chi.vercel.app/login) → [내 기록](https://sillage-two-chi.vercel.app/items) → [기록 추가](https://sillage-two-chi.vercel.app/items/new)

### 운영 환경 수동 테스트 기록

배포 후 작성자가 개인 브라우저에서 로그인하고 아래 순서로 실제 시향 기록을 테스트했습니다. 등록부터 삭제까지 정상 동작했다고 확인했습니다. 아래 표는 이 수동 확인을 재현하기 위한 절차와 판정 기준입니다. 개인 기록과 인증 정보는 공개하지 않습니다.

| 동작 | 배포 사이트에서 확인하는 방법 | 성공 기준 및 Supabase 요청 |
| --- | --- | --- |
| 등록 Create | /items/new에서 향수 이름, 브랜드, 메모를 채우고 저장 | notes에 insert 후 반환된 id로 /items/:id 상세 화면이 열림 |
| 조회 Read | 상세 화면을 새로고침하고 내 기록에서 같은 카드를 다시 선택 | 목록 select와 id 기준 maybeSingle 조회에서 저장한 내용이 유지됨 |
| 수정 Update | 상세 → 수정 → /items/:id/edit에서 메모 변경 후 저장 | 같은 id에 update 후 상세에서 변경한 메모가 보임 |
| 삭제 Delete | 상세 → 삭제 → 확인 | 해당 id를 delete한 뒤 /items로 돌아오고 목록에서 카드가 사라짐 |

**별도로 확인한 배포 증거** — 앱 소스 기준 커밋 [6ff2e42](https://github.com/perfumeish/sillage/commit/6ff2e42). Vercel에서 아래 경로에 직접 GET 요청을 보내 확인한 결과입니다.

```text
GET /             200
GET /login        200
GET /items        200
GET /items/new    200
GET /guide/Woody  200
HTML title        Sillage — 시향 노트
JS bundle         /assets/index-BKPj8sdp.js
```

HTTP 200은 SPA 진입 파일이 전달됐다는 뜻입니다. 브라우저에서 /guide/Woody를 새로고침해 Tam Dao 상세가 다시 표시되는 것을 확인했습니다. 로그아웃 상태에서 내 기록을 누르면 /login으로 이동했습니다. 로그인 후 CRUD 확인은 위 수동 테스트에 근거합니다.

**재현 예시** — 평가자 본인 계정으로 이름 ‘시향 테스트’, 브랜드 ‘Sillage’, 메모 ‘첫 향은 산뜻함’을 입력하고 메모를 ‘잔향은 부드러움’으로 바꿔 보세요. 개발자 도구 Network에서 notes로 필터링하면 POST → GET → PATCH → GET → DELETE → GET 순서로 주요 요청을 구분할 수 있습니다. 삭제 후 기존 상세 주소로 재접속하면 ‘기록을 찾을 수 없어요’가 성공 기준입니다. 요청 헤더에는 인증 정보가 있어 공유하지 않습니다.

## Supabase 선택 이유와 연동 난점

**왜 Supabase를 선택했나?** Firebase의 Cloud Firestore도 문서 단위로 향수를 저장할 수 있습니다. 이 앱은 모든 기록에 같은 필드가 있고, 평점은 1~5이며 소유자는 한 명입니다. PostgreSQL의 CHECK 제약으로 평점과 메모 길이를 검증하고 Auth 사용자와 owner를 외래 키로 연결할 수 있어 Supabase를 선택했습니다. [schema.sql](schema.sql) 한 파일에서 필드 규칙과 행 수준 보안(RLS)을 함께 검토할 수 있습니다. 별도 서버 없이 React의 상태 전환에 집중할 수 있다는 점도 중요했습니다.

| 연동 중 어려웠던 부분 | 원인과 해결 방법 | 확인 기준 |
| --- | --- | --- |
| 공개 키를 넣어도 조회가 거부됨 | 공개 키는 앱을 식별하지만 사용자의 로그인 세션을 대체하지 않습니다. 비로그인 요청에서 HTTP 401과 PostgreSQL 오류 42501(permission denied for table notes)을 확인했습니다. 익명 권한은 열지 않고 Guard가 인증 복원을 기다린 뒤 조회하도록 했습니다. | 비로그인 요청은 계속 거부되고 로그인하면 내 기록을 조회할 수 있습니다. |
| 화면 보호만으로 개인 기록을 분리하기 어려움 | 주소의 id는 사용자가 바꿀 수 있습니다. DB에서 owner 기본값을 auth.uid()로 정하고 RLS의 USING으로 읽기·변경 대상을 제한했습니다. WITH CHECK로 등록·수정 후에도 본인 소유인지 확인합니다. | [api.js](src/lib/api.js)는 소유자를 폼에서 받지 않습니다. 다른 계정으로 같은 id를 조회해도 개인 기록이 노출되면 안 됩니다. |
| 로컬과 배포 환경의 설정 차이 | .env는 Git에서 제외되므로 Vercel에 자동으로 전달되지 않습니다. VITE_SUPABASE_URL과 VITE_SUPABASE_PUBLISHABLE_KEY를 Vercel에 별도 등록하고 빌드했습니다. | 배포판에서 설정 누락 안내 대신 로그인 폼이 표시되고, 인증 후 저장한 기록이 새로고침 뒤에도 남습니다. |

### React에서 요청과 화면을 연결한 기준

[라우터](src/main.jsx)는 주소를 페이지에 연결하고, 페이지는 필요한 데이터를 정합니다. [useNotes](src/hooks/session.jsx)는 목록과 상세에서 반복되던 요청 상태 처리를 한곳에 모읍니다. 예를 들어 상세 A에서 B로 이동하면 id와 key가 바뀌어 이전 요청을 중단하고 새 조회가 끝날 때까지 Loading을 표시합니다. 재시도는 id가 같아도 version이 바뀌어 다시 실행됩니다.

| 화면 | 이벤트와 상태 변화 | 렌더링 결과 |
| --- | --- | --- |
| Library | 검색어나 향 계열을 바꾸면 q 또는 family 변경 | useMemo가 필터 결과를 다시 계산합니다. Grid가 카드를 표시하고 일치 항목이 없으면 필터 초기화를 제공합니다. |
| NoteForm | Field 입력으로 note 변경 | 입력값과 Card 미리보기가 함께 바뀝니다. 공백 제출 시 세 필수 필드 중 비어 있는 항목 옆에 오류가 표시됩니다. |
| NoteForm | 제출하면 status가 busy로 변경 | fieldset이 비활성화되고 저장 중 문구가 보입니다. 실패하면 입력을 유지하고 다시 저장할 수 있습니다. |
| Library · Record · Edit | 조회 완료 또는 실패 | Result가 실패 시 ErrorState와 재시도를 표시합니다. 성공한 빈 목록은 첫 기록 작성, 없는 상세는 목록 복귀를 제공합니다. |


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
