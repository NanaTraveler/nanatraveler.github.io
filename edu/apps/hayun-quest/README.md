# 하윤 공주 영어 퀘스트 (v1.0.0)

엄마·아빠가 폰으로 보면서 하루 10분 진행하는 가정 영어 앱입니다.
그날 노래 영상 → 노래에 나오는 단어 3개 → 단어+1 → 오늘의 문장 → 놀이 → 칭찬, 6단계를 체크하면 도장이 자동으로 찍힙니다.

## 폴더 구조

```
edu/apps/hayun-quest/   (빌드 설정: 저장소 루트 .github/workflows/hayun-quest-apk.yml)
├─ www/                     ← 앱 화면 (Capacitor webDir)
│  ├─ index.html            ← 화면 틀(template)과 스크립트 연결
│  ├─ css/app.css           ← 3가지 컨셉(pixel / book / sky) 스타일
│  ├─ fonts/                ← PretendardVariable.woff2 를 넣는 곳
│  └─ js/
│     ├─ content.js         ← 커리큘럼 데이터 (노래·단어·문장·놀이) ★ 업데이트는 주로 여기
│     ├─ platform.js        ← 앱/웹 차이 처리 (발음, 알림, 저장, 링크 열기)
│     └─ app.js             ← 화면과 동작
├─ scripts/
│  ├─ install-native.mjs    ← 안드로이드 권한·아이콘·버전·서명 설정
│  ├─ make-icons.py         ← 하윤 공주 도트 앱 아이콘 생성
│  ├─ check-content.mjs     ← 콘텐츠 검사 (빠진 칸, 없는 노래, 날짜 범위)
│  └─ build-preview.mjs     ← 웹 미리보기용 한 파일 만들기 (dist/preview.html)
├─ android-src/            ← 앱 아이콘 리소스
├─ capacitor.config.json
├─ package.json
└─ CHANGELOG.md
```

## APK 받기 (GitHub Actions)

이 폴더(`edu/apps/hayun-quest`)가 바뀌어 `main` 에 올라가면 `.github/workflows/hayun-quest-apk.yml` 이 APK를 빌드해서 Releases에 올립니다.

- 최신 APK: https://github.com/NanaTraveler/nanatraveler.github.io/releases/download/hayun-quest-latest/hayun-quest.apk
- 웹 미리보기: https://nanatraveler.github.io/edu/apps/hayun-quest/
- 폰에서 위 주소를 열어 설치합니다 (처음 한 번 "출처를 알 수 없는 앱 설치" 허용).
- 서명 키를 Secrets에 등록하지 않으면 `android-src/debug.keystore`(고정 디버그 키)로 서명합니다. 매 빌드 같은 키라 덮어쓰기 업데이트가 됩니다. 키를 바꾸면 한 번은 지우고 다시 설치해야 합니다. 업데이트를 덮어쓰기로 설치하려면 파킹 퀘스트와 같은 키를 `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` 로 등록하세요.
- 버전 이름은 `package.json` 의 주.부 버전 + 빌드 번호로 자동으로 붙습니다 (1.0.1, 1.0.2 …).

## 직접 빌드하기 (안드로이드 스튜디오)

파킹 퀘스트와 같은 Capacitor 방식입니다. Node.js와 Android Studio가 필요합니다.

```bash
cd hayun-quest
npm install
npm run android:init        # android 폴더 생성 + 아이콘·권한 설정 (처음 한 번)
npm run android:sync        # 콘텐츠 검사 + www 를 android 로 복사
npx cap open android        # Android Studio 열기 → ▶ Run
```

### 안드로이드 설정

권한(알림, 정확한 알람, 음성 엔진 조회)과 아이콘은 `scripts/install-native.mjs` 가 자동으로 넣습니다.

- 알림 권한은 앱을 처음 열 때 물어봅니다 (안드로이드 13 이상).
- 발음은 폰의 음성 엔진(Google 음성 서비스)을 씁니다. 소리가 안 나면 폰 설정 › 텍스트 음성 변환에서 영어(미국) 음성을 받아 주세요.
- 유튜브 링크는 유튜브 앱으로 열립니다.

### Pretendard 글꼴

`www/fonts/PretendardVariable.woff2` 를 넣으면 자동 적용됩니다. 파일이 없으면 Noto Sans KR → 시스템 글꼴 순으로 보입니다.

## 동작 규칙

| 항목 | 규칙 |
| --- | --- |
| 도장 | 진행 체크 6개를 모두 하면 그날 도장 + 10 XP. 지난 날을 나중에 하면 + 15 XP |
| 안 한 날 | 이번 주에 못 한 날 + 지난주에 못 한 날까지 표시. 그 전 날은 목록에서 빠짐 |
| 매일 알림 | 설정 시각(기본 20:30). 그날 도장을 받으면 그날 알림은 자동 취소 |
| 일요일 알림 | 설정 시각(기본 19:00)에 이번 주 마무리 안내 |
| 월요일 알림 | 오전 8시에 새 주 안내 |
| 알림 예약 | 앞으로 14일치를 예약하고, 앱을 열거나 기록할 때마다 다시 계산 |
| 레벨 | 50 XP마다 1레벨. 도장 3·7·14·25·40개에 공주 친구가 열림 |

## 콘텐츠 업데이트 (3월 이후 추가 등)

1. `www/js/content.js` 에서
   - `weeks` 배열 끝에 주를 추가합니다. 한 주 = `[주제, 그림책, [월, 화, 수, 목, 금]]`
   - 하루 형식: `노래키|단어;뜻,단어;뜻,단어;뜻|단어+1;뜻|문장;뜻|놀이 설명|알파벳(선택)`
   - 새 노래는 `songs` 에 `키: [제목, 유튜브 주소]` 로 추가합니다. 단어는 그 노래에 나오는 말로 고릅니다.
   - `end` 를 마지막 주 일요일로, `months` 에 새 달을 추가합니다.
   - `version` 을 올립니다 (예: `2027.03.1`).
   - 토요일(복습)과 일요일(그림책) 내용은 평일 내용으로 자동으로 만들어집니다.
2. `npm run check` 로 검사합니다. 오류가 있으면 줄 번호 대신 "몇 주차 무슨 요일" 로 알려 줍니다.
3. `npm run sync` → Android Studio 에서 빌드합니다.
4. 저장된 기록은 날짜를 키로 저장되어 있어서 콘텐츠를 바꿔도 지워지지 않습니다.

## 앱 업데이트 (코드 변경)

- `www/js/app.js` 의 `APP_VERSION` 과 `package.json` 의 `version` 을 올립니다. 안드로이드 versionCode 는 빌드 번호로 자동 증가합니다.
- 저장 데이터 구조를 바꾸면 `SCHEMA` 숫자를 올리고 `migrate()` 에 옛 구조 → 새 구조 변환을 추가합니다. 옛 기록이 깨지지 않게 하는 장치입니다.
- 새 기기 기능(위젯, 파일 백업, 공유 등)은 `platform.js` 에 함수로 추가하고 `app.js` 에서는 그 함수만 부르게 합니다. 웹 미리보기에서도 그대로 돌아갑니다.
- `CHANGELOG.md` 에 바뀐 점을 적습니다.

## 백업

설정 › 백업 › "백업 복사" 로 기록을 텍스트로 복사해 메모장 등에 저장하고, 새 폰에서 "붙여 넣어 복원" 하면 됩니다.

## 아이폰에서 쓰기 (웹 버전)

1. 아이폰 Safari로 https://nanatraveler.github.io/edu/apps/hayun-quest/www/ 를 엽니다.
2. 아래 공유 버튼 › "홈 화면에 추가" 를 누릅니다.
3. 홈 화면의 "하윤 영어" 아이콘으로 열면 주소창 없이 앱처럼 열리고, 인터넷이 없어도 열립니다.

- 발음은 아이폰 음성(Samantha 등)으로 읽습니다. 무음 모드에서도 소리가 나지만 볼륨은 올려 두세요.
- 기록은 그 아이폰 안에 저장됩니다. 안드로이드 앱과는 따로라서, 옮길 때는 설정 › 백업을 쓰세요.
- 웹 버전은 예약 알림을 직접 보낼 수 없어서, 설정 › 알림 › 아이폰 캘린더 알림에서 시각을 눌러 캘린더에 추가합니다 (파일: www/reminders, 기간 연장 시 scripts/make-ics.py 수정).

## 웹 미리보기

`npm run preview` → `dist/preview.html` 을 브라우저에서 열면 앱과 같은 화면을 볼 수 있습니다 (발음은 크롬에서 동작, 알림은 화면이 열려 있을 때만).

## 다음 버전 아이디어

- 부부 두 폰 기록 공유 (한 명이 체크하면 다른 폰 알림도 취소)
- 하원 이모님용 보기 전용 화면 (오늘 노래·영상만)
- 홈 화면 위젯 (오늘 단어 3개 + 도장 수)
- 백업 파일 저장/불러오기 (Filesystem 플러그인)
- 3월 이후 콘텐츠: 대문자 N~Z, 소문자, 질문 패턴
