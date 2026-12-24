# 영상 (한눈에 보는 성경 이야기 — 21장면, 약 14분)

사이트의 큰 줄거리를 21개 장면으로 만든 영상입니다. 장면마다 다른 화풍(수묵, 그림자극, 스테인드글라스, 필름…)으로
**코드로 그리며**, https://one-scroll-bible.com/film/ 에서 브라우저가 실시간으로 그립니다(영상 파일 없음).
성경 인용은 원문 그대로입니다(한국어 개역개정, 각 언어는 사이트 팩과 같은 성경).

> **다음 영상부터**(3분 세로 한 편 — 「침묵의 400년」 등)의 제작 전략·다국어·채널·/film 개편·배운 점은 [films/README.md](films/README.md)에 있습니다.
> 새 영상 작업은 언제나 `node motion/films/film.mjs status <이름>` → `film.mjs task <이름> <단계>`로 시작합니다(규칙은 `films/pipeline/rules.json`).
> **영상별 언어·해설판·자막·공개 일정(현재 상태와 정책)은 [youtube/LANGUAGES.md](youtube/LANGUAGES.md) 한 곳에** 있습니다(관리자 2026-11-12 "자꾸 까먹어서 문서로 관리해줘"). 영상을 올리거나 자막·트랙·일정을 바꾸면 같은 날 그 문서도 고칩니다.

| 위치 | 무엇 |
|---|---|
| `pilot/<scene>.html` | 장면 21개 (한 파일 = 한 장면). 공통 하네스 `pilot/lib.js` |
| `pilot/<scene>.sound.json` · `pilot/mix.py` | 음악·효과음 큐(ElevenLabs) → `pilot/<scene>.wav` |
| `pilot/i18n/<lang>/<scene>.json` | 번역 파일 — `"한국어 원문": "번역"` (`_ui.json` 플레이어 문구, `_fonts.json` 글꼴) |
| `i18n-scan.mjs` · `i18n-merge.mjs` | 번역할 문구 목록 / 누락·누출 검사 · 언어별 파일 합치기 |
| `sheets.mjs` | 언어별 확인용 컨택트시트 (장면 × 가로·세로) |
| `poster.sh` | 언어별 포스터(제목 카드) |
| `publish-film.py` | 사이트용 게시 → `film/s/` (장면·글꼴 서브셋·m4a·번역 파일) |
| `render.mjs` · `assemble.py` | (선택) MP4 녹화 — 정지 화면 확인은 `--stills`. 유튜브·인스타 업로드용은 `assemble.py h\|v --upload` |
| `I18N.md` · `pilot/SCENES.md` | 번역 지침(상세) · 장면 설명 |

```
node motion/render.mjs h --page pilot/cross.html --stills 3,12          # 정지 화면 → motion/out/
node motion/render.mjs v --page pilot/cross.html --lang en --stills 3   # 세로 · 영어
python3 motion/pilot/mix.py cross                                        # 소리 믹스
python3 motion/publish-film.py                                           # 사이트에 게시(film/s/)
python3 motion/assemble.py h --upload                                    # 전체 영상 + 유튜브 업로드용 사본
python3 motion/assemble.py v --upload                                    # 세로 전체 영상(14분, 1080×1920 — 세로 장면을 통째로)
```
**장면 하나를 고친 뒤**: 그 장면만 다시 렌더하고 `assemble.py h --upload`를 다시 실행하면 됩니다. 장면 파일을 재압축 없이 이어 붙이고, 업로드용은 장면별로 `out/upcache/`에 저장해 두고 바뀐 장면만 다시 압축하므로 몇 분이면 끝납니다(예전에는 매번 50분). 다른 언어는 `--lang en`, 전체 언어 렌더는 `bash motion/render-lang.sh en`(기본 `h v`; 세로 전체 영상은 `… en vfull` → `out/film-en-v-upload.mp4`).

**유튜브·인스타에 올릴 때는 반드시 `--upload` 사본(`film-h-upload.mp4`)을 올리세요.** 장면이 바뀌는 곳마다 영상이 잠깐
튀는 문제(일부 폰·일부 화질에서만 보임)를 막도록 2초마다 완전한 화면을 넣고, 앞뒤 참조를 없앤 구조입니다(형식은 아래 **렌더 속도**).
필요: Node + Playwright(Chromium), ffmpeg, Python 3(numpy · fonttools+brotli), `~/.local/share/fonts`의 Noto 글꼴 — 직접 다 갖추기
어려우면 아래 "새 언어로 영상 만들기"처럼 GitHub Actions에서 돌리면 됩니다(로컬에는 Node·git·gh만).
`motion/`은 배포되지 않고(`.vercelignore`), `motion/out/`은 커밋하지 않습니다.

## 새 언어로 영상 만들기 — 전체 과정 (유튜브 업로드 전까지)
사이트에 이미 있는 언어(`i18n/<code>.json`)라면 누구나 같은 순서로 할 수 있습니다. 지휘 도구는 **`node motion/film-lang.mjs`** 하나이고,
무거운 일(컨택트시트, 사이트 글꼴·포스터, 렌더, 썸네일, 릴리즈)은 GitHub Actions(`render-film` 워크플로)가 합니다.
필요한 것: Node 22, git, GitHub CLI(`gh auth login`), 작업 브랜치(main 아님). 번역은 사람이든 AI 에이전트든 같은 파일 형식이면 됩니다.

| # | 단계 | 명령 / 할 일 | 결과 |
|---|---|---|---|
| 1 | **번역** | `motion/pilot/i18n/<code>/` — 장면 21개 + `_ui.json`(플레이어 문구, **`cta`** = 언어 페이지의 영상 버튼 글자) + 비라틴 문자면 `_fonts.json`, 그리고 `motion/youtube/lang/<code>.json`(썸네일 문구·유튜브 설명 한 줄·태그). 방법은 `/add-film-language` 스킬 1단계와 `I18N.md` | 번역 파일 |
| 2 | **자동 검사** | `node motion/film-lang.mjs check <code>` — 합치기 + 모든 장면 스캔(빠진 줄, 화면에 남은 한국어) | 21개 "complete" |
| 3 | **눈으로 확인** | 커밋·푸시 후 `node motion/film-lang.mjs ci <code> --steps sheets --wait` → `motion/out/sheets/<code>/`의 그림 42장을 모두 본다(글자 깨짐·넘침·겹침) | 고칠 줄 목록 |
| 4 | **원어민 검토** | `node motion/film-lang.mjs review <code>` → `motion/out/review-<code>.md`를 새 에이전트(또는 사람)에게. HIGH·MED 지적을 모두 반영하고 2단계를 다시, 최종 보고를 **`motion/reviews/<code>.md`**로 저장 | **품질 기준**: 이 파일이 있어야 공개 |
| 5 | **사이트 게시** | `node motion/film-lang.mjs site <code>` (index.html `FILM_CTA`에 버튼 추가 + 페이지 빌드) → 커밋·푸시 → `ci <code> --steps site --wait`(포스터 + `film/s/` 글꼴·언어 파일) → 커밋·푸시 → **main 배포는 관리자 허락 후** → `node motion/film-lang.mjs live <code>` | one-scroll-bible.com/film/?lang=<code> |
| 6 | **유튜브 영상·자료** | `node motion/film-lang.mjs ci <code> --steps "h v kit release" --wait` → 14분 가로 전체 영상과 장면 쇼츠 21개(세로 14분은 올리지 않음)(`youtube/LANGUAGES.md` §4-1)는 릴리즈 `youtube-v1`로, 썸네일·업로드 시트·자막은 작업 트리로 → 커밋·푸시 | 업로드 준비 끝 |

- 진행 상황은 언제든 `node motion/film-lang.mjs status` (언어별로 번역·검사·검토·게시·자료·릴리즈가 어디까지 왔는지 표로).
- 여러 언어를 한 번에: 모든 명령이 `<code…>` 여러 개를 받습니다(GitHub은 언어×방향마다 작업을 동시에 돌림).
- 사이트에 게시되는 언어 = `index.html`의 `FILM_CTA`에 있는 언어. `publish-film.py`는 그 언어의 파일만 `film/s/`에 내보내므로,
  검토를 통과하지 않은 번역이 실수로 공개되지 않습니다. 업로드 시트(`manifest.mjs`)도 `motion/reviews/<code>.md`가 있는 언어만 담습니다.
- 유튜브에 올리는 일은 아래 **"유튜브에 올리기"**(스튜디오 도우미, 사람 확인 필요)로 이어집니다.

**어디서 렌더할까** (2026-10-23 측정, 같은 장면·영어 가로): GitHub 러너(4코어) 부활 57초·타락 183초, 이 저장소 관리자의 PC(i5-9600K 6코어)
51초·146초 — PC가 10~20% 빠를 뿐이고 헤드리스 크롬은 GPU를 쓰지 않아 창조 장면 WebGL도 프레임당 0.5초 대 0.6초로 비슷합니다.
GitHub은 언어×방향을 최대 20개 동시에 돌리므로 **여러 언어는 GitHub**(4개 언어 × 가로·세로 ≈ 35분, PC 한 대로는 약 4시간),
**장면 하나 고쳐 보기는 로컬**(`node motion/render.mjs h --page pilot/<scene>.html --lang <code>`)이 낫습니다. 로컬 렌더는 Noto 글꼴이
설치돼 있어야 실제와 같은 글자 모양이 나옵니다(윈도우: `motion/out/fonts`가 아니라 시스템/사용자 글꼴로 설치).

같은 방식을 다른 프로젝트에서 쓰려면 재사용 가능한 스킬 **canvas-film** (github.com/jungrok5/motion-skills)을 쓰면 됩니다.

## 인스타그램 (한국어만)
**2026-10-23부터: 장면 하나 = 릴스 하나**(유튜브 쇼츠와 같은 파일, 검은 화면을 건너뛴 `out/release-open/`), 매일 저녁 7시 1개씩
21일. 예전 7편 묶음과 예고편은 지웠습니다. 상태 기록은 `motion/social/instagram.json`.
```
node motion/youtube/shorts-retrim.mjs ko                 # 쇼츠를 1초 지점부터 (out/release-open/)
python motion/social/insta_reel_covers.py ko             # 표지 21개 + 격자 미리보기 grid.jpg (out/insta/reels-ko/)
node motion/social/insta_reels_plan.mjs ko --start 2026-10-24   # 설명·예약 시각 → plan.json / plan.md
node motion/youtube/serve.mjs                            # 파일 서버(그대로 켜 둠) → Meta 비즈니스 도구에 meta-reels.js 붙여 넣기
```
- 예약은 Meta 비즈니스 도구(business.facebook.com → 콘텐츠 → Create reel → Schedule). 인스타 웹은 예약이 없습니다.
- 그 페이지의 보안 정책(CSP)이 127.0.0.1을 막아서, 파일은 `motion/youtube/relay.html` 팝업이 받아 넘깁니다(빨간 OSB RELAY 버튼).
- 설명은 **실제 키 입력으로** 넣습니다. 스크립트로 넣으면 해시태그가 뒤섞이고 편집기가 멈춥니다.
- 프로필 링크는 앱에서만 바꿀 수 있습니다. Threads 동시 게시는 비즈니스 도구 예약에는 없습니다.
- **Threads**에는 같은 21개를 threads.com 웹 예약으로 따로 올립니다(`insta_reels_plan.mjs ko --threads` → `threads.json`,
  설명에 사이트 링크(`utm_source=threads`)와 주제 태그 하나). 붙여 넣기 도우미 `motion/social/threads-reels.js` — 순서와 함정은 파일 머리말.

예전 방식(3분 넘는 릴스는 비팔로워에게 추천되지 않아 7편 + 1분 예고편으로 나눈 것):
`out/<scene>-v.mp4`(장면별 세로 원본)가 있어야 합니다. 결과는 `out/insta/`.
```
python3 motion/social/insta_parts.py [1 2 …]     # 1~7편 (배지 + 다음 편 끝화면), 번호를 주면 그 편만
python3 motion/social/insta_teaser.py            # 1분 예고편 (박자 길이 클립 12개 + 음악 한 곡)
python3 motion/social/insta_covers.py            # 편별 릴스 표지 (세 장면을 작은 액자로 통째로)
python3 motion/social/insta_teaser_cover.py      # 예고편 표지
```
- H.264로 인코딩합니다(인스타 권장). 앱의 "최고 화질로 업로드"를 켜야 화질이 덜 뭉개집니다.
- 끝화면의 장면 이름은 한 줄에 하나씩(한 줄로 이으면 화면 밖으로 넘침). 표지는 가운데 3:4 안에 제목을 둡니다.
- 폰트 경로(`/root/.local/share/fonts/Noto-*.ttf`)는 이 환경 기준이니 다른 곳에서는 바꾸세요.

**렌더 속도** (2026-10 측정, CPU 4코어·GPU 없음):
- 프레임은 화면 캡처 대신 장면 캔버스에서 바로 읽고(픽셀 동일), 처음부터 업로드 형식으로 압축한다 — 합치기는 재압축 없이 이어 붙이기만.
- 업로드 형식 = **H.264 faster, CRF 18, ≤12 Mbps, 닫힌 GOP·2초 키프레임·B프레임 없음**(`osb-upload` 태그). 예전 HEVC 3.6 Mbps
  상한(400 MB 전송 한도용)은 질감 많은 장면을 36 dB로 눌렀고, 지금은 39.6 dB에 압축 CPU가 절반. 가로 전체 영상은 ~0.7 GB가
  되므로 전송은 `zip -s 390m`으로 나눈다. 작은 파일이 필요하면 `--venc x265`.
- **창조 장면의 우주(WebGL)는 언어와 무관** → `out/glcache/creation-<h|v>-<해시>/`에 무손실 PNG로 방향당 한 번 저장(처음 렌더할 때
  자동, 약 25분)하고 모든 언어가 재사용(창조 장면 13분 → 약 1.5분; 셰이더 직접 그리기와 200만 픽셀 중 0~2픽셀 ±1 차이). 캐시 키는
  장면이 정한다(`__glFrame.key`: 셰이더·해상도·타임라인) — 무관한 편집은 캐시를 유지, 셰이더가 바뀌면 자동으로 다시 만든다.
- 측정해 보고 접은 것: 픽셀 그대로 전송(4배 느림), HTTP 전송·작업자 수·압축기 스레드·브라우저 래스터 옵션·글자 비트맵 캐시(모두 차이 없음).
- 한 방향: 약 75분 → 약 30분. `SCENES="rise church" bash motion/render-lang.sh en h`로 일부 장면만 빠르게 시험.

**GitHub Actions** (`.github/workflows/render-film.yml`, 공개 저장소라 무료·동시 20개): `film-lang.mjs ci`가 부르거나 Actions 탭 →
render-film → Run workflow(작업 브랜치 선택)에서 언어와 단계(`sheets site h v vfull kit release`)를 넣습니다. 결과는 아티팩트(3일 보관):
`sheets-<lang>`, `site`, `film-<lang>-h`(가로 전체), `film-<lang>-v`(`vfull` = 세로 전체 14분), `shorts-<lang>`(`v` = 쇼츠 21개), `kit` — `release` 단계는 영상을 릴리즈(만료 없음)로 옮깁니다.
`vfull`은 `v`와 같은 세로 장면을 h와 같은 타임라인·소리로 통째로 잇습니다(쇼츠의 시작 건너뛰기 `shorts-open.json`은 넣지 않음). 둘을 함께 부르면 세로 장면은 한 번만 렌더합니다.
예전 한국어 세로 전체 영상(3X5HbQKBpRI, 2026-10-19, 지금 비공개)은 CI 전에 로컬에서 `render.mjs v` 장면 21개 → `assemble.py v --upload`로 만든 것 — `vfull`이 그 과정을 CI에 옮긴 것입니다.
창조 장면 캐시는 **Actions 캐시에 보관**되어(키 = `creation.html`·`lib.js` 내용) 다음 실행부터는 약 27분짜리 캐시 만들기를 건너뜁니다.
새 머신 준비는 `bash motion/ci-setup.sh`(Noto 글꼴 — 한·중·일·아랍·데바나가리·태국·미얀마·크메르 포함, ffmpeg, Playwright;
`WITH_PYTHON=1`이면 fonttools·brotli·pillow도). 새 문자 체계를 추가하면 그 Noto 글꼴을 `ci-setup.sh` 목록에 넣으세요.

## 유튜브 업로드 자료 — 텔레포트·다른 컴퓨터에서 이어서 할 때
컨테이너를 떠나도 잃지 않도록 **작은 것은 git에, 영상은 GitHub 릴리즈에** 둡니다 (`motion/out/`만 컴퓨터마다 새로 생깁니다).

| 무엇 | 어디 | 다시 만들기 |
|---|---|---|
| 영상 (언어별 가로 전체 + 세로 전체 + 쇼츠 21개) | **GitHub 릴리즈 `youtube-v1`** — `film-<lang>.mp4`(가로), `film-<lang>-v.mp4`(세로 14분), `shorts-<lang>-NN-<scene>.mp4` | `node motion/film-lang.mjs ci <lang> --steps "h vfull release"`(쇼츠까지면 `v`도) (예전 실행의 아티팩트를 옮기려면 Actions → **publish-release**에 run id) |
| 업로드 시트 (언어별 제목·설명+챕터·태그·썸네일·자막 경로, 영상+쇼츠 21개, 쇼츠 제목 = 장면 속 문장 훅) | `motion/youtube/manifest.json` (읽기용 `manifest.md`, `shorts-titles.md`) | `node motion/youtube/manifest.mjs` — 영상 번역(`_ui`, 장면 문장)·장면 타이밍·`motion/youtube/lang/<code>.json`에서 만듦 |
| 썸네일 (언어별 4안 + 생성기) | `motion/youtube/thumbs/<lang>/{A-exodus,B-cross,C-split,D-earth}.jpg` | `python3 motion/youtube/thumbs/make.py [lang…]` 또는 `ci … --steps kit` (문구·글꼴은 `motion/youtube/lang/<code>.json`의 `thumb`) |
| 자막 (언어별 전체 영상 + 쇼츠별 SRT — 쇼츠 SRT는 만들어만 두고 올리지 않음, 아래) | `motion/subs/<lang>/film-h.srt`, 세로 전체 영상은 `film-v.srt`(장면 길이는 같지만 세로 배치는 줄을 다르게 나눠 자막 시각이 다름), `motion/subs/<lang>/{h,v}/NN-<scene>.srt` | `node motion/subtitles.mjs srt <lang> h` · `… srt <lang> v`(kit 단계가 둘 다) (타임라인은 `motion/subs/timeline-<h\|v>.json`, 장면 타이밍이 바뀐 뒤에만 `scan`) |
| 소리 | 원본 클립 `motion/pilot/audio/*.mp3`(git) + 큐 `pilot/<scene>.sound.json` → 믹스 `pilot/<scene>.wav` | `python3 motion/pilot/mix.py` (wav가 없으면 assemble은 사이트의 `film/s/<scene>.m4a`를 씀 — CI가 만든 영상이 그것) |

```
gh release download youtube-v1 -R jungrok5/one-scroll-bible -p 'film-de.mp4' -p 'shorts-de-*' -D motion/out/release   # 한 언어
gh release download youtube-v1 -R jungrok5/one-scroll-bible -D motion/out/release                                      # 전부 (약 20 GB)
curl -LO https://github.com/jungrok5/one-scroll-bible/releases/download/youtube-v1/film-de.mp4                        # gh 없이 (공개 URL)
```
- 썸네일은 네 안 모두 같은 문구("성경 전체를 14분 만에")에 그림만 다릅니다 — 유튜브 스튜디오 **"테스트 및 비교"**에 세 장까지 넣어
  고르면 됩니다(승자는 시청시간 점유율 기준, 며칠~2주). 오른쪽 아래는 재생시간 배지가 덮으므로 비워 둔 레이아웃입니다.
- **유튜브·인스타에서 사이트로 거는 링크에는 UTM을 붙인다** — GA에서 어느 영상·어느 언어에서 온 방문인지 보인다:
  `https://one-scroll-bible.com/<lang>/?utm_source=youtube&utm_medium=video&utm_campaign=film_<lang>` (쇼츠는 `utm_medium=shorts`,
  `utm_content=NN-<scene>`; 인스타 프로필은 `utm_source=instagram&utm_medium=social&utm_campaign=bio`). 복음·기도로 바로: 끝에 `#respond`.
  canonical 이 정본을 가리키므로 검색 중복 문제는 없다.
- **새 언어 영상을 유튜브에 공개하면** `index.html`의 `FILM_YT`에 그 언어의 영상 id를 넣는다 — 첫 화면 영상 버튼이 `/film/` 대신
  그 유튜브 영상으로 간다(없는 언어는 `/film/?lang=`). 비공개 id는 넣지 않는다('비공개 동영상'이 뜸).
- 쇼츠 썸네일: 이 21편을 올릴 때(2026-10)는 영상 프레임 중에서만 골랐습니다. 2026-07부터 유튜브가 쇼츠에도 직접 만든 썸네일 업로드를
  열고 있으나(데스크톱 스튜디오, 파트너 프로그램 채널부터 차례로, 쇼츠는 A/B 테스트 없음, 9:16 1080×1920 권장) 우리 채널에 버튼이 있는지는
  스튜디오에서 확인해야 합니다. 썸네일은 피드에서 넘길 때가 아니라 채널 쇼츠 탭·검색·관련 영상에서 보입니다.
- **쇼츠 자막(2026-11-13 현재)**: 첫 영상 쇼츠에는 자막 트랙을 올리지 않았다 — 쇼츠별 SRT(`v/NN-*.srt`)는 만들어 두었지만 한국어 음악판 1~6편과
  외국어 쇼츠(1~4물결)에는 트랙이 없다(API 11/12 확인: 한국어 1편, 스페인어 6편). 예외는 한국어 해설 쇼츠 7~21편(위쪽 한국어 자막
  `narration/shorts/NN.vtt`)과 「침묵의 400년」 쇼츠(ko + 27개, 위쪽). 쇼츠에 자막을 넓힐지는 **관리자 결정 대기(2026-11-13)**.
  현황표는 `motion/youtube/LANGUAGES.md` 3절.

## 유튜브에 올리기 — 스튜디오 도우미 (6단계 다음)
브라우저(Claude in Chrome 등)로 채널 **@one-scroll-bible**에 로그인한 스튜디오/시청 페이지에 붙여 넣어 쓰는 도우미들입니다. API 키는 쓰지
않습니다. **공개·게시는 공개적인 행동이므로 관리자 허락을 받은 뒤**에만 합니다. 결과 id·상태는 `motion/youtube/uploaded.json`에 적습니다.

| # | 할 일 | 도우미 | 메모 |
|---|---|---|---|
| 0 | 로컬 파일 서버 | `node motion/youtube/serve.mjs` (켜 둔 채로) | `motion/`을 127.0.0.1:8765에 읽기 전용으로. 스튜디오·유튜브 시청 페이지만 허용 |
| 1 | 영상 내려받기 | `gh release download youtube-v1 -p 'film-<code>.mp4' -D motion/out/release` | 약 0.9 GB |
| 2 | 비공개 업로드 | `studio-upload.js` → `__osbChain(['<code>', …])` (업로드 창 `…/videos/upload?d=ud`) | 제목·설명(챕터)·태그·썸네일 A·아동용 아님·AI 아님·알림 끔(한국어만 켬)·동영상 언어 |
| 3 | 썸네일 A/B + 공개 | `studio-publish.js` → `__osbPublish('<code>', '<id>')` | **처리가 끝난 뒤** 편집 페이지에서(업로드 창에서는 A/B 버튼이 반응 안 함) |
| 3b | A/B를 돌린 영상의 썸네일을 한 장으로 | `studio-publish.js` → `__osbThumb('<id>', '<원하는 그림>', '<다른 그림>')` → 1분 뒤 `__osbThumbKeep('<id>')` | 테스트를 한 번 돌린 영상은 중지해도 한 장 바꾸기가 막힘(Studio 저장 실패·API 403). 새 테스트가 지난 보고서를 지우니 관리자에게 먼저 묻기 |
| 3c | 최종 화면 | 스튜디오 → 엔딩 화면 연필 (도우미 없음, 직접) | 가로: 틀 "동영상 2개"(양옆) + 요소 구독을 아래 가운데로 끌기(겹치면 경고). **세로는 요소 2개까지**, 가로판에서 "동영상에서 가져오기"는 비율이 달라 안 됨 — 요소 2개를 직접 넣고 위 글 아래로 내림. 같은 제목 가로·세로 카드는 DOM에서 id로 구분(`outerHTML`에 영상 id) |
| 4b | 이미 단 고정 댓글 한 줄 바꾸기 | `yt-api.mjs pin-line <id> <머리말> "<줄>" [--dry]` | 머리말로 시작하는 줄을 바꾸거나(없으면 맨 앞에) — 고정은 그대로. 허브 "▶ 새 영상:"·노래 "📺 이 노래가 나온 영상" |
| 4 | 고정 댓글 | `studio-comment.js` → `__osbCommentPrep` → 메뉴 실제 클릭 → `__osbMenuItems` → 고정/수정 (시청 페이지, 파일 머리말 순서대로) | 사이트 FAQ 제목(`faq.h`, 이미 검토된 번역) + 그 언어 첫 페이지 `#faq` |
| 5 | 사이트 버튼 | `index.html`의 `FILM_YT`에 공개 id 추가 → 빌드 → 배포 | 첫 화면 영상 버튼이 유튜브로 감 |
| 6 | 설명 링크만 고칠 때 | `studio-describe.js` → `__osbDescribe(id, '<code>', n?)` | 링크 줄만 바꾸고, 쇼츠는 예약 시각·관련 영상이 그대로인지 다시 읽어 확인 |
| 7 | 쇼츠 예약 | `studio-shorts.js` (`__osbShort`, `__pickTime`) | 예약 시간은 **목록에서 골라야** 함(입력하면 0시로 저장됨) |
| 8 | 언어 재생목록 | `studio-playlist.js` → `__osbPlaylist` + `__plShorts` (파일 머리말 순서대로) | 쇼츠 21편을 예약한 뒤 한 번에: 가로 영상 → 쇼츠 1~21(게시일 오래된순). id는 `uploaded.json` `playlists`. 채널 홈 탭(켜 둠)의 "생성된 재생목록"에 자동으로 뜸 |

| 10 | 다른 언어 오디오 트랙(국제판, `films/README.md` 4절) | **도우미 `motion/youtube/studio-audio.js`** (`__osbAudio([[lang, 파일]…])` — 먼저 채널에 오디오 칸이 있는지 본다). **오디오 칸은 "언어" 페이지(열: 언어·오디오·자막·제목 및 설명·썸네일)에만 있다 — "동영상 자막" 페이지(자막·제목 및 설명뿐)면 그 채널에 고급 기능이 없는 것: 설정 → 채널 → 기능 사용 자격 → 중급(전화 인증)·고급(영상 인증·신분증·채널 기록), 채널 소유자만(2026-11-16 국제 채널이 이 상태)**. 순서: 스튜디오 `…/video/<id>/translations` → 언어 줄 클릭 → 오디오 "추가" → "파일 선택" 대신 `ytgn-audio-upload-dialog input#audio-file-loader`에 파일을 넣고(로컬 서버에서 blob → DataTransfer → `change`) "게시" → "업데이트". 언어별 썸네일은 같은 창의 `input#file-loader` | 파일 창이 뜨지 않게 먼저 `HTMLInputElement.prototype.click`을 가로챈다. 도우미 스크립트는 스튜디오 CSP 때문에 eval이 안 돼서 `trustedTypes.createPolicy` + nonce 붙인 `<script>`로 넣는다. 오디오 트랙은 API가 없다. 쇼츠는 언어별 썸네일이 없다 |
| 11 | 자동 자막 지우기 | `node motion/youtube/yt-api.mjs asr-off <id…> [--dry]` (국제 채널은 `YT_AS=GLOBAL`) | **직접 올린 자막이 있는 언어의 자동 자막은 지운다**(관리자 결정 2026-11-01 — 정확한 자막만 보이게). 자막을 올린 직후 실행. 스튜디오 새 '언어' 화면엔 자동 자막 메뉴가 없어 API로만 가능, 되돌릴 수 없음(다른 언어로 잘못 들은 자동 자막은 이 명령이 건드리지 않음) |
| 12 | 자막 여러 언어(할당량 없이) | 스튜디오 `…/video/<id>/translations`에 `motion/youtube/studio-caption.js`를 넣고(10번과 같은 방법) `__osbCaptions([[lang, '로컬 서버 경로'], …])` — 시작만 하고 결과(`window.__osbCapResult`)는 다음 호출에서 기다린다 | 브라우저 도구의 자바스크립트 호출은 45초에 끊긴다(한 언어 약 15초). 이미 게시된 언어는 건너뛴다 — **고친 파일로 바꾸려면** API `caption-file … --replace`(450점) |
| 13 | 공개 전환 · 영상 삭제 | `yt-api.mjs privacy public <id…>` · `yt-api.mjs delete <id…>`(먼저 목록만 보여 주고 `--yes`로 지움) | 둘 다 관리자 OK가 있어야 한다. 삭제는 되돌릴 수 없다 |
| 14 | 스튜디오 채널 바꾸기 · 영상 고르기 | 채널: `studio.youtube.com/channel/<채널 id>`로 가면 그 채널로 바뀐다(국제 UCOI5LbYpQGgHkcbMEStvnlw, 한국어 UCtCcbrM2mCgfhSryo4SWxzg) — 일이 끝나면 한국어 채널로 되돌린다. 최종 화면의 '특정 동영상 선택'에서 '내 동영상 검색'이 아무것도 못 찾으면 **'다른 채널의 동영상 검색' 칸에 영상 주소**를 넣으면 나온다 | 2026-11-01 국제 채널은 '내 동영상 검색'이 영상을 하나도 못 찾았다(색인 지연). 쇼츠 '관련 동영상' 창에는 주소 칸이 없어 기다려야 한다. 이 화면들은 글자 입력(type)이 안 먹을 때가 있다 — `input.value` + `input` 이벤트로 넣는다 |
| 9 | 자막(검색용) | `node motion/youtube/yt-api.mjs captions [<code>…]` (YouTube Data API) | 화면에 박힌 글자는 검색이 못 읽음 → 그 언어 `film-h.srt`를 그 언어 영상에. 말소리가 없는 음악판에도 자동 자막이 생길 수 있다(국제 영어 14분 MFH3Hj4V6KA에 en(auto), API 11/12 — 지울지는 관리자 확인 대기, `LANGUAGES.md` 7절 1). 올린 뒤 11단계(`asr-off`) 대상인지 본다. 스튜디오 화면의 수동 업로드는 스크립트로 넣은 파일을 거부함(2026-10-23) |

**YouTube Data API (한 번만)**: Google Cloud 프로젝트 **`one-scroll-bible`**(jungrok5 계정, 2026-10-23 생성 — YouTube Data API v3·
YouTube Analytics API 사용, OAuth 앱 "one-scroll-bible tools" 외부·**프로덕션**(테스트 중이면 인증이 7일마다 만료), 홈페이지·
처리방침 `/privacy.html`·승인 도메인 one-scroll-bible.com, 테스트 사용자 = 채널 소유 계정 · 관리자 계정 — 계정 주소는 공개 저장소에 적지 않는다)에서 남은 것은 관리자가 직접:
사용자 인증 정보 → OAuth 클라이언트 ID(데스크톱 앱) JSON 내려받기 → `node motion/youtube/yt-auth.mjs <그 JSON>` →
**채널 소유 계정**(관리자가 아는 그 구글 계정)으로 허용("확인되지 않은 앱" 화면이 나오면 고급 → 이동 — 우리 앱이 맞음). 값은 이 컴퓨터 사용자 환경 변수에만 저장되고 화면·채팅에 나오지 않는다
(JSON은 저장소 밖에 두거나 지운다 — `.gitignore`가 `client_secret*.json`을 막음). 확인: `node motion/youtube/yt-api.mjs whoami`.

**쇼츠 시작 규칙** (`motion/youtube/shorts-open.json`, 2026-10-23 리뷰): 장면은 검은 화면에서 약 1.2초 동안 밝아지고 부활 장면은 첫 4.7초가
거의 무음이라, 쇼츠는 장면 안 1초(십자가 0초, 부활 4초) 지점부터 시작하고 소리에 리미터(-1.5 dBFS)를 건다. `assemble.py --shorts`가 새로
만들 때 적용하고, 이미 만든 쇼츠는 `node motion/youtube/shorts-retrim.mjs <code…> [--upload]`로 다시 자른다(업로드 전인 것만).
1물결(ko·en·es·pt-BR)은 예전 시작으로 이미 예약돼 있어 그대로 두고, 첫 주 수치를 2물결과 비교한다.

### 공개 정책 — 4개 언어씩 "물결" (2026-10-23 관리자 승인)
번역은 계속 늘지만 한 번에 다 할 수 없으므로 같은 순서를 반복한다.

| 순서 | 할 일 |
|---|---|
| 1 | 4개 언어를 함께 번역·원어민 검토(품질 기준 통과한 언어만) — GitHub 렌더가 4개를 약 35분에 함께 처리 |
| 2 | 같은 날: 사이트 영상 페이지·버튼 + 유튜브 가로 영상 공개(A/B 썸네일, FAQ 고정 댓글, `FILM_YT`) — 쇼츠의 관련 영상이 이 영상이라 먼저 |
| 3 | 다음 날부터 쇼츠 21일: 언어마다 하루 1편, 그 나라 저녁 시간, 장면 순서. 21편을 한 번에 예약 + 언어 재생목록(8단계) |
| 4 | 7일째 점검: 쇼츠 "본 비율 대 넘긴 비율", 가로 영상 시청 지속률 → 제목·훅을 다음 물결 전에 고침 |

- **겹치기**: 쇼츠는 동시에 최대 두 물결(하루 8편). 새 물결은 앞 물결이 7일 치 자료를 쌓은 뒤 시작.
- **알림**: 구독자 알림은 한국어 영상만 켬(구독자 대부분이 한국어 시청자).
- **주일 공개 없음**(2026-11-01 관리자 결정): 한국어 채널·인스타그램·스레드는 일요일(한국 시간)에 공개되는 예약을 만들지 않는다 — 연재는 주일을
  건너뛰어 월요일로 잇는다. 이미 잡힌 예약은 유튜브 `node motion/youtube/ko-skip-sundays.mjs <n> <새 날짜>`(편당 50점), 인스타는
  Business Suite → 콘텐츠 → 예약됨 → 행의 ⋯ → Manage post → Reschedule post, 스레드는 만들기 → 임시 저장본 → 글의 ⋯ → 일정 수정 → 날짜 → 업데이트.
- **A/B 결과**: 2주 뒤 이긴 썸네일 그림을 다음 물결부터 기본(A)으로.
- **순서**: 화자 수 × 유튜브 사용률 × 기독교 인구로 정하되, 원어민 검토 통과가 먼저.
- **일정(2026-11-13 기준, 처음 계획은 10-23)**: 1물결 ko·en·es·pt-BR 10-24 시작 — en·es·pt-BR은 11-13에 끝, **한국어는 주일
  건너뛰기로 11-16에 끝**(9 = 11/2 … 21 = 11/16, `shorts.ko.dates`) · 2물결 id·fr·de·ru 10-31 → 11-20(84편 예약) · 3물결 zh-Hans·zh-Hant·ja·ar
  11-14 → 12-04(84편 예약, 재생목록·관련 영상은 기록이 엇갈림) · 4물결 hi·vi·th·tl 11-21 → 12-11(11/12 확인 때 hi 1~17편만 예약 — 나머지는
  하루 업로드 한도로 밀림, 진행은 `global.shorts.<L>.ids`·`global.wave4_pending`) · bn·sw·fa·ta는 14분 영상만 있고 쇼츠 물결에 없음. 14분 가로 영상은 19개 언어 모두 공개됨.
  실제 시작일·시각은 `uploaded.json`의 `global.shorts.<code>.first_day`(한국어는 `shorts.ko.dates`), 현황은 `motion/youtube/LANGUAGES.md` 2절.

### 브라우저와 API 나눠 쓰기 (2026-10-30 확정)
API 심사는 보류(`youtube/API-AUDIT.md`)라서 기본 할당량(하루 10,000점)만 쓴다. 초기화는 미국 태평양 자정 =
**한국 16:00(서머타임 중) / 17:00(11월 첫 일요일 이후)**. 기준: 브라우저로만 되는 일과 점수가 비싼 일은 브라우저, 정보 채우기·예약·확인은 API.

| 일 | 어디서 | 비용·이유 |
|---|---|---|
| 영상·쇼츠 업로드 | 스튜디오 — 페이지 안 자동 반복(파일만 올리고 `#ytcp-uploads-dialog-close-button`으로 닫기, 알림 끔, 아동용 아님) | API는 1,600점 + 심사 전이라 비공개로 잠김 |
| 업로드 기록 | API `global-move.mjs record-from-files <L…>` (파일 이름으로 찾음) | 50편당 2점. 브라우저 기록보다 정확(중복 업로드도 잡음) |
| 제목·설명·태그·언어 + 공개 예약 | API `schedule-shorts <L> <첫날> <현지 HH:MM> <UTC 오프셋>` | 편당 50점. 다시 돌려도 끝난 것은 건너뜀 |
| 재생목록 추가 | 스튜디오 콘텐츠 목록 → 여러 편 선택 → 수정 → 재생목록 (일괄) | API로는 편당 50점(한 물결 4,200점) — 브라우저 몇 번 클릭이 훨씬 쌈 |
| 관련 동영상·댓글 고정·A/B 썸네일 | 스튜디오 | API에 기능 없음 |
| 다음 편 댓글 달기 | API (`ko-next-comment.mjs`) | 하루 1개 50점 |
| 상태 확인 | API `check <id…>`, `recent`, `status` | 1점 |

- **예산**: 한 물결(84편) 예약 = 4,200점 → 하루 안에 끝난다. 큰 일괄 작업은 초기화 직후에 시작하고, 매일 댓글·확인용으로 1,000점은 남긴다.
- 할당량에 걸리면(403 quota) 멈추고 다음 초기화 뒤 같은 명령을 다시 돌린다 — `schedule-shorts`는 이미 된 편을 건너뛴다.
- 브라우저 작업은 화면 확인마다 토큰이 들므로, 한 편씩 창을 여는 대신 페이지 안 자동 반복 + 결과 요약만 읽는다.

### 댓글 관리 (2026-11-01 관리자 결정)
**좋아요와 하트는 무게가 다르다.** 좋아요는 누가 눌렀는지 안 보이는 반응 신호라 거의 다 눌러도 된다. 하트는 "크리에이터가 하트를 누름"과
채널 아이콘이 공개로 붙어, 시청자(55+·성경을 잘 모르는 분이 대부분)에게 **채널이 동의한다는 표시**로 읽힌다.

| 댓글 | 반응 |
|---|---|
| 감사·은혜받음·"이해가 쉽다"·짧은 간증·말씀 인용 | 좋아요 + 하트 |
| 진지한 질문·의문(예: "창세기는 수메르 신화를 베꼈다") | 좋아요. 하트는 선택 |
| 영상과 무관한 긴 교리 주장·종말 시나리오·붙여넣기형 글, 사이트 관점(복음주의·개혁주의 구속사)과 다른 가르침 | **하트 없음**(눌렀으면 빼기), 답하지 않고 그냥 둠 — 반박하면 토론장이 된다 |
| 같은 사람의 반복 도배, 링크·다른 단체 포교, 욕설·조롱, 스팸 | **사용자 숨기기 제안**(스튜디오 → 댓글 → ⋮ → "채널에서 사용자 숨기기": 본인은 모르고 다른 사람에게만 안 보임). 관리자 OK 뒤에도 **이 방법으로** — API의 검토 보류(heldForReview)는 다른 것(2026-11-07 관리자 지적). 보류함의 댓글은 받은편지함 상태 필터 "보류됨"에서 |

- **답글은 아직 달지 않는다**(관리자 결정). 답글 초안도 만들지 않는다.
- **좋아요·하트는 에이전트가 직접 누른다**(2026-11-01 관리자 결정) — 위 표 기준으로, 한국어 채널 신원(`channel_switcher`)에서 실제 클릭.
  **숨기기·삭제는 관리자가 직접** 한다 — 에이전트는 그럴 만한 댓글이 보일 때만 알린다.
- 매일(19:12 '다음 편' 댓글 작업 때) **모든 채널·플랫폼의 모든 영상** 새 댓글을 보고, 기준에 맞게 좋아요·하트를 누르고, "누른 것 / 안 누른 것 / 숨기기·삭제 제안(이유)"을 한두 줄 보고한다.
  관리자 개인 계정(@jungrok5)의 댓글은 분류에서 뺀다.
  - 한국어 유튜브: `node motion/youtube/yt-api.mjs comments`(읽기만, 2~4점. 기본은 지난 26시간 — 매일 작업은 **마지막으로 실제 확인한 때부터** 본다: `motion/youtube/comments-since.mjs`, 2026-12-24)
  - 국제 유튜브: 같은 명령에 `YT_AS=GLOBAL`(사용자 환경 변수 `YT_REFRESH_TOKEN_GLOBAL`)
  - 인스타그램: instagram.com(브라우저)에서 최근 릴스의 댓글. Business Suite 받은편지함은 "Confirm access"(관리자 설정)를 해야 보여서 쓰지 않는다
  - 스레드: threads.com(브라우저) 활동 → 답글

**함정 (겪은 것만)**
- '관련 동영상' 선택 창이 비어 있으면: 편집 페이지를 주소(`/video/<id>/edit`)로 바로 열었기 때문이다 — 채널 정보가 없어 목록을
  못 불러온다(2026-10-30, 반나절 막힘). 채널 콘텐츠(`/channel/<채널>/videos/short`)를 연 뒤 `history.pushState`로 편집 페이지로
  가면 목록이 나온다. 목록은 최근 순이라 본편은 검색창에 제목을 넣어 찾는다.
- 업로드 직후 채널 업로드 목록(API)에 늦게 잡히는 영상이 있다 — "빠졌다"고 다시 올리기 전에 몇 분 뒤 다시 확인(프랑스어 14편 중복, 2026-10-30).
- 업로드 창의 `#close-button`은 닫히지 않는다(2026-10-30) — 같은 창에 다음 파일을 넣어도 무시되고 기록만 앞 편 ID로 반복됐다.
  닫기는 `#ytcp-uploads-dialog-close-button`, 다음 편 전에 '파일 선택' 버튼이 다시 보이는지 확인하고, ID가 겹치면 멈춘다.
- 탭에 남은 예전 매니페스트를 쓰면 안 된다 — 2026-10-23 한국어 공개 영상 설명에 `…: undefined`가 1~2분 저장됐다. 도우미는 매번
  `cache: 'no-store'`로 새로 받고, 값이 비면 저장하지 않는다. `includes(undefined)`는 검사가 아니다(문자열 "undefined"와 맞음).
- 유튜브 시청 페이지의 댓글 메뉴(⋮)와 고정 확인 버튼은 **스크립트 클릭에 반응하지 않을 때가 많다** — 위치만 스크립트로 구하고
  실제 클릭을 한다. 글 넣기·저장은 `execCommand('insertText')` + `insertLineBreak` 후 스크립트 클릭으로 된다.
- 저장 확인 전에 다음 영상으로 넘어가면 저장이 사라진다(중국어 간체 1번) — 결과를 읽은 뒤 넘어간다.
- 한국어 링크는 루트(`/`)라서 저장된 언어 선택·브라우저 언어를 따른다 → 유튜브 링크에는 `?lang=ko`를 붙인다(`manifest.mjs`가 함).
- 도우미는 한 번도 저장소 밖(대화·임시 폴더)에만 두지 않는다 — 다음 세션이 다시 만들다 실수한다. `serve.mjs`·`studio-publish.js`가
  그렇게 빠져 있었다(2026-10-23에 저장소로).
- 스튜디오 저장이 "동영상을 저장하지 못했습니다"로 실패하면 **저장을 되풀이하지 않는다** — 5초마다 다시 시도하다 알림 창(alert)을 띄워
  브라우저 도구가 멈춘다. 먼저 XHR을 감싸 `video_manager/metadata_update` 응답을 읽어 어느 항목이 실패했는지 본다(예: `videoStill.success:false`
  = 썸네일). 응답을 보기 전에 원인을 짐작해 관리자에게 넘기지 않는다(2026-12-15 「kingdom」: 본인 확인 문제로 잘못 말함 — 실제는 A/B 뒤 썸네일 잠김).
- 스튜디오 동영상 언어 이름은 한국어 UI 기준(`studio-upload.js`의 `LANG_LABEL`). 새 언어는 거기에 먼저 넣는다.
