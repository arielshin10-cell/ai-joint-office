# 🏢 호야 오피스 대시보드

호야가 대신 챙기는 일을 한 장으로 보여 주는 웹앱입니다.

> 🔒 **구글 로그인 잠금**: 이 화면은 사장님 구글 계정으로 로그인해야 열립니다.
> 로그인 전에는 잠금 카드(🔒 + Google로 로그인)만 보이고, 개인 작업 내용은 전혀 내려가지 않습니다.

## 파일

| 파일 | 설명 |
| --- | --- |
| `index.html` | 단일 파일 웹앱 (CSS·JS 인라인). 로그인 뒤 **지휘실**이 선택된 상태로 뜹니다. |
| `../office-lock.js` | 세 오피스가 함께 쓰는 구글 로그인 잠금 모듈 (Firebase Auth + Firestore 읽기) |
| `data.json` | 잠금 안내만 남은 빈 파일. **개인 작업 데이터는 여기에 두지 않습니다.** |
| `office-bg.png` | 아이소메트릭 미니어처 오피스 배경 (1329×1183, 글자 없음). |

## 데이터가 있는 곳

- 내용은 Firebase 프로젝트 `ai-joint-office-sync` 의 `users/{본인 uid}/offices/hoya` 문서(`json` 필드에 원본 JSON 문자열)에만 있습니다.
- Firestore 보안 규칙이 `users/{본인 uid}/**` 만 읽고 쓰게 막고 있어, 다른 계정이나 비로그인 상태로는 문서를 읽을 수 없습니다(비로그인 REST 요청 → 403 PERMISSION_DENIED).
- 화면은 로그인한 계정의 uid가 사장님 계정일 때만 문서를 읽어 그립니다. 다른 계정이면 즉시 로그아웃하고 “접근 권한이 없는 계정입니다”를 표시합니다.

## 데이터 갱신

1. 사장님 계정으로 로그인한 브라우저에서 Firestore 문서 `users/{uid}/offices/hoya` 의 `json` 필드를 새 JSON 문자열로 바꿉니다(+ `updatedLabel` 도 함께).
2. 공개 저장소로 `data.json` 을 다시 푸시하지 마세요. 푸시하면 그 파일은 누구나 열람할 수 있습니다.

## 화면 구조

- 방 5곳(지휘실 · 협찬실 · 리뷰·포인트 · 세일·혜택 · 라운지)을 배경 이미지 위 핀으로 열고, 고른 방의 요약 수치·목록·각주를 카드에 보여 줍니다.
- `rooms[]` 각 항목은 `id` · `name` · `subtitle` · `pin{x,y}` · `headline` · `stats[{value,unit,label}]` · `items[{title,sub,tag,tone}]` · `footnote` 로 이루어집니다.
- `tone`: `done`(파랑) · `live`(초록) · `soon`(노랑) · `urgent`(빨강) · `note`(보라)
