냥동산의 변경을 검수하거나 배포를 준비할 때 [검증 절차](docs/verify.md)를 먼저 읽는다.

## 가나 님의 의도 (다시 말씀하시지 않아도 지킨다)

**네 아이와 새 아이 모두 한 사람이 그린 것처럼 같은 그림체, 같은 매끈한 털결, 같은 해상도로 보이고, 어떤 동작에서도 그 아이 그대로여야 한다.** 기준은 [새 아이 기준](docs/04_prd.md#new-cat-standard) 표와 [결정](docs/decisions.md)이다.

- 한 아이에게 정한 그림체·털결·해상도 기준은 그날 네 아이, 새 아이, 모든 동작에 적용한다. 무늬·얼굴·체형처럼 그 아이만의 것은 옮기지 않는다. 바로 다 고칠 수 없으면 남은 아이와 장수를 그 자리에서 보고한다.
- 가나 님이 한 가지를 짚으시면 고치기 전에 같은 그림에서 그림체·털결·해상도·무늬·비율을 모두 대조한다. 짚으신 한 가지만 고쳐 다시 보여 드리지 않는다.
- 이미 아는 미달은 기록만 해 두지 않는다. 보고 맨 위에 남은 장수와 다음에 고칠 그림을 적는다. 기준에 못 미치는 그림을 고르시게 하지 않는다.
- 그림을 제품에 넣기 전에 `node scripts/art-ledger.cjs --gate`를 통과시킨다. 실패한 그림은 넣지 않는다. 기존 미달 목록(`_known`)을 늘려 통과시키지 않는다.
- 새 결정과 어긋나는 옛 문구는 결정한 날 함께 고친다. 지난 이력은 `HANDOFF-지난기록.md`, 옛 자료는 `output/지난자료/`에 둔다.

## 그림과 동작을 바꿀 때

- 클로드와 코덱스 모두 제작·수정·검수 전에 [반복된 지적](docs/verify.md#repeated), [아이별 무늬](docs/04_prd.md#marks), [제작부터 반영까지의 필수 확인](docs/verify.md#cat-art-review)을 읽는다. 검증을 시작하기 전에 기준 그림, 비교할 범위와 통과 조건을 가나 님께 짧게 알린다.
- 네 아이와 앞으로 생성되는 아이 모두 자기 확정 기준 그림에서 시작한다. 새 아이는 서기 6방향·앉기 3방향과 무늬 지도를 먼저 갖춘다. 기준 자세는 승인된 조각 움직임을 쓰고, 없는 자세는 같은 방향 기준을 첫 입력으로 전신부터 그린다. 다른 몸에 얼굴만 붙이지 않는다.
- 대표 한 컷부터 실제 크기로 비교한다. 머리 네 치수와 몸통 비율, 무늬, 얼굴부터 꼬리까지의 해상도, 경계선과 이음새, 발 접지 중 하나라도 다르거나 확인할 수 없으면 그 지점부터 고친다. 대표 컷만 보고 나머지를 통과시키지 않는다.
- 가나 님이 한 아이나 한 동작의 문제를 짚으면 네 아이, 좌우 방향, 앞뒤 동작에 같은 문제가 있는지 함께 찾아 고친다.
- 동작별 전 컷과 전환·복귀까지 같은 배율로 겹쳐 보고 초원에서 직접 재생한다. 기준·결과 버전과 비교 근거를 컷별 검수 장부에 남긴 범위만 통과로 보고한다. 원화, 저장 그림, 실제 재생의 판정을 구분하고 미확인·미달도 함께 밝힌다. 한 동작은 전 컷이 통과한 뒤 묶어서 반영한다.
- 요청받지 않은 버튼·안내·기능은 넣기 전에 먼저 묻는다.
- 새로 짚은 것은 그날 맞는 문서에 적는다. 증상과 확인 방법은 `docs/verify.md` 2-0, 아이의 생김새는 `docs/04_prd.md` 5-6, 정한 것은 `docs/decisions.md`, 장면의 완료 조건은 `docs/slices.md`, 진행 상황은 `HANDOFF.md`다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
