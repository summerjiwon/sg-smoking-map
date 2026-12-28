# 싱가포르 흡연구역 지도

`public/`이 그대로 배포되는 정적 웹앱입니다. 빌드 과정과 외부 지도 서버가 필요 없습니다. 방문자 제보만 Supabase 데이터베이스를 씁니다.

- 로컬 실행: `cd public && python3 -m http.server 8000`
- 배포: `public/` 폴더를 HTTPS 정적 호스팅에 올립니다. "내 위치"는 HTTPS에서만 동작합니다.

## 방문자 제보
- Supabase 프로젝트 `sg-smoking-map`(싱가포르 리전)의 `reports` 테이블에 저장됩니다. 구조는 `supabase/migrations/`에 있습니다.
- 새 제보는 `pending`입니다. Table Editor에서 `status`를 `approved`로 바꾸면 지도에 나오고, `rejected`나 `pending`이면 나오지 않습니다.
- `kind`가 `place`면 새 장소, `problem`이면 기존 장소에 대한 신고입니다. `problem`은 승인해도 지도가 바뀌지 않으니 `spot_id`를 보고 데이터를 직접 고칩니다.
- `zone`은 앱이 그 지점을 어떤 금연구역으로 판단했는지입니다(`orchard`, `park`, `building` 등). `map_url`을 열면 위치를 볼 수 있습니다.
- `public/app.js`의 키는 공개용입니다. 방문자는 제보 보내기와 승인된 장소 읽기만 할 수 있습니다. 비밀 키(`sb_secret_`, `service_role`)는 절대 `public/`에 넣지 마세요.
- 제보 횟수 제한은 없습니다. 필요해지면 `20261228000358_reports.sql`에 있는 제한을 다시 넣을 수 있습니다.
- 다른 페이지 안에 끼워 넣은 화면(iframe)에서는 제보 기능이 숨겨집니다.

## 데이터
| 파일 | 내용 | 출처 |
|---|---|---|
| `spots.json` | 오차드 지정 흡연구역 52곳, 창이공항 32곳(터미널별 핀 4개), 야외 주차장 2,314곳, 비공식 1곳 | NEA, HDB (data.gov.sg), 창이공항 홈페이지, OpenStreetMap |
| `zones.json` | 오차드로드 금연구역, NParks 공원 금연구역 | NEA, NParks (data.gov.sg) |
| `bans.json` | 학교, 병원, 경기장, 놀이터, 그 밖의 공원, 저수지 | OpenStreetMap |
| `tiles/` | 0.03도 칸별 건물, 보행로, 지붕 있는 통로, 버스 정류장 | OpenStreetMap, Overture Maps |
| `base.json` `minor.json` `places.json` | 도로, 공원, 역, 동네, 호텔, 쇼핑몰, 한글 지명 | OpenStreetMap, Overture Maps |

야외 주차장은 NEA가 [흡연 허용 장소](https://www.nea.gov.sg/service-and-information/smoking-prohibition/where-you-can-cant-smoke-singapore)로 안내하는 유형입니다(오차드로드 금연구역 제외). 창이공항 목록은 `scripts/changi.json`, 한글 지명은 `scripts/korean_names.json`에서 직접 관리합니다.

## 데이터 갱신
```
pip install shapely pyarrow pyproj
python scripts/fetch_official.py                      # 흡연구역, 금연구역
mkdir -p raw && cd raw && python ../scripts/pull_overture.py divarea infra water landuse land segment place building && cd ..
python scripts/build_basemap.py raw public/data       # 베이스맵
```
비공식 제보 장소는 `scripts/reported.json`에서 관리합니다. 공식 구역과 60m 이내로 겹치면 자동으로 빠집니다.
