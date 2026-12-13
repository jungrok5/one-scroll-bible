# 10. 한 번·1시간·쇼츠
- `node motion/films/song/build.mjs {film} single` → <work>.mp4 (가사 자막 구움, 폰트 BinsonSerif-600, 장면 xfade)
- `… loop [분]` → <work>-60min.mp4 (한 번 영상을 이어 붙임, CRF 24)
- `… shorts` (또는 `short <이름>`) → <work>-short-<이름>.mp4 (세로, 가사 아래 어두운 띠, lyric_y 1430)
- 만든 뒤 프레임 몇 장(가사가 밝은 배경 위에서도 읽히는지)을 직접 본다. 쇼츠는 관리자에게 바로 보낸다(SendUserFile).
