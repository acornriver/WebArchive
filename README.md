<a href="https://acornriver.work"><img src="src/app/opengraph-image.jpg" alt="acornriver, 강민혁의 이름과 철의 언어v2 공연 장면" width="100%"></a>

# acornriver 강민혁

미디어 아티스트 강민혁(acornriver)의 작업 아카이브입니다.<br>
사운드 퍼포먼스, 설치, 영상, 음악, 출판을 2021년부터 모아두었습니다.

**[acornriver.work](https://acornriver.work)** · [Instagram](https://instagram.com/acornriver_) · [YouTube](https://youtube.com/@acornriver) · [Blog](https://www.acornriver.net) · [minhyuk@acornriver.work](mailto:minhyuk@acornriver.work)

## 작업

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p17/"><img src="public/media/2a54547f890d9a6f-640.webp" alt="철의 언어v2" width="100%"></a><br>
      <a href="https://acornriver.work/project/p17/"><b>철의 언어v2</b></a><br>
      <sub>사운드 퍼포먼스 · 2026</sub><br><br>
      철판에서 난 소리를 다시 철판에 틀었다.
    </td>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p16/"><img src="public/media/feacf1be11687af4-640.webp" alt="감열 - 소각" width="100%"></a><br>
      <a href="https://acornriver.work/project/p16/"><b>감열 - 소각</b></a><br>
      <sub>인터랙티브 설치 · 2025</sub><br><br>
      이곳은 당신의 디지털 언어가 잠시 머물다 영원히 사라지는 정거장입니다.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p11/"><img src="public/media/237cccec8e518dc9-640.webp" alt="오브메모리오브" width="100%"></a><br>
      <a href="https://acornriver.work/project/p11/"><b>오브메모리오브</b></a><br>
      <sub>인터랙티브 사운드 퍼포먼스 · 2025</sub><br><br>
      손이 떠난 자리, 텅 빈 공간에 그림자와 소리만이 공명할 때
    </td>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p8/"><img src="public/media/8cfa5e7bd6e477ce-640.webp" alt="철의 언어" width="100%"></a><br>
      <a href="https://acornriver.work/project/p8/"><b>철의 언어</b></a><br>
      <sub>설치 · 사운드 퍼포먼스 · 2024</sub><br><br>
      스피커 안에는 울림판이 있었다.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p18/"><img src="public/media/e74254aa0299311d-640.webp" alt="UBITJIJI - 우빛지지" width="100%"></a><br>
      <a href="https://acornriver.work/project/p18/"><b>UBITJIJI - 우빛지지</b></a><br>
      <sub>음악 · 영상 · 2026</sub><br><br>
      utf8 - hexadecimal - decode - french
    </td>
    <td width="50%" valign="top">
      <a href="https://acornriver.work/project/p0/"><img src="public/media/871023bbb701f197-640.webp" alt="파인딩 마이 패스" width="100%"></a><br>
      <a href="https://acornriver.work/project/p0/"><b>파인딩 마이 패스</b></a><br>
      <sub>다큐멘터리 · 2021</sub><br><br>
      고3이 된 민혁은 카메라를 들고 자신의 길을 찾는 영상을 찍기 시작한다.
    </td>
  </tr>
</table>

[전체 작업 보기](https://acornriver.work/#works)

## 사이트에서 해볼 수 있는 것

- **이름 튕기기** 첫 화면의 이름을 누르거나 당기면 현처럼 울립니다.
- **암호문 풀기** [UBITJIJI](https://acornriver.work/project/p18/)의 16진수를 누르면 프랑스어 시가 나옵니다.
- **아카이브 돌리기** 작업 사진을 입체로 돌려보거나 목록으로 볼 수 있습니다.

## 만든 방법

- **화면** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion
- **움직임** Canvas 2D(이름의 파동), WebGL(유리 뒤의 조명)
- **이미지** sharp로 화면 크기별 WebP 생성
- **배포** `main`에 푸시하면 GitHub Actions가 GitHub Pages에 올림

<details>
<summary><b>로컬에서 실행하기</b></summary>

<br>

```bash
npm install
npm run dev      # http://localhost:3000
```

올리기 전에 확인할 때:

```bash
npm run lint
npm run build    # out/ 폴더에 정적 사이트 생성
npm run start    # 만들어진 사이트 열기
```

| 바꿀 것 | 파일 |
|---|---|
| 작업 제목, 연도, 노트 | `src/data/projects.json` |
| 매체, 역할, 장소, 한 줄 소개 | `src/data/work-details.ts` |
| 첫 화면과 주요 작업, 숨길 작업 | `src/lib/works.ts` |
| 이력 | `src/data/cv.json` |
| 원본 이미지 | `public/asset/` (`npm run images`로 변환) |

</details>

---

© 2021–2026 강민혁(acornriver). All rights reserved.<br>
이 저장소의 코드, 이미지, 글, 작품은 허락 없이 사용할 수 없습니다. 공동 작업의 권리는 각 참여 작가에게 있고, 글꼴과 라이브러리는 각자의 라이선스를 따릅니다. 자세한 내용은 [LICENSE](LICENSE)에 있습니다.
