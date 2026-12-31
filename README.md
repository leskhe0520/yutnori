# 윷놀이

등불 켠 대청마루에서 진짜로 구르는 윷가락, 돼지 개 양 소 말이 달리는 말판. 브라우저에서 바로 던지고, 한 번 열면 인터넷 없이도 됩니다.

- 결과를 미리 정하지 않는 던지기: 가락 넷이 떨어지고 부딪혀 멎은 모습을 그대로 읽습니다. 돗자리를 벗어나면 낙
- 상대 다섯, 둘에서 넷까지 겨루기, 잔치 칸(풍덩, 업둥이, 한 번 더)
- 한자리에서 편 먹기(한 편에 여덟 명까지), 주소만 보내 멀리서 함께 두기(두 편이면 여덟 명까지)
- 훈수, 승률 막대, 운과 말 쓰기를 나눠 보여 주는 결과와 복기
- 황소 걸린 윷대회: 여덟이 겨루는 대진표 세 마당(마을, 고을, 한양)
- 강의 열 편, 말 쓰기 문제 300개, 오늘의 세 문제
- 『경도잡지』의 예순네 괘로 보는 새해 윷점
- 배지 23가지, 윷가락 다섯, 말판 셋, 바닥 셋, 기록 옮기기

## 구성

- `docs/index.html`: 완성본. 글꼴과 엔진까지 한 파일입니다. GitHub Pages에서 `docs` 폴더를 고르면 됩니다.
- `engine/throw.c`: 윷가락 물리. 사칙연산과 제곱근만 써서 같은 씨앗이면 어느 기기에서나 똑같이 구릅니다. `engine/build_web.sh`로 WebAssembly를 만듭니다.
- `engine/yut.h`, `engine/train.c`: 규칙과 자가 대국 학습(약 200만 판). `tools/pack_net.py`가 `net.i16`으로 줄입니다.
- `web/rules.js`, `web/brain.js`: 규칙, 판 읽기와 상대 다섯. `web/play.js`: 진행, 결과, 복기. `web/online.js`, `web/net.js`: 멀리서 함께. `web/cup.js`: 윷대회
- `web/scene.js`, `web/animals.js`, `web/skins.js`: 3D 마당, 동물, 말판과 돗자리와 병풍 그림. `web/props.js`: 병풍, 좌등, 달항아리, 다과상. 그림 파일 없이 모두 코드로 그립니다. `web/audio.js`: 소리도 그 자리에서 만듭니다.
- `web/learn.js`, `web/puzzles.json`(`tools/mine.mjs`), `web/fortune.js`, `web/meta.js`: 강의, 문제, 윷점, 기록
- `npm install` 뒤 `python3 build.py`: 합치기 (Python의 fonttools, brotli 필요). 아이콘은 `tools/icons.py`

## 여러 언어

한국어, English, 日本語, 简体中文을 담았습니다. 처음 열면 기기 언어를 따르고(그 밖의 언어는 영어), 설정 맨 위에서 언제든 바꿀 수 있습니다. 두던 판과 강의도 그 자리에서 바뀝니다.

- 글은 `tools/lang/text.txt`(한국어¦영어¦일본어¦중국어)와 `tools/lang/fortune.txt`(윷점 64괘)에 있습니다. 빌드할 때 빠진 글과 어긋난 자리를 찾아 멈춥니다.
- `python3 test/i18n.py` 는 언어마다 모든 화면을 열어 옮기지 않은 글과 넘치는 글을 찾습니다.

## 던지기 확률 (세기마다 4천 번)

| 힘 | 낙 | 도(그중 빽도) | 개 | 걸 | 윷 | 모 |
|---|---|---|---|---|---|---|
| 0.25 | 1.4% | 14.3 (3.7) | 33.9 | 35.4 | 14.1 | 2.3 |
| 0.50 | 3.8% | 14.3 (4.0) | 35.0 | 34.6 | 13.1 | 3.0 |
| 1.00 | 35.5% | 19.3 (4.5) | 35.3 | 31.6 | 11.3 | 2.6 |

## 시험

- `gcc -O3 -march=native -DTEST engine/throw.c -o th -lm && ./th 4000`: 확률
- `node test/luck.mjs`: 예측한 승률이 실제와 맞는지, 운의 평균이 0인지. `node test/levels.mjs`: 상대마다 실력
- `test/parity.c`, `test/parity.mjs`: C와 화면의 규칙이 같은지
- `python3 test/ui.py`: 모든 방식을 끝까지 두기. `python3 test/sizes.py`: 화면 크기 20가지
- `node test/fake_broker.cjs`를 띄우고 `python3 test/net.py`: 세 대가 함께 두기, 방장 이탈, 새로 고침. `python3 test/cup.py`: 윷대회 우승과 탈락

## 팔기 전에

함께 두기는 공개 중계 서버를 빌려 씁니다. 많은 사람이 쓰는 서비스라면 자체 서버로 바꾸세요(`web/net.js`의 `BROKERS`, `RELAYS`, `ICE`). 방장의 기기가 판을 맡으므로 돈이 걸린 승부에는 맞지 않습니다.

MIT 라이선스. 쓰인 것들의 라이선스는 `vendor/LICENSES.txt`에 있습니다.
