<p align="center">
  <img src="assets/portfolio-header.svg" alt="김유리 개발 포트폴리오: Backend, Data, React, Flutter" width="100%" />
</p>

<p align="center">
  <a href="projects/cdss-backend.md">DUGN 백엔드</a> ·
  <a href="projects/coronary-web-react.md">ANGIO XAI</a> ·
  <a href="projects/macgyver-flutter.md">VENA</a>
</p>

## 안녕하세요, 김유리입니다

의료 데이터를 다루는 팀 프로젝트에서 **백엔드 업무 규칙과 데이터 연결**, 그리고 **의료진이 사용하는 웹·모바일 화면**을 개발했습니다. 이 포트폴리오는 **제가 맡은 기능과 해결한 문제**를 중심으로 정리했습니다.

## 포트폴리오

[GitHub Pages에서 포트폴리오 한 페이지로 보기](https://kimyuri420.github.io/cdss-portfolio/)
홈에서 대표 프로젝트 세 가지와 제 역할을 훑어볼 수 있습니다. 상세 페이지에서 시연 영상과 ANGIO XAI 뷰어를 바로 볼 수 있습니다.

| Backend · API | Medical Data | Web · Mobile |
| --- | --- | --- |
| 예약 슬롯과 충돌 검사, 서명 후 결과 공개, 의료진 업무 API | DICOM 저장소 연동, CT·분할 마스크 좌표 정렬, 3D 데이터 제공 | React 의료진 대시보드·영상 뷰어, Flutter 의료진 업무 화면 |

## 프로젝트

### 01 · DUGN — 심혈관 진료 의사결정 지원 시스템

**제 역할:** 백엔드 전담 · Django REST API · 의료영상 연동과 3D 데이터 처리

`Python` `Django REST Framework` `PostgreSQL` `Orthanc` `RustFS`

팀은 심혈관 위험도, 관상동맥 조영영상의 협착 분석, CT의 석회화 분석을 한 진료 흐름으로 연결했습니다.

- Orthanc의 DICOM 원본과 RustFS의 분석 결과·3D 파일을 PostgreSQL 검사 기록과 연결해 의료진 화면에서 함께 조회할 수 있게 했습니다.
- CT와 분할 마스크의 좌표를 맞춰 실제 영상 좌표를 반영한 GLB를 생성하고 의료진 뷰어에 연결했습니다.
- 예약 일정 변경 시 기존 예약과의 충돌을 검사하고, 의료진 서명과 공개 상태에 따라 환자에게 검사 결과를 제공했습니다.

[구현 과정과 문제 해결 자세히 보기 →](projects/cdss-backend.md)

---

### 02 · ANGIO XAI — 관상동맥 협착 판독 지원 웹

**제 역할:** 의료진 대시보드 · 영상 뷰어 제어 · 다크 모드  
`React` `Video UI`

의료진이 환자 ID를 검색하면 의료정보를 카드로 보여주고, 선택한 환자의 영상과 분석 결과를 뷰어에 연결했습니다. 확대·이동 시 영상과 병변 박스의 좌표가 함께 움직이도록 뷰어 구조를 다뤘습니다.

[React 화면과 뷰어 사례 보기 →](projects/coronary-web-react.md)

---

### 03 · VENA — 의료진 모바일 업무 지원 앱

**제 역할:** 의료진 대시보드·환자 조회 · 채팅·협진 · 일정·할 일 · 텍스트·음성 메모  
`Flutter` `Mobile UI`

의료진이 이동 중 환자를 확인하고, 협진 요청과 답변 상태, 일정과 업무 기록을 한 흐름에서 관리하는 화면을 맡았습니다.

[Flutter 업무 화면과 시연 보기 →](projects/macgyver-flutter.md)

---

### 프로젝트를 읽는 기준

ANGIO XAI의 React 웹과 VENA의 Flutter 앱은 관상동맥 협착 탐지 주제의 **각각 다른 의료진용 팀 프로젝트 단계**입니다. DUGN은 이후의 통합 CDSS 프로젝트이며, 이때 제 담당은 백엔드였습니다. 최종 DUGN의 Flutter 앱은 환자용 팀 구현 범위입니다. 각 상세 페이지에는 제 구현 범위와 팀 전체 시연 범위, 발표 자료와 확인 가능한 한계를 구분했습니다.

> 발표 자료와 영상은 공유드라이브 링크이므로 계정별 접근 권한이 필요할 수 있습니다. 이 저장소는 개인 포트폴리오 문서이며 팀 전체 소스의 복제본은 아닙니다.

### 시연 자료

ANGIO XAI 상세에서는 [팀 프로젝트의 React 뷰어](https://github.com/hyunkyung31/React_DL/blob/yuri/src/Components/Main_viewer.jsx)에 구현한 영상 조작과 주석을 정적 페이지에서 체험할 수 있습니다. 예제 `assets/angio-coronary-example.mp4`는 Separham과 Aliakbarzadeh가 [공개 논문](https://doi.org/10.1186/1752-1947-6-12)에 발표한 실제 관상동맥 조영 영상입니다. [Wikimedia Commons 원본](https://commons.wikimedia.org/wiki/File:Anomalous-left-coronary-artery-from-the-pulmonary-artery-presenting-with-aborted-sudden-death-in-an-1752-1947-6-12-S1.ogv)을 [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) 조건에 따라 발췌하고 여백을 제거해 MP4로 변환했습니다. `assets/angio-coronary-example-result.json`의 좌표는 체험용이며 AI 추론이나 논문의 판독 결과가 아닙니다.

MP4·WebM·PNG·JPEG 영상 또는 이미지와 그에 맞는 결과 JSON을 브라우저에서 직접 열 수 있습니다. 파일을 전송하거나 추론 서버를 호출하지 않습니다.

결과 JSON은 예제와 동일한 `version: 1` 구조를 사용합니다. `media`의 파일명·픽셀 크기가 열린 파일과 일치해야 합니다. `findings`의 `x`, `y`, `width`, `height`는 영상 크기에 대한 0~1 상대 좌표입니다. 동영상의 `start`, `end`는 표시 구간을 가리키는 초 단위 값입니다. `heat`는 히트맵으로 표시할 항목에만 `true`로 지정합니다.

VENA 상세의 `assets/vena-demo.mp4`는 팀 앱 시연에서 일정·할 일, 음성 메모, 협진 요청 화면을 발췌한 22초 영상입니다. 영상 속 인물과 환자 정보는 가상이며 음성은 제거했습니다.

DUGN 메인의 `assets/dugn-demo.mp4`는 팀 시연 원본에서 3D 모델 회전과 석회화 표시를 발췌한 12초 무음 영상입니다.

DUGN 상세의 `assets/dugn-team-demo.mp4`에는 의료진 웹 3D 뷰어와 DUR·약품 연동, 환자 앱의 온보딩·간편 로그인·Firebase 본인인증·예약·문진표·메인화면·결과 조회·약국 확인을 담았습니다. 영상 아래에서 원하는 장면으로 이동할 수 있습니다.

메인의 CT 좌표 정렬과 3D 탭에는 [팀 최종 발표 자료](https://drive.google.com/file/d/1jagyOOrqoHlLhwOtsjSue_Fl1Vzs5IBd/view?usp=drivesdk) 10쪽의 3D 렌더링 결과 화면을 넣었습니다.
