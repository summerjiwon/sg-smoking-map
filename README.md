# 싱가포르 흡연구역 지도

`docs/`이 그대로 배포되는 정적 웹앱입니다. 빌드 과정이 없습니다. 바탕 지도는 OneMap(싱가포르 국토청)이고, 길찾기와 주소 검색은 Supabase 함수를 거쳐 OneMap에 물어봅니다. 방문자 제보도 Supabase에 저장합니다. 모두 무료로 쓰는 범위이고, 결제가 필요한 서비스는 넣지 않습니다.

- 로컬 실행: `cd docs && python3 -m http.server 8000`
- 배포(GitHub Pages): 저장소의 Settings → Pages에서 Source는 `Deploy from a branch`, Branch는 `main`, 폴더는 `/docs`로 저장합니다. 주소는 `https://summerjiwon.github.io/sg-smoking-map/`입니다. 다른 HTTPS 정적 호스팅에 `docs/`를 올려도 됩니다.
- 실시간 위치는 HTTPS에서만 동작합니다. 위치는 기기 안에서만 씁니다. 예외는 두 가지입니다. 길찾기를 쓰면 출발지와 도착지 좌표가 OneMap으로 전달되고, 제보를 보내면 그 지점의 좌표가 저장됩니다.
- 화면이나 데이터를 바꾸면 `docs/sw.js`의 캐시 이름 숫자를 올립니다.

## 바탕 지도 (OneMap)
지도 그림은 `www.onemap.gov.sg/maps/tiles`에서 바로 받습니다. 토큰이 필요 없습니다. 밝은 화면은 `Default`, 어두운 화면은 `Night`, 고해상도 화면은 `_HD` 그림을 씁니다. 그림은 바꾸지 않고 그 위에 우리 표시(흡연구역, 금연구역, 노란 땅, 경로)만 얹습니다. **OneMap 이용 조건에 따라 왼쪽 아래의 로고와 출처 문구를 지우거나 가리면 안 됩니다.**

OneMap은 확대 11부터 있어서 싱가포르 전체를 볼 때는 우리가 만든 지도(`base.json` 등)가 나옵니다. OneMap에 연결되지 않으면 5~10초 안에 우리 지도로 바뀌고, 30초마다 확인해서 연결되면 돌아옵니다(`docs/app.js`의 `useOneMap`).

## 길찾기와 주소 검색
- 화면은 `docs/app.js`의 `directions`와 `on the move` 부분입니다. 도보, 버스·MRT 경로를 보여 주고, 안내를 시작하면 위치를 따라가며 꺾을 곳, 내릴 정류장, 지금 위치의 흡연 규칙을 알려 줍니다. 걷다가 길에서 벗어나면 8초 뒤에 그 구간을 다시 찾습니다.
- OneMap 길찾기에는 3일짜리 접근 토큰이 필요합니다. 토큰은 공개 페이지에 넣지 않고 Supabase의 `private.onemap` 테이블에 둡니다. 이 테이블은 공개 API로 읽을 수 없습니다. 페이지는 `supabase/functions/onemap` 함수에 묻고, 함수가 토큰을 붙여 OneMap에 물어봅니다.
- 토큰은 끝나기 6시간 전부터 함수가 새로 받습니다. 그러려면 Supabase의 Edge Functions → Secrets에 `ONEMAP_EMAIL`과 `ONEMAP_PASSWORD`(OneMap에 가입한 이메일과 비밀번호)가 있어야 합니다. 없으면 토큰이 끝난 뒤 길찾기와 주소 검색만 멈추고 지도는 그대로 나옵니다.
- 함수는 `https://summerjiwon.github.io`와 `http://localhost:8123`에서 온 요청만 받습니다. 주소가 바뀌면 `index.ts`의 `SITES`를 고칩니다. 한 사람이 1분에 40번, 모두 합쳐 1분에 200번까지입니다(OneMap 한도는 250번).
- 좌표는 주소가 아니라 요청 본문으로 보내서 Supabase 접속 기록에 남지 않게 했습니다.
- 버스 시각은 시간표 기준입니다. 실시간 도착 정보는 없습니다. 심야에는 경로가 없을 수 있습니다.
- 무료 Supabase 프로젝트는 7일 동안 아무도 쓰지 않으면 멈춥니다. 대시보드에서 다시 켜면 됩니다. 멈춘 동안에도 지도와 흡연구역은 나옵니다.

## 검색
호텔, 쇼핑몰, 명소를 고르면 그 건물을 파랗게 칠하고 이름표를 붙입니다. `build_basemap.py`가 장소의 위치를 자기 건물 안으로 옮겨 둡니다. 건물을 확신할 수 없는 곳은 원래 지점에 이름표만 나옵니다. 지도는 건물과 앞길이 보이는 약 150m 폭까지 확대합니다(`docs/app.js`의 `close`와 `frame`). 역은 약 420m 폭, 동네는 더 넓게 보여 줍니다(`around`). 한글 호텔 브랜드 이름은 `docs/app.js`의 `BRANDS`에서 관리합니다. 구글 지도는 링크로만 열고 구글 API는 쓰지 않습니다. 우리 자료에 없는 주소, 건물 이름, 우편번호는 OneMap에서 찾습니다(영문 3자 이상, `findMore`).

역이나 동네를 고르면 한 지점이 아니라 그 동네의 규칙을 알려 줍니다(`townKind`): 오차드로드 금연구역, 공항, 그 밖의 동네(야외에서 대체로 가능). 지도의 별(명소)이나 그릇(푸드센터)을 눌러도 검색한 것과 같습니다.

## 노란 땅
지도를 확대하면(15.5 이상) 야외에서 대체로 피울 수 있는 땅이 노랗게 보입니다. `build_basemap.py`가 땅 전체에서 안 되는 곳을 뺀 모양을 미리 계산해 `tiles/`의 `y`에 넣습니다. 빼는 곳은 금연구역, 공원과 숲, 물가, 공원 연결 산책로, 지붕 있는 통로, 건물과 MRT 출구 둘레 5m, 버스 정류장 둘레 10m(정류장 지붕 길이 포함), 공사장, 군부대, 골프장, 사원, 공항, 수영장, 그리고 차도입니다. 차도는 육상교통청의 차선 자료로 계산합니다. 버스 정류장은 공식 자료의 위치를 쓰고, OpenStreetMap의 위치가 8m 넘게 다르면 그 자리도 뺍니다. 건물 출입구와 창문 위치, 사유지 규칙은 알 수 없으니 앱에도 틀릴 수 있다고 적었습니다.

## 허용 근거 화면
야외 주차장 상세와 "표시된 금연구역 밖" 판정에서 열립니다. NEA 안내문 원문(영어, 2026년 12월 28일 확인), 주차장의 HDB 등록 정보, 현재 좌표·오차·시각을 보여 줍니다. 금연구역 안이거나 그 주차장에서 150m 넘게 떨어져 있으면 근거가 되지 않는다고 표시합니다. **벌금을 막아 준다는 보장은 없습니다.** NEA 안내문이 바뀌면 `docs/app.js`의 `SAYS`와 `NEA_READ`를 고칩니다.

## 방문자 제보
- Supabase 프로젝트 `sg-smoking-map`(싱가포르 리전)의 `reports` 테이블에 저장됩니다. 구조는 `supabase/migrations/`에 있습니다.
- 새 제보는 `pending`입니다. Table Editor에서 `status`를 `approved`로 바꾸면 지도에 나오고, `rejected`나 `pending`이면 나오지 않습니다.
- `kind`가 `place`면 새 장소, `problem`이면 기존 장소에 대한 신고입니다. `problem`은 승인해도 지도가 바뀌지 않으니 `spot_id`를 보고 데이터를 직접 고칩니다.
- `zone`은 앱이 그 지점을 어떤 금연구역으로 판단했는지입니다(`orchard`, `park`, `building` 등). `map_url`을 열면 위치를 볼 수 있습니다.
- `docs/app.js`의 키는 공개용입니다. 방문자는 제보 보내기와 승인된 장소 읽기만 할 수 있습니다. 비밀 키(`sb_secret_`, `service_role`)는 절대 `docs/`에 넣지 마세요.
- 제보 횟수 제한은 없습니다. 필요해지면 `20261228000358_reports.sql`에 있는 제한을 다시 넣을 수 있습니다.
- 다른 페이지 안에 끼워 넣은 화면(iframe)에서는 제보 기능이 숨겨집니다.

## 데이터
| 파일 | 내용 | 출처 |
|---|---|---|
| `spots.json` | 지정 흡연구역 127곳: 오차드 52, 창이공항 32(터미널별 핀 4개), 공원 28(공원별 핀 12개), 센토사 9, 난양공대 6. 비공식 41곳. 야외 주차장 2,311곳(처음에는 꺼져 있음) | NEA, HDB (data.gov.sg), 창이공항, NParks, 센토사, NTU 홈페이지, OpenStreetMap |
| `zones.json` | 오차드로드 금연구역, NParks 공원 금연구역 | NEA, NParks (data.gov.sg) |
| `bans.json` | 공원 연결 산책로(park connector) 130개 노선, 금연 해변 10곳, 저수지와 하천, 학교(둘레 5m 포함), 병원, 경기장, 놀이터, 그 밖의 공원, 버스·페리 터미널, 주유소 173곳(반경 30m) | NParks, 국토청 국가지도(data.gov.sg), NEA 2022년 목록, OpenStreetMap, Overture Maps |
| `tiles/` | 0.03도 칸별 건물, 보행로, 지붕 있는 통로, 버스 정류장(정류장 번호와 노선 번호), 편의점과 마트 체인 952곳, MRT 출구, 노란 땅 | OpenStreetMap(노선 번호 포함), Overture Maps(가게는 Foursquare, Meta, AllThePlaces 자료), LTA 정류장·출구·차선(data.gov.sg), 국토청 국가지도(data.gov.sg) |
| `base.json` `minor.json` `places.json` | 도로, 공원, 역(노선 번호 포함), 동네, 호텔, 쇼핑몰, 푸드센터 123곳, 명소, 한글 지명 | OpenStreetMap, Overture Maps, NEA (data.gov.sg), OneMap(역 번호) |

학교와 병원 가운데 자료에 부지 경계가 없는 곳(KK 병원, 래플스 병원, 파러파크 병원, NAFA 등)은 건물 둘레 15m를 부지로 보고 표시했습니다. 상가 안의 작은 유치원이나 사설 학원은 건물 규칙(둘레 5m)만 적용됩니다.

야외 주차장은 NEA가 [흡연 허용 장소](https://www.nea.gov.sg/service-and-information/smoking-prohibition/where-you-can-cant-smoke-singapore)로 안내하는 유형입니다(오차드로드 금연구역 제외). 
공원, 센토사, 난양공대 목록(`scripts/areas.json`)은 공식 자료에 좌표가 없습니다. 핀은 설명에 나온 건물이나 공원에 찍은 대략적인 위치이고, 앱에도 그렇게 표시합니다. 정확한 자리를 확인하면 좌표를 고치세요. 공원별 개수는 NEA의 2022년 목록입니다.

공식 흡연구역이 적은 것은 자료가 빠져서만은 아닙니다. 오차드로드, 공항, 공원, 해변, 대학처럼 야외까지 금연인 곳에만 지정 흡연구역이 필요하고, 다른 동네는 지붕 없는 야외가 대체로 허용됩니다. 푸드센터와 커피숍의 흡연 코너는 2017년 6월부터 새로 허가하지 않아 2026년 4월에 290곳도 남지 않았고([NEA](https://www.nea.gov.sg/media/replies-to-readers-letters/smoking-corners-at-hawker-centres-and-coffeeshops-will-continue-to-decrease)), 목록은 공개되어 있지 않습니다. 빠진 곳은 방문자 제보로 채웁니다.

`scripts/osm_smoking.json`은 2026년 12월 OpenStreetMap에서 뽑은 비공식 장소입니다. `y`는 그 정보가 등록된 해입니다(2014는 2014년 이전). 앱이 이 연도를 함께 보여 줍니다. `scripts/abc_waters.json`은 NEA 금연 목록에 이름만 있는 하천 구간 가운데 지도에서 빠져 있던 곳입니다.

창이공항 목록은 `scripts/changi.json`, 한글 지명은 `scripts/korean_names.json`, 역 번호(NS21 등)는 `scripts/mrt_codes.json`에서 직접 관리합니다. 새 역이 열리면 여기에 더합니다. 2026년 12월 26일에 연 베독 사우스, 숭게이 베독, 시린 역까지 들어 있습니다.

## 데이터 갱신
```
pip install shapely pyarrow pyproj
python scripts/pull_osm_smoking.py                   # 선택: 비공식 장소
python scripts/fetch_official.py                      # 흡연구역, 금연구역
mkdir -p raw && cd raw && python ../scripts/pull_overture.py divarea infra water landuse land segment place building && cd ..
python scripts/build_basemap.py raw docs/data       # 베이스맵, 노란 땅
```
마지막 단계는 정부 자료를 직접 내려받습니다. 차선 자료가 약 290MB라 몇 분 걸릴 수 있습니다.

주유소는 NEA 금연 목록에 있는 곳이 아니라 화재 위험 때문에 넣은 경고입니다.

편의점과 마트는 큰 체인만 넣습니다(`build_basemap.py`의 `CHAINS`). 식당과 개인 가게는 이미 없어진 곳이 자료에 많이 남아 있어 뺐습니다.

비공식 제보 장소는 `scripts/reported.json`에서 관리합니다. 더블트리 로버트슨키 호텔의 흡연구역은 검색 결과에 인용된 호텔 안내를 근거로 했고, 자리는 확인하지 못했습니다. 테카 센터는 재개장 때 흡연 지점을 만들었다는 2023년 10월 기사가, 마리나베이 샌즈 타워 1 뒤편은 방문 후기가 근거입니다. 공식 구역과 60m 이내로 겹치면 자동으로 빠집니다. `approx` 숫자는 앱이 보여 주는 설명의 번호입니다(`docs/app.js`의 `approx`).
