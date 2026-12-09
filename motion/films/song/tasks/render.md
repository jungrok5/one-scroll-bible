# 3. 글자 없는 화면
- `node motion/films/song/render.mjs {film} h|v [rNN…]` — film.html을 mvclean.html로 복사해 clean=1(자막·글자 없이)로 renders 구간을 찍는다 →
  motion/out/<work>/<h|v>-rNN.mp4. 본편 출력(film-<ori>.mp4)을 덮지 않는다. 오래 걸리니 백그라운드로.
- 세로는 쇼츠·세로 표지에 쓴다. 이미 있으면 건너뛴다(--force로 다시).
