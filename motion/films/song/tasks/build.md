# 10. 한 번·1시간·쇼츠
- `node motion/films/song/build.mjs {film} single` → <work>.mp4 (가사 자막 구움, 폰트 BinsonSerif-600, 장면 xfade)
- `… loop [분]` → <work>-60min.mp4 (한 번 영상을 이어 붙임, CRF 24)
- `… shorts` (또는 `short <이름>`) → <work>-short-<이름>.mp4 (세로, 가사 아래 어두운 띠, lyric_y 1430)
- 만든 뒤 프레임 몇 장(가사가 밝은 배경 위에서도 읽히는지)을 직접 본다. 쇼츠는 관리자에게 바로 보낸다(SendUserFile).
- 가사 크기 = 본편 글자 배율(「kingdom」 #255): 가로 58×1.15 = 67 · 세로 80×1.10 = 88 (song.json `mv.lyric_scale {h, v}`). 화면 폭을 넘는 줄은 가운데 띄어쓰기에서 두 줄.
- 미리 보기: 줄은 한 박 먼저 나오는데, 앞 줄을 아직 부르는 중이면 그동안 아래에 작고 흐리게(Next 스타일) 있다가 앞 줄이 끝나면 제자리로 — 노래방처럼 다음 줄을 미리 읽게.
