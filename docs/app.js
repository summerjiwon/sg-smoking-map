{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('sgsmoke.' + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('sgsmoke.' + k, JSON.stringify(v)); } catch { /* storage off */ } },
};

// ---------- words ----------
const TEXT = {
  ko: {
    title: '싱가포르 흡연구역 지도', gps: '내 위치', gpsBusy: '찾는 중', gpsStop: '실시간 끄기', gpsBack: '내 위치로', live: (a, h) => ` (실시간, 오차 약 ${a}m, ${h} 기준)`, rough: 'GPS 오차가 커서 판정이 틀릴 수 있습니다. 하늘이 트인 곳에서 잠시 기다려 주세요.', dirs: ['북쪽', '북동쪽', '동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽', '북서쪽'], all: '<i>싱가포르 </i>전체', tabNear: '가까운 곳', tabRule: '흡연 규칙', grow: '크게 보기', shrink: '지도 보기',
    search: '역, 동네, 호텔 검색', where: '어디에서 찾을까요?', whereHelp: '지역을 고르거나, 검색하거나, 지도를 누르세요.', gist: '<b>지정 흡연구역에서만 되는 곳은 오차드로드, 공항, 공원, 해변, 대학입니다.</b> 다른 동네는 지붕 없는 야외에서 대체로 피울 수 있습니다.', legend: '지도에 표시',
    kOfficial: '지정 흡연구역', kOpen: '야외 주차장', kReported: '비공식 정보', kBan: '금연구역', kShop: '편의점, 마트', kOut: '야외, 대체로 가능', kExit: 'MRT 출구', mBus: '버스 정류장', mFuel: '주유소', more: '더 보기',
    from: n => `<b>${n}</b>에서 직선거리로 가까운 순서입니다. 지도를 누르면 위치가 바뀝니다.`,
    fromPlace: '아래 목록은 이곳에서 직선거리로 가까운 순서입니다. 지도를 누르면 위치가 바뀝니다.', inPlace: ['이 건물 안은 금연입니다', '출입구에서 5m 이상 떨어진 야외로 나가세요.'], gmap: '구글 지도에서 보기', gshop: '주변 편의점', gfind: '구글 지도에서 찾아보기', wide: '가까운 흡연구역까지 보기',
    walk: m => `도보 약 ${m}분`, directions: '길찾기', photo: '현장 사진', official: '공식 안내', news: '기사 보기', approx: ['', '공식 목록에는 설명만 있고 좌표가 없습니다. 핀은 설명에 나온 건물이나 장소에 찍었으니 근처에서 표지판을 찾으세요.', '공원 안의 정확한 위치는 공개되어 있지 않습니다. 국립공원청은 주차장 근처나 공원 외곽에 있다고 안내합니다. 표지판이 있는 구역에서만 피울 수 있습니다.', '호텔 안내에 야외 흡연구역이 있다고 나옵니다. 정확한 자리는 공개되어 있지 않으니 프런트에 물어보세요. 투숙객 전용일 수 있습니다.',
      '여러 방문 후기가 타워 1 뒤편, 가든스 바이 더 베이 쪽 택시 승강장 근처라고 합니다. 2023년 후기 하나는 1층 구역이 없어지고 57층만 남았다고 합니다. 표지판이 보일 때만 이용하세요.', '2023년 10월 재개장 때 흡연 지점(smoking point)을 새로 만들었다고 현지 언론이 보도했습니다. 정확한 자리는 나오지 않아 핀을 건물에 찍었습니다. 상인에게 smoking point가 어디인지 물어보세요.'], copy: '좌표 복사', copied: '복사했습니다',
    roof: '주차 빌딩의 지붕 없는 옥상층', ground: '야외 지상 주차장', osm: '야외 주차장 (OpenStreetMap)',
    openNote: '환경청이 흡연 허용 장소로 안내하는 유형입니다. 전용 흡연구역은 아니니 지붕 아래와 건물 출입구 5m 이내는 피하고, 금연 표지판이 있으면 따르세요.',
    repNote: '공식 자료에 없는 장소입니다. 지금은 없어졌을 수 있으니 현장 표지판을 꼭 확인하세요.', asOf: y => y < 2015 ? '2014년 이전 정보' : `${y}년 정보`,
    osmNote: { area: '공식 자료가 아니라 OpenStreetMap에 등록된 정보입니다. 없어졌을 수 있으니 현장 표지판을 꼭 확인하세요.', eat: '공식 자료가 아니라 OpenStreetMap에 등록된 정보입니다. 식당 흡연 코너는 2017년부터 새로 허가하지 않아 전국에 290곳도 남지 않았습니다(환경청, 2026년 4월). 바닥의 표시나 표지판이 있을 때만 이용하세요.', hotel: '공식 자료가 아니라 OpenStreetMap에 등록된 정보입니다. 투숙객 전용이거나 없어졌을 수 있으니 프런트에 물어보세요.' }, public: '누구나 이용 가능한 구역', transit: '출국 심사 후 환승 구역',
    far: d => `가장 가까운 지정 흡연구역까지 ${d}입니다.`, farBtn: '흡연이 허용되는 야외 주차장도 보기', proofBtn: '단속 때 보여주기', proofOk: '허용 근거 보기', proofGps: '실시간 위치 켜기',
    proofHelp: `<p><b>이 화면이 벌금을 막아 준다는 보장은 없습니다.</b> 현장 판단은 단속 공무원이 합니다. 위 내용은 NEA 안내문과 공공데이터를 그대로 옮긴 것입니다.</p><p>야외 주차장이어도 이런 곳은 위반입니다: 지붕 아래, 건물 출입구·창문·환기구에서 5m 이내, 버스 정류장에서 5m 이내, 금연 표지판이 있는 곳, 병원·학교·공원 주차장, 오차드로드 금연구역.</p><p>통지를 받았다면 이 화면을 캡처하고, 머리 위가 트인 모습과 주변 표지판, 가장 가까운 출입구까지의 거리가 보이게 사진을 찍어 두세요. 그 자료로 NEA에 문의할 수 있습니다.</p>`,
    tapped: '지도에서 고른 위치', mine: '내 위치', empty: '표시할 장소가 없습니다. 위에서 표시 항목을 켜 주세요.', noHit: '찾은 곳이 없습니다. 영문 이름으로도 검색해 보세요.',
    noGps: '위치를 가져올 수 없습니다. 지도를 누르거나 가까운 역을 검색해 주세요.', abroad: '지금은 싱가포르 밖에 있습니다. 가려는 역이나 동네를 검색해 보세요.', sea: '싱가포르 육지 안쪽을 눌러 주세요.',
    noMap: '이 브라우저에서는 지도를 그릴 수 없습니다. 목록은 그대로 쓸 수 있습니다.', noData: '데이터를 불러오지 못했습니다. 새로고침해 주세요.',
    src: (m, c, r) => `지정 흡연구역 ${m.dsa + m.airport + m.parks + m.sentosa + m.ntu}곳: 오차드로드 ${m.dsa}곳(환경청 NEA, ${m.updated}), 창이공항 ${m.airport}곳, 공원 ${m.parks}곳(NEA 2022년 목록), 센토사 ${m.sentosa}곳, 난양공대 ${m.ntu}곳. 비공식 ${r}곳: OpenStreetMap 등록 장소와 방문자 제보. 야외 주차장 ${c}곳: 주택개발청(HDB) 자료와 OpenStreetMap. 싱가포르 전체의 공식 흡연구역 목록은 공개되어 있지 않아 빠진 곳이 있습니다. 금연구역: NEA, 국립공원청(NParks), OpenStreetMap. 노란 땅은 건물, 금연구역, 공사장 등을 뺀 야외를 계산해서 칠한 것이라 실제와 다를 수 있습니다. 푸드센터: NEA. MRT 출구: 육상교통청(LTA). 편의점과 마트: 큰 체인만 표시하며 문을 닫은 곳이 섞여 있을 수 있습니다(Overture Maps). 정부 자료는 data.gov.sg에서 받았습니다. 현장 표지판을 우선하세요. 정부 기관이 만든 앱이 아닙니다.`,
    tell: '흡연구역 제보하기', tellTap: '제보할 지점을 지도에서 눌러 주세요.', tellZoom: '지도를 확대했습니다. 정확한 지점을 한 번 더 눌러 주세요.', wrong: '정보가 틀려요', fromUser: '방문자 제보',
    repTitle: '흡연구역 제보', probTitle: '틀린 정보 알리기', repAt: { gps: '위치: 지금 내 위치 (파란 점)', tap: '위치: 지도에서 누른 지점 (파란 점)' }, repName: '장소 이름', repNameEg: '예: 라우파삿 동쪽 출입구 옆', repMore: '설명 (선택)', repMoreEg: '찾아가는 방법, 재떨이나 표지판이 있는지', probWhat: '무엇이 틀렸나요?',
    prob: { gone: '흡연 장소가 없어졌어요', banned: '금연 표지판이 있어요', moved: '위치가 달라요', other: '다른 문제예요' }, repWarn: z => `이 지점은 앱에서 "${z}"로 나옵니다. 흡연구역 표지판이 있을 때만 제보해 주세요.`, repPrivacy: '확인한 뒤에 지도에 반영합니다. 이름이나 연락처는 적지 마세요.', send: '보내기', sending: '보내는 중', close: '닫기',
    sent: { ok: '보냈습니다. 고맙습니다. 확인한 뒤에 반영합니다.', bad_text: '장소 이름은 2자에서 60자 사이로 적어 주세요.', bad_place: '싱가포르 안쪽 위치만 제보할 수 있습니다.', fail: '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.' },
    kind: { mrt: 'MRT 역', mall: '쇼핑몰', hotel: '호텔', food: '푸드센터', airport: '공항', area: '지역', spot: '명소', official: '흡연구역', open: '주차장', reported: '비공식' },
    v: { orchard: ['오차드로드 금연구역 안', '길거리에서 피우면 벌금입니다. 아래 지정 흡연구역으로 가세요.'], park: ['공원 금연구역 안', '공원 안 지정 흡연구역으로 가거나 공원 밖으로 나가세요.'], fuel: ['주유소 바로 옆', '불이 날 위험이 있으니 피우지 마세요. 주유소에서 완전히 벗어나세요.'], pcn: ['공원 산책로 위로 보입니다', '공원을 잇는 산책로(park connector)는 금연입니다. 산책로에서 벗어나세요.'], school: ['학교 부지나 그 둘레 5m 안', '학교와 주변 5m는 금연입니다. 대학은 교내 지정 흡연구역에서만 됩니다.'], hospital: ['병원 부지 안', '병원 부지 전체가 금연입니다.'],
      sport: ['경기장 안', '경기장 부지는 금연입니다.'], play: ['놀이터 안', '놀이터와 운동 공간은 금연입니다.'], water: ['저수지나 하천 금연구역 안', '저수지와 정비된 하천 구간(ABC Waters)은 금연입니다.'], beach: ['금연 해변 안', '센토사 해변 3곳을 포함해 해변 10곳이 금연입니다. 근처 지정 흡연구역으로 가세요.'], term: ['버스·페리 터미널 안', '터미널은 부지 전체가 금연입니다.'], building: ['건물 안으로 보입니다', '실내는 금연입니다. 출입구에서 5m 이상 떨어진 야외로 나가세요.'],
      cover: ['지붕 있는 보행로나 육교로 보입니다', '지붕 있는 통로, 육교, 지하보도는 금연입니다.'], bus: ['버스 정류장 5m 이내', '정류장에서 5m 넘게 떨어지세요.'], near: ['건물에서 5m 이내', '상가, 사무실, 공공건물의 출입구와 창문, 환기구에서 5m 이내는 금연입니다. 조금 더 떨어지세요.'], none: ['표시된 금연구역 밖', '지붕 없는 야외는 대체로 가능합니다. 건물 출입구와 버스 정류장 5m 이내, 지붕 있는 통로는 금지입니다.'],
      town: ['이 동네는 야외에서 대체로 피울 수 있습니다', '지붕이 없고, 건물과 버스 정류장에서 5m 넘게 떨어진 곳이면 됩니다. 지도를 확대하면 보이는 노란 땅이 그런 곳입니다. 길가 쓰레기통 중에 재떨이가 달린 것이 많으니 그 옆이 좋습니다.'], airport: ['공항에서는 지정 흡연구역에서만', '터미널마다 있습니다. 아래 목록에서 터미널을 누르면 자세한 위치가 나옵니다.'] }, townRed: '바로 옆 오차드로드 금연구역(붉은 부분)에서는 지정 흡연구역만 됩니다.',
  },
  en: {
    title: 'Singapore Smoking Map', gps: 'Near me', gpsBusy: 'Locating', gpsStop: 'Stop live', gpsBack: 'Recentre', live: (a, h) => ` (live, within about ${a}m, at ${h})`, rough: 'GPS is not precise right now, so this may be wrong. Wait a moment under open sky.', dirs: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'], all: 'All<i> of Singapore</i>', tabNear: 'Nearby', tabRule: 'Rules', grow: 'Expand', shrink: 'Show map',
    search: 'Search station, area or hotel', where: 'Where are you headed?', whereHelp: 'Pick an area, search, or tap the map.', gist: '<b>Only Orchard Road, the airport, parks, beaches and universities limit you to designated areas.</b> Elsewhere, smoking in the open air is generally allowed.', legend: 'Show on map',
    kOfficial: 'Designated areas', kOpen: 'Open car parks', kReported: 'Unofficial', kBan: 'No smoking', kShop: 'Convenience stores, supermarkets', kOut: 'Open air, generally allowed', kExit: 'MRT exits', mBus: 'Bus stop', mFuel: 'Petrol station', more: 'Show more',
    from: n => `Closest to <b>${n}</b> in a straight line. Tap the map to move the starting point.`,
    fromPlace: 'The list below is in order of straight-line distance from here. Tap the map to move the starting point.', inPlace: ['No smoking inside this building', 'Go outside, at least 5m from the entrance.'], gmap: 'Open in Google Maps', gshop: 'Convenience stores nearby', gfind: 'Look in Google Maps', wide: 'Show nearest smoking areas',
    walk: m => `about ${m} min walk`, directions: 'Directions', photo: 'Photo', official: 'Official page', news: 'News report', approx: ['', 'The official list describes this place in words, without coordinates. The pin is on the landmark it names, so look for the sign nearby.', 'The exact spots in the park are not published. NParks says they are near car parks or away from the main park area. Smoke only inside the signed area.', 'The hotel says it has an outdoor smoking area but does not say where. Ask the front desk. It may be for guests only.',
      'Several visitors describe it behind Tower 1, near the taxi stand on the Gardens by the Bay side. One report from 2023 says the ground-floor area is gone and only level 57 is left. Use it only if you see the sign.', 'Local media reported a new smoking point when the centre reopened in October 2023. They did not say where, so the pin is on the building. Ask a stallholder for the smoking point.'], copy: 'Copy coordinates', copied: 'Copied',
    roof: 'Uncovered top deck of a multi-storey car park', ground: 'Surface car park', osm: 'Surface car park (OpenStreetMap)',
    openNote: 'NEA lists this type of place as one where smoking is allowed. It is not a dedicated smoking area: stay out from under shelter, keep 5m from building entrances, and follow any no-smoking signs.',
    repNote: 'This place is not in official data and may be gone. Check the signs on site.', asOf: y => y < 2015 ? 'as of 2014 or earlier' : `as of ${y}`,
    osmNote: { area: 'This comes from OpenStreetMap, not from official data. It may be gone, so check the signs on site.', eat: 'This comes from OpenStreetMap, not from official data. No new smoking corners have been approved since 2017 and fewer than 290 are left in Singapore (NEA, April 2026). Use it only if you see the marked corner or a sign.', hotel: 'This comes from OpenStreetMap, not from official data. It may be for guests only or gone, so ask the front desk.' }, public: 'Public area, open to anyone', transit: 'Transit area, after immigration',
    far: d => `The nearest designated smoking area is ${d} away.`, farBtn: 'Also show open car parks where smoking is allowed', proofBtn: 'Show to an officer', proofOk: 'Why it is allowed', proofGps: 'Turn on live location',
    proofHelp: `<p><b>This screen does not guarantee you will not be fined.</b> The officer on site decides. It only repeats NEA's own guidance and public data.</p><p>Even in an open car park, these are offences: under any shelter, within 5m of a building entrance, window or vent, within 5m of a bus stop, where a no-smoking sign is up, in hospital, school or park car parks, and in the Orchard Road No Smoking Zone.</p><p>If you are given a notice, take a screenshot of this page and photos that show the open sky above you, the signs around you and the distance to the nearest entrance. You can use them when you contact NEA.</p>`,
    tapped: 'the point you tapped', mine: 'your location', empty: 'Nothing to show. Turn on a category above.', noHit: 'No match. Try another spelling.',
    noGps: 'Could not get your location. Tap the map or search for a station nearby.', abroad: 'You are outside Singapore. Search for the station or area you are going to.', sea: 'Tap a point on land in Singapore.',
    noMap: 'This browser cannot draw the map. The list still works.', noData: 'Could not load the data. Please refresh the page.',
    src: (m, c, r) => `${m.dsa + m.airport + m.parks + m.sentosa + m.ntu} designated smoking areas: ${m.dsa} on Orchard Road (NEA, ${m.updated}), ${m.airport} at Changi Airport, ${m.parks} in parks (NEA list of 2022), ${m.sentosa} on Sentosa and ${m.ntu} at NTU. ${r} unofficial places: OpenStreetMap and visitor reports. ${c} open car parks: HDB data and OpenStreetMap. No official list covers all of Singapore, so some areas are missing. No-smoking areas: NEA, NParks and OpenStreetMap. The yellow ground is calculated: open land minus buildings, no-smoking areas, building sites and the like, so it can be wrong. Food centres: NEA. MRT exits: LTA. Convenience stores and supermarkets: large chains only, and some may have closed (Overture Maps). Government data comes from data.gov.sg. Signs on site come first. This app is not made by any government agency.`,
    tell: 'Report a smoking area', tellTap: 'Tap the exact spot on the map.', tellZoom: 'Zoomed in. Tap the exact spot once more.', wrong: 'Report a problem', fromUser: 'Reported by a visitor',
    repTitle: 'Report a smoking area', probTitle: 'Report a problem', repAt: { gps: 'Location: where you are now (blue dot)', tap: 'Location: the point you tapped (blue dot)' }, repName: 'Name of the place', repNameEg: 'e.g. Beside the east entrance of Lau Pa Sat', repMore: 'Details (optional)', repMoreEg: 'How to find it, whether there is an ashtray or a sign', probWhat: 'What is wrong?',
    prob: { gone: 'The smoking spot is gone', banned: 'There is a no-smoking sign', moved: 'It is in a different place', other: 'Something else' }, repWarn: z => `The app shows this point as "${z}". Report it only if there is a smoking area sign.`, repPrivacy: 'Reports are checked before they go on the map. Please leave out names and contact details.', send: 'Send', sending: 'Sending', close: 'Close',
    sent: { ok: 'Sent. Thank you. It will be checked before it goes on the map.', bad_text: 'Use 2 to 60 characters for the name.', bad_place: 'Only places in Singapore can be reported.', fail: 'Could not send. Check your connection and try again.' },
    kind: { mrt: 'MRT station', mall: 'Mall', hotel: 'Hotel', food: 'Food centre', airport: 'Airport', area: 'Area', spot: 'Landmark', official: 'Smoking area', open: 'Car park', reported: 'Unofficial' },
    v: { orchard: ['Inside the Orchard Road No Smoking Zone', 'Smoking on the street is an offence here. Use one of the designated areas below.'], park: ['Inside a no-smoking park', 'Use a designated smoking area in the park, or leave the park.'], fuel: ['Right by a petrol station', 'Do not smoke here: fire risk. Move well away from the station.'], pcn: ['This looks like a park connector', 'Park connectors, the paths between parks, are smoke-free. Step away from the path.'], school: ['Inside school grounds or within 5m', 'Schools and the 5m around them are smoke-free. Universities allow only their designated areas.'], hospital: ['Inside hospital grounds', 'The whole compound is smoke-free.'],
      sport: ['Inside a stadium', 'Stadium grounds are smoke-free.'], play: ['Inside a playground', 'Playgrounds and exercise areas are smoke-free.'], water: ['Inside a no-smoking reservoir or waterway', 'Reservoirs and the ABC Waters stretches of rivers and canals are smoke-free.'], beach: ['On a no-smoking beach', 'Ten beaches are smoke-free, including the three on Sentosa. Use a designated area nearby.'], term: ['Inside a bus or ferry terminal', 'The whole terminal is smoke-free.'], building: ['This looks like the inside of a building', 'Indoors is smoke-free. Go outside, at least 5m from the entrance.'],
      cover: ['This looks like a covered walkway or bridge', 'Covered walkways, overhead bridges and underpasses are smoke-free.'], bus: ['Within 5m of a bus stop', 'Move more than 5m away from the stop.'], near: ['Within 5m of a building', 'Smoking is banned within 5m of the entrances, windows and vents of shops, offices and public buildings. Move a little farther away.'], none: ['Outside the marked no-smoking areas', 'Unsheltered outdoor space is generally fine. Stay 5m from building entrances and bus stops, and out of covered walkways.'],
      town: ['Around here, smoking in the open air is generally allowed', 'Stay out from under any shelter and more than 5m from buildings and bus stops. Such ground is yellow on the map when you zoom in. Many street bins have an ashtray, a good place to stop.'], airport: ['At the airport, only in designated areas', 'Every terminal has some. Tap a terminal in the list below for the exact places.'] }, townRed: 'In the Orchard Road No Smoking Zone right next to it (red), only designated areas are allowed.',
  },
};
let lang = store.get('lang') || (/^ko/i.test(navigator.language) ? 'ko' : 'en');
const t = k => TEXT[lang][k];

// ---------- state ----------
const PAGE = 20, ISLAND = [[103.605, 1.2], [104.04, 1.475]];
// Station, and the name on the button where the station has another one. Bayfront is the station of Marina Bay Sands.
const REGIONS = [['Orchard'], ['Bayfront', 'Marina Bay', '마리나베이'], ['Chinatown'], ['Clarke Quay'], ['Bugis'], ['Little India'], ['Newton'], ['City Hall'], ['Sentosa Beach Station', 'Sentosa'], ['Changi Airport'], ['Jurong East'], ['Tampines'], ['Woodlands'], ['Punggol']];
let spots = [], places = [], zones = [], ref = null, picked = null, shown = PAGE, meta = {};
const saved = store.get('ref');
if (saved && isFinite(saved.lat) && isFinite(saved.lng)) ref = { raw: saved.raw ?? saved.name, k: saved.k, lat: saved.lat, lng: saved.lng };
for (const k of ['official', 'open', 'reported']) { const on = store.get('show.' + k); if (on !== null) $('k-' + k).checked = on; }

const metres = (a, b) => {
  const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
};
const dist = m => m < 1000 ? `${Math.round(m / 10) * 10}m` : `${(m / 1000).toFixed(1)}km`;
// Streets are longer than a straight line: assume 1.3 times, at 75 m a minute.
const walk = m => { const w = Math.max(1, Math.round(m * 1.3 / 75)); return w > 60 ? '' : t('walk')(w); };
const way = s => { const y = s.lat - ref.lat, x = (s.lng - ref.lng) * Math.cos(ref.lat * Math.PI / 180); return [s.m > 15 ? t('dirs')[(Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8] : '', walk(s.m)].filter(Boolean).join(', '); };
const koName = n => places.find(p => p[0] === n)?.[4];
const refName = () => ref.k === 'gps' ? t('mine') : ref.k === 'tap' ? t('tapped') : (lang === 'ko' && koName(ref.raw) ? `${koName(ref.raw)} (${ref.raw})` : ref.raw);
const visible = () => spots.filter(s => $('k-' + s.kind).checked);

// ---------- detail squares: land, buildings, paths, covered walkways, bus stops, shops, station exits ----------
const S = 0.03, X0 = 103.59, Y0 = 1.15, MAXCELLS = 12, cells = new Map();
let have = new Set(), nearData = { type: 'FeatureCollection', features: [] };
const cellOf = (lng, lat) => [Math.floor((lng - X0) / S + 1e-9), Math.floor((lat - Y0) / S + 1e-9)];
function decode(d, cx, cy) {
  const ox = Math.round((X0 + cx * S) * 1e5), oy = Math.round((Y0 + cy * S) * 1e5);
  const line = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([(ox + x) / 1e5, (oy + y) / 1e5]); } return o; };
  const f = (type, coordinates, properties) => ({ type: 'Feature', properties, geometry: { type, coordinates } });
  const bus = []; for (let i = 0; i < d.t.length; i += 2) bus.push([(ox + d.t[i]) / 1e5, (oy + d.t[i + 1]) / 1e5]);
  const cover = d.c.map(line), blds = d.b.map(([n, ...r]) => ({ n, rings: r.map(line) })), ground = (a, k) => (a || []).map(r => f('Polygon', r.map(line), { k }));
  return { bus, cover, blds, features: [...ground(d.l, 'land'), ...ground(d.n, 'shut'),
    ...blds.map(b => f('Polygon', b.rings, b.n ? { k: 'b', n: b.n } : { k: 'b' })),
    f('MultiLineString', d.s.map(line), { k: 'path', c: 1 }), f('MultiLineString', d.p.map(line), { k: 'path', c: 2 }),
    f('MultiLineString', cover, { k: 'cover' }), f('MultiPoint', bus, { k: 'bus' }),
    ...(d.m || []).map(([n, x, y]) => f('Point', [(ox + x) / 1e5, (oy + y) / 1e5], { k: 'shop', n })), ...(d.x || []).map(([n, x, y]) => f('Point', [(ox + x) / 1e5, (oy + y) / 1e5], { k: 'exit', n }))] };
}
async function getCell(x, y) {
  const k = `${x}_${y}`; if (!have.has(k)) return null;
  if (cells.has(k)) { const v = cells.get(k); cells.delete(k); cells.set(k, v); return v; }
  const p = load(`data/tiles/${k}.json`).then(d => decode(d, x, y)).catch(() => { cells.delete(k); return null; });
  cells.set(k, p); return p;
}
let wanted = 0;
async function loadView() {
  if (!map || map.getZoom() < 14) return;
  const b = map.getBounds(), [x1, y1] = cellOf(b.getWest(), b.getSouth()), [x2, y2] = cellOf(b.getEast(), b.getNorth()), jobs = [], mine = ++wanted;
  for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) jobs.push(getCell(x, y));
  if (jobs.length > MAXCELLS) return;
  const got = (await Promise.all(jobs)).filter(Boolean);
  while (cells.size > MAXCELLS * 2) cells.delete(cells.keys().next().value);
  if (mine !== wanted) return;
  nearData = { type: 'FeatureCollection', features: got.flatMap(c => c.features) };
  map.getSource('near')?.setData(nearData);
}

// ---------- may I smoke here? ----------
const inRing = (x, y, r) => { let on = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) on = !on; } return on; };
const inPoly = (p, rings) => rings.reduce((on, r) => on !== inRing(p.lng, p.lat, r), false);
function lineGap(p, l) {
  const kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110574; let best = Infinity;
  for (let i = 1; i < l.length; i++) {
    const ax = (l[i - 1][0] - p.lng) * kx, ay = (l[i - 1][1] - p.lat) * ky, bx = (l[i][0] - p.lng) * kx, by = (l[i][1] - p.lat) * ky, dx = bx - ax, dy = by - ay;
    const u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(ax + u * dx, ay + u * dy));
  }
  return best;
}
// Park connectors are lines, about 6 m wide here. All other areas have an outline.
const zoneAt = p => zones.find(z => z.lines ? z.lines.some(l => lineGap(p, l) < 3) : z.polys.some(r => inPoly(p, r)))?.k;
// A building is filed under the square its centre is in, so near an edge look across it too.
async function buildingsNear(p, gap = 0) {
  const d = .0015, ks = new Map([[0, 0], [-d, -d], [-d, d], [d, -d], [d, d]].map(([x, y]) => cellOf(p.lng + x, p.lat + y)).map(c => [c.join(), c]));
  return (await Promise.all([...ks.values()].map(c => getCell(...c)))).flatMap(c => c ? c.blds.filter(b => inPoly(p, b.rings) || gap && lineGap(p, b.rings[0]) < gap) : []);
}
const buildingsAt = p => buildingsNear(p);
async function judge(p) {
  const z = zoneAt(p); if (z) return z;
  const c = await getCell(...cellOf(p.lng, p.lat)); if (!c) return 'none';
  const by = await buildingsNear(p, 5); if (by.some(b => inPoly(p, b.rings))) return 'building';
  if (c.cover.some(l => lineGap(p, l) < 2.5)) return 'cover';
  if (c.bus.some(b => metres(p, { lng: b[0], lat: b[1] }) <= 5)) return 'bus';
  return by.length ? 'near' : 'none';
}
// A station or a district is not a point to smoke at, so say what the rule is around there.
const orchardGap = p => Math.min(...zones.filter(z => z.k === 'orchard').flatMap(z => z.polys.flatMap(r => r.map(l => lineGap(p, l)))));
const townKind = p => zoneAt(p) === 'orchard' || orchardGap(p) < 60 ? 'orchard' : /^(Changi Airport|Changi Bay)/.test(p.raw) ? 'airport' : 'town';
async function verdict() {
  // Next to a chosen smoking area the map would only add noise: "this looks like the inside of a building".
  if (!ref || !zones.length || ref.k === 'pin') { $('verdict').hidden = true; return; }
  const at = ref, k = isTown(at) ? townKind(at) : await judge(at); if (at !== ref) return;
  let [h, x] = k === 'building' && isPlace(at) ? t('inPlace') : t('v')[k];
  if (k === 'town' && orchardGap(at) < 350) x += ' ' + t('townRed');
  $('verdict').className = ['none', 'town'].includes(k) ? 'ok' : 'no'; $('verdict').dataset.k = k; $('verdict').hidden = false;
  const html = `<b>${h}</b> ${x}${at.k === 'gps' && at.acc > 25 ? `<br>${t('rough')}` : ''}${k === 'none' ? `<button type="button" id="why">${t('proofOk')}</button>` : ''}`;
  if ($('verdict').dataset.html !== html) { $('verdict').dataset.html = html; $('verdict').innerHTML = html; }
}

// ---------- map style ----------
const isDark = () => { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const ICON = { official: 'dsa', open: 'open', reported: 'rep' };
// Stations, sights and food centres, and every other place that has a Korean name.
const nameData = () => ({ type: 'FeatureCollection', features: places.filter(p => p[4] || ['mrt', 'food', 'spot'].includes(p[1])).map(([n, k, lat, lng, ko]) => ({ type: 'Feature', properties: ko ? { k, n, ko } : { k, n }, geometry: { type: 'Point', coordinates: [lng, lat] } })) });
// In Korean, the Korean name; from the given zoom on also the name on the street signs.
const nameText = z => lang === 'ko' ? ['step', ['zoom'], ['coalesce', ['get', 'ko'], ['get', 'n']], z, ['case', ['has', 'ko'], ['format', ['get', 'ko'], {}, '\n', {}, ['get', 'n'], { 'font-scale': .85 }], ['get', 'n']]] : ['get', 'n'];
const areaText = () => { const ko = lang === 'ko' ? [...new Map(places.filter(p => p[4]).map(p => [p[0], p[4]]))].flat() : []; return ko.length ? ['match', ['get', 'n'], ...ko, ['get', 'n']] : ['get', 'n']; };
const spotData = () => ({ type: 'FeatureCollection', features: visible().map(s => ({
  type: 'Feature', properties: { id: s.id, name: s.name, icon: ICON[s.kind], o: s.kind === 'open' ? 1 : 0 }, geometry: { type: 'Point', coordinates: [s.lng, s.lat] } })) });

function style() {
  const d = isDark();
  const c = d
    ? { sea: '#15303c', land: '#24262a', out: '#4b4625', other: '#1e2023', park: '#26382b', wood: '#223226', water: '#1b3f50', major: '#5b5e66', mid: '#474a51', minor: '#383b41', path: '#4a4d54', build: '#31343a', rail: '#77707f', text: '#dcdad2', halo: '#1a1b1e', red: '#ff7a75' }
    : { sea: '#9fd0e3', land: '#f4f1e8', out: '#ffeda3', other: '#e6e2d6', park: '#c9e2b3', wood: '#d6e6c4', water: '#9fd0e3', major: '#ffffff', mid: '#ffffff', minor: '#ffffff', path: '#d4cdbd', build: '#e2dccd', rail: '#a99cb5', text: '#33353a', halo: '#ffffff', red: '#d92b20' };
  const k = (...v) => ['in', ['get', 'k'], ['literal', v]];
  const flat = n => ({ id: n, type: 'fill', source: 'base', filter: k(n), paint: { 'fill-color': c[n], 'fill-antialias': false } });
  // a width in metres on the ground, in pixels at each zoom
  const ground = m => ['interpolate', ['exponential', 2], ['zoom'], 12, m * .05233, 20, m * 13.397];
  const w = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
  const line = { 'line-cap': 'round', 'line-join': 'round' };
  const edge = d ? '#1a1b1e' : '#cfc8b6', open = ['!', ['has', 'u']];
  const label = (size, extra) => ({ 'text-font': ['Noto Sans KR', 'sans-serif'], 'text-size': size, ...extra });
  const halo = (color, width) => ({ 'text-color': color, 'text-halo-color': c.halo, 'text-halo-width': width });
  return {
    version: 8,
    sources: {
      base: { type: 'geojson', data: 'data/base.json', tolerance: .3, attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>, <a href="https://overturemaps.org">Overture Maps</a>' },
      minor: { type: 'geojson', data: 'data/minor.json', tolerance: .3 },
      zones: { type: 'geojson', data: 'data/zones.json', tolerance: .2 },
      bans: { type: 'geojson', data: 'data/bans.json', tolerance: .2 },
      near: { type: 'geojson', data: nearData, tolerance: .2 },
      names: { type: 'geojson', data: nameData() },
      acc: { type: 'geojson', data: accData() },
      target: { type: 'geojson', data: targetData() },
      spots: { type: 'geojson', data: spotData() },
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-color': c.sea } },
      ...['other', 'land'].map(flat),
      // Close up, open ground where smoking is generally allowed is yellow: the land, minus closed ground, no-smoking areas, park connectors and 5 m around buildings.
      { id: 'out', type: 'fill', source: 'near', minzoom: 15.5, filter: k('land'), paint: { 'fill-color': c.out, 'fill-antialias': false } },
      { id: 'out-shut', type: 'fill', source: 'near', minzoom: 15.5, filter: k('shut'), paint: { 'fill-color': c.land, 'fill-antialias': false } },
      { id: 'out-zone', type: 'fill', source: 'zones', minzoom: 15.5, paint: { 'fill-color': c.land, 'fill-antialias': false } },
      { id: 'out-ban', type: 'fill', source: 'bans', minzoom: 15.5, filter: ['!', k('pcn')], paint: { 'fill-color': c.land, 'fill-antialias': false } },
      { id: 'out-build', type: 'line', source: 'near', minzoom: 15.5, filter: k('b'), layout: line, paint: { 'line-color': c.land, 'line-width': ground(10) } },
      ...['wood', 'park', 'water'].map(flat),
      { id: 'build', type: 'fill', source: 'near', minzoom: 14, filter: k('b'), paint: { 'fill-color': c.build, 'fill-outline-color': d ? '#43464d' : '#cbc3b0' } },
      { id: 'target', type: 'fill', source: 'target', paint: { 'fill-color': d ? '#6ea8ff' : '#0b57c2', 'fill-opacity': .38 } },
      { id: 'target-edge', type: 'line', source: 'target', layout: line, paint: { 'line-color': d ? '#6ea8ff' : '#0b57c2', 'line-width': 3.5 } },
      { id: 'path', type: 'line', source: 'near', minzoom: 15, filter: k('path'), layout: line, paint: { 'line-color': c.path, 'line-width': ['match', ['get', 'c'], 1, 3, 1.4] } },
      { id: 'ban-park', type: 'fill', source: 'zones', minzoom: 11.5, filter: k('park'), paint: { 'fill-pattern': 'hatch', 'fill-opacity': .5 } },
      { id: 'ban-osm', type: 'fill', source: 'bans', minzoom: 12.5, filter: ['!', k('pcn')], paint: { 'fill-pattern': 'hatch', 'fill-opacity': .5 } },
      { id: 'ban-path', type: 'line', source: 'bans', minzoom: 13, filter: k('pcn'), layout: { 'line-join': 'round' }, paint: { 'line-pattern': 'hatch', 'line-opacity': .55, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 13, 2.5, 16, 5.5, 20, 80] } },
      { id: 'minor-edge', type: 'line', source: 'minor', minzoom: 13.5, filter: open, layout: line, paint: { 'line-color': edge, 'line-width': w(13, 1.6, 18, 17) } },
      { id: 'road-edge', type: 'line', source: 'base', minzoom: 12, filter: ['all', k('road'), open], layout: line, paint: { 'line-color': edge, 'line-width': w(12, ['match', ['get', 'c'], 1, 5, 2, 4, 3, 3.6, 4, 2.8, 2], 18, ['match', ['get', 'c'], 1, 32, 2, 30, 3, 28, 4, 24, 20]) } },
      { id: 'minor', type: 'line', source: 'minor', minzoom: 12.5, filter: open, layout: line, paint: { 'line-color': c.minor, 'line-width': w(13, .8, 18, 14) } },
      { id: 'under', type: 'line', source: 'base', maxzoom: 13.5, filter: ['all', k('road'), ['!', open]], layout: line, paint: { 'line-color': d ? '#4d4a40' : '#efe3c8', 'line-width': w(10, ['match', ['get', 'c'], 1, 1.6, 2, 1.1, .7], 13, ['match', ['get', 'c'], 1, 5, 2, 4, 2]) } },
      { id: 'road', type: 'line', source: 'base', filter: ['all', k('road'), open], layout: { ...line, 'line-sort-key': ['-', 0, ['get', 'c']] }, // main roads are yellowish on the overview, but close up yellow means something else
        paint: { 'line-color': ['interpolate', ['linear'], ['zoom'], 14.6, ['match', ['get', 'c'], 1, d ? '#7a6a3a' : '#f7d58a', 2, d ? '#66604b' : '#fbe8b9', 3, c.major, c.mid], 15.4, ['match', ['get', 'c'], 1, d ? '#6b6e76' : '#dcd8d0', 2, d ? '#5f626a' : '#ebe8e1', 3, c.major, c.mid]], 'line-width': w(10, ['match', ['get', 'c'], 1, 1.6, 2, 1.1, 3, .9, .4], 12, ['match', ['get', 'c'], 1, 3.6, 2, 2.8, 3, 2.4, 4, 1.8, 1.2], 18, ['match', ['get', 'c'], 1, 28, 2, 26, 3, 24, 4, 20, 17]) } },
      { id: 'cover', type: 'line', source: 'near', minzoom: 16, filter: k('cover'), layout: line, paint: { 'line-color': c.red, 'line-opacity': .5, 'line-width': w(16, 2, 19, 9) } },
      { id: 'ban', type: 'fill', source: 'zones', filter: k('orchard'), paint: { 'fill-color': '#d92b20', 'fill-opacity': d ? .2 : .13 } },
      { id: 'ban-edge', type: 'line', source: 'zones', filter: k('orchard'), layout: line, paint: { 'line-color': c.red, 'line-width': w(10, 1.2, 14, 2.5) } },
      // 5 m on the ground
      { id: 'bus', type: 'circle', source: 'near', minzoom: 16, filter: k('bus'), paint: { 'circle-color': c.red, 'circle-opacity': .3, 'circle-stroke-color': c.red, 'circle-stroke-width': 1, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 16, 4.2, 19, 33.5] } },
      { id: 'rail', type: 'line', source: 'base', minzoom: 11, filter: k('rail'), paint: { 'line-color': c.rail, 'line-width': 1.6, 'line-dasharray': [3, 2] } },
      { id: 'road-name', type: 'symbol', source: 'base', minzoom: 14, filter: ['all', k('road'), open], layout: label(13, { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'symbol-spacing': 320 }), paint: { ...halo(c.text, 1.6), 'text-opacity': .85 } },
      { id: 'minor-name', type: 'symbol', source: 'minor', minzoom: 15.5, filter: open, layout: label(12, { 'symbol-placement': 'line', 'text-field': ['get', 'n'] }), paint: { ...halo(c.text, 1.5), 'text-opacity': .75 } },
      { id: 'build-name', type: 'symbol', source: 'near', minzoom: 16, filter: buildFilter(), layout: label(12, { 'text-field': ['get', 'n'], 'text-max-width': 8 }), paint: halo(c.text, 1.4) },
      // close up, say what the red circles are
      { id: 'bus-name', type: 'symbol', source: 'near', minzoom: 17.2, filter: k('bus'), layout: label(12, { 'text-field': t('mBus'), 'text-anchor': 'top', 'text-offset': ['interpolate', ['exponential', 2], ['zoom'], 17, ['literal', [0, .9]], 19, ['literal', [0, 3]]] }), paint: halo(c.red, 1.6) },
      { id: 'fuel-name', type: 'symbol', source: 'bans', minzoom: 16.5, filter: k('fuel'), layout: label(12, { 'text-field': t('mFuel'), 'text-anchor': 'bottom', 'text-offset': [0, -1.2] }), paint: halo(c.red, 1.6) },
      // Later layers get their place first, so names of sights move out of the way of shops and exits.
      { id: 'sight', type: 'symbol', source: 'names', minzoom: 14.5, filter: nameFilter('spot', 'food', 'mall', 'hotel'), layout: label(13, { 'icon-image': ['match', ['get', 'k'], 'food', 'food', 'spot', 'sight', ''], 'icon-size': ['interpolate', ['linear'], ['zoom'], 14.5, .6, 17, 1], 'text-field': nameText(16), 'text-optional': true, 'text-max-width': 9,
        'text-variable-anchor-offset': ['match', ['get', 'k'], ['spot', 'food'], ['literal', ['top', [0, .95], 'bottom', [0, -.95], 'left', [1.1, 0], 'right', [-1.1, 0]]], ['literal', ['center', [0, 0], 'top', [0, .8], 'bottom', [0, -.8]]]] }), paint: halo(c.text, 1.8) },
      { id: 'shop', type: 'symbol', source: 'near', minzoom: 16, filter: k('shop'), layout: label(13, { 'icon-image': 'shop', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 16, .7, 17.5, 1], 'text-field': ['get', 'n'], 'text-optional': true, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 8 }), paint: halo(c.text, 1.8) },
      { id: 'exit', type: 'symbol', source: 'near', minzoom: 16, filter: k('exit'), layout: label(12, { 'icon-image': 'exit', 'icon-allow-overlap': true, 'text-field': ['get', 'n'], 'text-allow-overlap': true }), paint: { 'text-color': '#fff' } },
      // how far off the GPS may be, to scale
      { id: 'acc', type: 'circle', source: 'acc', paint: { 'circle-color': '#0b57c2', 'circle-opacity': .14, 'circle-stroke-color': '#0b57c2', 'circle-stroke-width': 1, 'circle-stroke-opacity': .5, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 0, ['*', ['get', 'a'], 1.2776e-5], 22, ['*', ['get', 'a'], 53.586]] } },
      { id: 'dots-open', type: 'circle', source: 'spots', maxzoom: 14, filter: ['==', ['get', 'o'], 1], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 1.4, 11, 2.2, 14, 5.5], 'circle-color': '#1668c7', 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 11, 0, 13, 1.2] } },
      { id: 'mrt', type: 'circle', source: 'names', minzoom: 12, filter: nameFilter('mrt'), paint: { 'circle-radius': 4, 'circle-color': '#7b3f98', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } },
      { id: 'mrt-name', type: 'symbol', source: 'names', minzoom: 12.5, filter: nameFilter('mrt'), layout: label(14, { 'text-field': nameText(15), 'text-offset': [0, .6], 'text-anchor': 'top', 'text-max-width': 9 }), paint: halo(d ? '#d9b8ea' : '#5f2a7a', 1.8) },
      { id: 'area-name', type: 'symbol', source: 'base', minzoom: 9.8, maxzoom: 12.5, filter: k('area'), layout: label(13, { 'text-field': areaText(), 'text-max-width': 7 }), paint: halo(c.text, 1.8) },
      { id: 'dots', type: 'circle', source: 'spots', maxzoom: 12.5, filter: ['==', ['get', 'o'], 0], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 3.5, 13, 7], 'circle-color': ['match', ['get', 'icon'], 'dsa', '#ffd100', '#fff'], 'circle-stroke-color': '#16171a', 'circle-stroke-width': 1.6 } },
      { id: 'pins-open', type: 'symbol', source: 'spots', minzoom: 14, filter: ['==', ['get', 'o'], 1], layout: { 'icon-image': 'open', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 14, .5, 17, .9] } },
      { id: 'pins', type: 'symbol', source: 'spots', minzoom: 12.5, filter: ['==', ['get', 'o'], 0], layout: label(13, { 'icon-image': ['get', 'icon'], 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, .62, 16, 1], 'text-field': ['step', ['zoom'], '', 15.5, ['get', 'name']], 'text-optional': true, 'text-offset': [0, 1.3], 'text-anchor': 'top', 'text-max-width': 11 }), paint: halo(d ? '#fff' : '#16171a', 2) },
      { id: 'pick', type: 'symbol', source: 'spots', filter: ['==', ['get', 'id'], picked ?? ''], layout: { 'icon-image': ['concat', ['get', 'icon'], '-on'], 'icon-allow-overlap': true, 'icon-ignore-placement': true } },
    ],
  };
}

// The pin is the yellow box painted on the ground around a smoking area. Car parks get the blue P sign.
function pin(id) {
  const on = id.endsWith('-on'), r = 2, s = (on ? 46 : 32) * r, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d', { willReadFrequently: true }), u = s / 32;
  x.fillStyle = '#16171a'; x.fillRect(0, 0, s, s);
  x.fillStyle = id.startsWith('dsa') ? '#ffd100' : id.startsWith('open') ? '#1668c7' : '#fff'; x.fillRect(3 * u, 3 * u, 26 * u, 26 * u);
  if (id.startsWith('open')) { x.fillStyle = '#fff'; x.font = `700 ${22 * u}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('P', 16 * u, 17.5 * u); }
  else {
    x.fillStyle = '#16171a'; x.fillRect(7 * u, 18 * u, 13 * u, 4 * u); x.fillStyle = '#d92b20'; x.fillRect(21 * u, 18 * u, 4 * u, 4 * u);
    x.strokeStyle = '#16171a'; x.lineWidth = 2 * u; x.lineCap = 'round'; x.beginPath(); x.moveTo(23 * u, 15 * u); x.bezierCurveTo(23 * u, 11 * u, 17 * u, 13 * u, 18 * u, 8 * u); x.stroke();
  }
  return x.getImageData(0, 0, s, s);
}
// Shops, food centres and sights are dark dots with a bag, a bowl and a star. A station exit is a purple square, its letter is written by the map.
// The shop and the exit are drawn again in style.css for the key.
function dot(id) {
  const s = 48, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(s / 24, s / 24);
  if (id === 'exit') { x.fillStyle = '#fff'; x.fillRect(2, 2, 20, 20); x.fillStyle = '#7b3f98'; x.fillRect(3.5, 3.5, 17, 17); return x.getImageData(0, 0, s, s); }
  x.fillStyle = '#fff'; x.beginPath(); x.arc(12, 12, 12, 0, 7); x.fill(); x.fillStyle = '#2d3036'; x.beginPath(); x.arc(12, 12, 10.5, 0, 7); x.fill();
  x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath();
  if (id === 'shop') { x.fillRect(7, 10.5, 10, 7); x.arc(12, 9.8, 2.6, Math.PI, 0); x.stroke(); }
  else if (id === 'food') { x.arc(12, 12, 5.8, 0, Math.PI); x.fill(); x.beginPath(); for (const o of [9.4, 12, 14.6]) { x.moveTo(o, 9.6); x.lineTo(o, 6.6); } x.stroke(); }
  else { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.7 : 6.6, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(12 + r * Math.cos(a), 12.4 + r * Math.sin(a)); } x.fill(); }
  return x.getImageData(0, 0, s, s);
}
function hatch() {
  const s = 24, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const x = cv.getContext('2d', { willReadFrequently: true }); x.strokeStyle = '#d92b20'; x.lineWidth = 3;
  x.beginPath(); for (const o of [-s, 0, s]) { x.moveTo(o - 4, s + 4); x.lineTo(o + s + 4, -4); } x.stroke();
  return x.getImageData(0, 0, s, s);
}

let map = null, here = null, flag = null, touched = false;
// Close enough for a building and the street around it, about 150 m across. On a big screen no closer than 18, to keep the neighbours in view.
const close = () => Math.min(18, Math.log2(78271.5 * $('map').clientWidth / 150));
// A station: the streets around it, about 420 m across on a phone. A district: wider.
const around = r => Math.min(r.k === 'area' ? 15 : 17, Math.log2(78271.5 * $('map').clientWidth / (r.k === 'area' ? 1500 : 420)));
const island = () => map?.fitBounds(ISLAND, { padding: 10 });
function startMap() {
  map = new maplibregl.Map({
    container: 'map', style: style(), ...(ref ? { center: [ref.lng, ref.lat], zoom: isPlace(ref) ? close() : around(ref) } : { bounds: ISLAND, fitBoundsOptions: { padding: 10 } }),
    minZoom: 8.5, maxZoom: 19, maxBounds: [[103.35, 1.0], [104.3, 1.68]], attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false, touchPitch: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.on('styleimagemissing', e => {
    if (map.hasImage(e.id)) return;
    if (e.id === 'hatch') map.addImage('hatch', hatch(), { pixelRatio: 2 });
    else if (['shop', 'food', 'sight', 'exit'].includes(e.id)) map.addImage(e.id, dot(e.id), { pixelRatio: 2 });
    else if (/^(dsa|rep|open)/.test(e.id)) map.addImage(e.id, pin(e.id), { pixelRatio: 2 });
  });
  const me = document.createElement('div'); me.className = 'here';
  here = new maplibregl.Marker({ element: me });
  const sign = document.createElement('div'); sign.className = 'flag'; sign.append(document.createElement('b'), document.createElement('i'));
  flag = new maplibregl.Marker({ element: sign, anchor: 'bottom' }); placeHere(); showTarget();
  const near = pt => map.queryRenderedFeatures([[pt.x - 12, pt.y - 12], [pt.x + 12, pt.y + 12]], { layers: ['pick', 'pins', 'dots', 'pins-open', ...(map.getZoom() > 12.5 ? ['dots-open'] : [])].filter(l => map.getLayer(l)) })[0];
  // The dot of a sight or food centre opens it, as if you had searched for it.
  const sight = pt => { const f = map.getLayer('sight') && map.queryRenderedFeatures([[pt.x - 9, pt.y - 9], [pt.x + 9, pt.y + 9]], { layers: ['sight'] }).find(f => ['spot', 'food'].includes(f.properties.k)), p = f && places.find(p => p[0] === f.properties.n && p[1] === f.properties.k); return p && placeRef(p); };
  map.on('click', e => {
    const f = near(e.point);
    follow = false; gpsLabel();
    if (f && !telling) pick(f.properties.id, true);
    else if (!telling && sight(e.point)) setRef(sight(e.point));
    else if (map.getLayer('land') && map.areTilesLoaded() && !map.queryRenderedFeatures(e.point, { layers: ['land'] }).length) toast(t('sea'));
    else if (telling && map.getZoom() < 15.5) { map.easeTo({ center: e.lngLat, zoom: 17 }); toast(t('tellZoom')); }
    else { setRef({ k: 'tap', lat: e.lngLat.lat, lng: e.lngLat.lng }, map.getZoom() < 13); if (telling) openReport(); }
  });
  map.on('mousemove', e => { map.getCanvas().style.cursor = near(e.point) || !telling && sight(e.point) ? 'pointer' : ''; });
  map.on('moveend', loadView); map.on('moveend', nudge); map.on('load', showTarget);
  map.on('dragstart', () => { follow = false; gpsLabel(); });
  map.on('movestart', e => { if (e.originalEvent) touched = true; });
  const retheme = () => map.setStyle(style());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', retheme);
  const themeWatch = new MutationObserver(retheme);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
const accData = () => ({ type: 'FeatureCollection', features: ref?.k === 'gps' && ref.acc ? [{ type: 'Feature', properties: { a: ref.acc }, geometry: { type: 'Point', coordinates: [ref.lng, ref.lat] } }] : [] });
// A searched hotel, mall, sight or food centre: colour its building and put its name on it. A station or a district only gets the name.
const isPlace = r => ['hotel', 'mall', 'spot', 'food'].includes(r?.k), isTown = r => ['mrt', 'area'].includes(r?.k), isNamed = r => isPlace(r) || isTown(r);
let target = null;
const targetData = () => ({ type: 'FeatureCollection', features: target ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: target.rings } }] : [] });
const buildFilter = () => ['all', ['==', ['get', 'k'], 'b'], ['has', 'n'], ['!=', ['get', 'n'], target?.n || '']];
// The chosen place already carries its name on the blue label.
const nameFilter = (...v) => ['all', ['in', ['get', 'k'], ['literal', v]], ['!=', ['get', 'n'], isNamed(ref) ? ref.raw : '']];
const NAMED = { sight: ['spot', 'food', 'mall', 'hotel'], mrt: ['mrt'], 'mrt-name': ['mrt'] };
const shortName = () => lang === 'ko' && koName(ref.raw) || ref.raw;
async function showTarget() {
  const at = ref, b = isPlace(at) ? (await buildingsAt(at).catch(() => []))[0] ?? null : null;
  if (at !== ref) return null;
  target = b; map?.getSource('target')?.setData(targetData()); if (map?.getLayer('build-name')) map.setFilter('build-name', buildFilter());
  for (const l in NAMED) if (map?.getLayer(l)) map.setFilter(l, nameFilter(...NAMED[l]));
  placeHere();
  return b;
}
// The top of the building straight above the point: the label stands there and leaves the building itself in view.
function roofAt(p) {
  if (!target || !inPoly(p, target.rings)) return p.lat;
  const r = target.rings[0]; let top = p.lat;
  for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i]; if ((a > p.lng) !== (c > p.lng)) top = Math.max(top, b + (d - b) * (p.lng - a) / (c - a)); }
  return top;
}
// Fill the map with the building b, or with the place itself if its building is not known. The space on top is for the label.
function frame(b, how) {
  if (document.querySelector('main').classList.contains('big')) { $('grow').click(); map.resize(); }
  if (!b) return map.easeTo({ center: [ref.lng, ref.lat], zoom: isTown(ref) ? around(ref) : close(), ...how });
  const box = new maplibregl.LngLatBounds(); b.rings[0].forEach(c => box.extend(c));
  map.fitBounds(box, { padding: { top: Math.max(76, Math.min(120, $('map').clientHeight * .28)), bottom: 24, left: 44, right: 24 }, maxZoom: close(), ...how });
}
function placeHere() {
  map?.getSource('acc')?.setData(accData()); if (!here) return;
  const p = isNamed(ref);
  if (ref && !p) here.setLngLat([ref.lng, ref.lat]).addTo(map); else here.remove();
  if (p) { flag.getElement().firstChild.textContent = shortName(); flag.setLngLat([ref.lng, roofAt(ref)]).setOffset([0, isTown(ref) && visible().some(s => metres(ref, s) < 30) ? -34 : 0]).addTo(map); } else flag.remove(); // above a smoking area at the station, not on it
}
// Slide the text of the label sideways, away from the edge and the zoom buttons. Its arrow stays on the spot.
function nudge() {
  const b = flag?.getElement().firstChild; if (!b?.isConnected) return;
  b.style.transform = ''; const r = b.getBoundingClientRect(), m = $('map').getBoundingClientRect(), x = (r.left + r.right) / 2;
  if (x < m.left || x > m.right || r.bottom < m.top || r.top > m.bottom) return;
  const right = m.right - 6 - (r.top < m.top + 80 ? 46 : 0), most = Math.max(0, r.width / 2 - 14);
  b.style.transform = `translateX(${Math.round(Math.max(-most, Math.min(most, r.right > right ? right - r.right : r.left < m.left + 6 ? m.left + 6 - r.left : 0)))}px)`;
}
const refreshPins = () => { map?.getSource('spots')?.setData(spotData()); };
const markPick = () => { if (map?.getLayer('pick')) map.setFilter('pick', ['==', ['get', 'id'], picked ?? '']); };

// ---------- list ----------
const blurb = s => s.kind === 'open' ? t(s.src || (s.t === 'roof' ? 'roof' : 'ground')) : s.user ? [t('fromUser'), s.note].filter(Boolean).join(': ') : s.y ? `${s[lang]} (${t('asOf')(s.y)})` : s[lang];
function details(s) {
  const groups = s.items ? ['public', 'transit'].map(a => `<li class="hd">${t(a)}</li>` + s.items.filter(i => i.a === a).map(i => `<li>${esc(i[lang])}</li>`).join('')).join('') : '';
  const link = (u, l) => /^https:\/\//.test(u || '') ? `<a target="_blank" rel="noopener" href="${esc(u)}">${l}</a>` : '';
  return `${groups ? `<ul class="items">${groups}</ul>` : ''}${s.kind === 'open' ? `<p class="note">${t('openNote')}</p>` : s.osm ? `<p class="note">${t('osmNote')[s.osm]}</p>` : s.kind === 'reported' && !s.approx ? `<p class="note">${t('repNote')}</p>` : s.approx ? `<p class="note">${t('approx')[s.approx]}</p>` : ''}
    <div class="act"><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}&travelmode=walking">${t('directions')}</a>${s.kind === 'open' ? `<button type="button" data-proof="${esc(s.id)}">${t('proofBtn')}</button>` : ''}${link(s.photo, t('photo'))}${link(s.url, t(s.id === 'r-tekka' ? 'news' : 'official'))}<button type="button" data-copy="${s.lat}, ${s.lng}">${t('copy')}</button>${CAN_REPORT ? `<button type="button" data-wrong="${esc(s.id)}">${t('wrong')}</button>` : ''}</div>`;
}
const gmaps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(/singapore/i.test(q) ? q : q + ' Singapore');
function card() {
  $('place').hidden = $('links').hidden = !isNamed(ref); if (!isNamed(ref)) return;
  const ko = lang === 'ko' && koName(ref.raw), q = ref.k === 'mrt' ? ref.raw + ' MRT station' : ref.raw, a = (q, l) => `<a target="_blank" rel="noopener" href="${esc(gmaps(q))}">${l}</a>`;
  $('place').innerHTML = `<h2>${esc(shortName())}</h2><p>${ko ? esc(ref.raw) + ', ' : ''}${t('kind')[ref.k]}</p>`;
  $('links').innerHTML = `${a(q, t('gmap'))}${a('convenience store near ' + q, t('gshop'))}<button type="button" id="wide">${t('wide')}</button>`;
}
$('links').addEventListener('click', e => { if (e.target.id === 'wide') fitNear(ref, 3000); });
function draw() {
  $('regions').hidden = !!ref; $('from').hidden = !ref; card(); $('all').hidden = false;
  if (!ref) { $('list').innerHTML = ''; $('more').hidden = true; $('verdict').hidden = true; return; }
  $('from').innerHTML = isNamed(ref) ? t('fromPlace') : t('from')(esc(refName()) + (live !== null && ref.k === 'gps' && ref.at ? `</b>${t('live')(Math.round(ref.acc), ref.at)}<b>` : '')); verdict();
  const focus = document.activeElement?.closest?.('#list li')?.dataset.id;
  const all = visible().map(s => ({ ...s, m: metres(ref, s) })).sort((a, b) => a.m - b.m);
  let top = all.slice(0, shown);
  const sel = picked && all.find(s => s.id === picked);
  if (sel && !top.includes(sel)) top = [sel, ...top];
  $('list').innerHTML = top.map(s => `<li class="${s.id === picked ? 'on' : ''}" data-id="${esc(s.id)}">
    <button class="row" type="button" aria-expanded="${s.id === picked}"><b><i class="sw ${ICON[s.kind]}">${s.kind === 'open' ? 'P' : ''}</i>${esc(s.name)}</b><em>${dist(s.m)}</em>
    <span>${esc(blurb(s))}</span><small>${way(s)}</small></button>${s.id === picked ? details(s) : ''}</li>`).join('') || (spots.length ? `<li class="none">${t('empty')}</li>` : '');
  const best = $('k-open').checked ? null : all.find(s => s.kind === 'official');
  if (best && best.m > 800) $('list').insertAdjacentHTML('afterbegin', `<li class="far"><p>${t('far')(dist(best.m))}</p><button type="button" id="showopen">${t('farBtn')}</button></li>`);
  if (focus) $('list').querySelector(`li[data-id="${CSS.escape(focus)}"] .row`)?.focus({ preventScroll: true });
  $('more').hidden = all.length <= shown;
}
function pick(id, scroll) {
  const s = spots.find(x => x.id === id); if (!s) return;
  follow = false; gpsLabel();
  if (!ref) setRef({ raw: s.name, k: 'pin', lat: s.lat, lng: s.lng }, false);
  if (!$('k-' + s.kind).checked) { $('k-' + s.kind).checked = true; refreshPins(); }
  picked = picked === id && !scroll ? null : id; markPick();
  if (picked) map?.easeTo({ center: [s.lng, s.lat], zoom: Math.max(map.getZoom(), 16) });
  tab('near'); draw();
  if (picked && scroll) $('list').querySelector('.on')?.scrollIntoView({ block: 'center' });
}
function setRef(r, move = true) {
  if (r?.k !== 'gps') stopLive();
  ref = r; shown = PAGE; if (r?.k !== 'gps') picked = null; store.set('ref', r); markPick(); placeHere();
  tab('near'); draw(); $('panel').scrollTop = 0;
  if (!r) return island();
  const seen = showTarget();
  if (move && map) seen.then(b => { if (ref === r) isNamed(r) ? frame(b) : fitNear(r); });
}
function fitNear(r, reach = 800) {
  const n = visible().map(s => ({ s, m: metres(r, s) })).sort((a, b) => a.m - b.m).slice(0, 3).filter((x, i) => x.m < reach || reach > 800 && !i);
  if (!n.length) return map?.easeTo({ center: [r.lng, r.lat], zoom: 16.5 });
  const b = new maplibregl.LngLatBounds([r.lng, r.lat], [r.lng, r.lat]); n.forEach(x => b.extend([x.s.lng, x.s.lat]));
  map?.fitBounds(b, { padding: isNamed(r) ? { top: 90, bottom: 50, left: 115, right: 115 } : 60, maxZoom: 16.5 });
}
$('list').addEventListener('click', e => {
  const copy = e.target.closest('[data-copy]');
  if (copy) { navigator.clipboard?.writeText(copy.dataset.copy).then(() => { copy.textContent = t('copied'); }, () => { copy.textContent = copy.dataset.copy; }); return; }
  if (e.target.id === 'showopen') { $('k-open').checked = true; $('k-open').dispatchEvent(new Event('change')); return; }
  const show = e.target.closest('[data-proof]'); if (show) return openProof(spots.find(s => s.id === show.dataset.proof));
  const wrong = e.target.closest('[data-wrong]'); if (wrong) return openReport(spots.find(s => s.id === wrong.dataset.wrong));
  if (e.target.closest('.row')) pick(e.target.closest('li').dataset.id);
});
$('more').addEventListener('click', () => { shown += PAGE; draw(); });
$('all').addEventListener('click', () => setRef(null));
for (const k of ['official', 'open', 'reported']) $('k-' + k).addEventListener('change', e => { store.set('show.' + k, e.target.checked); refreshPins(); draw(); });
const placeRef = h => ({ raw: h[0], k: h[1], lat: h[2], lng: h[3] });
$('chips').addEventListener('click', e => { const p = places.find(x => x[0] === e.target.closest('button')?.dataset.n); if (p) setRef(placeRef(p)); });

// ---------- search ----------
let hits = [], cur = -1;
// Francaise finds Française.
const plain = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
function score(name, q) { const n = plain(name), i = n.indexOf(q); return i < 0 ? 99 : (i ? (/[\s@(-]/.test(n[i - 1]) ? 2 : 4) : 0) + n.length / 100; }
const RANK = { mrt: 0, area: .5, spot: .5, food: .6, airport: .8, mall: 1, hotel: 1.2, official: 1.5, reported: 2, open: 3 };
const BRANDS = { 더블트리: 'doubletree', 힐튼: 'hilton', 콘래드: 'conrad', 메리어트: 'marriott', 메리엇: 'marriott', 쉐라톤: 'sheraton', 웨스틴: 'westin', 하얏트: 'hyatt', 안다즈: 'andaz', 인터컨티넨탈: 'intercontinental', 홀리데이인: 'holiday inn', 크라운플라자: 'crowne plaza', 샹그릴라: 'shangri', 노보텔: 'novotel', 이비스: 'ibis', 머큐어: 'mercure', 풀만: 'pullman', 소피텔: 'sofitel', 페어몬트: 'fairmont', 스위소텔: 'swiss', 리츠칼튼: 'ritz', 포시즌스: 'four seasons', 만다린: 'mandarin', 파크로열: 'parkroyal', 팬퍼시픽: 'pan pacific', 칼튼: 'carlton', 퓨라마: 'furama', 푸라마: 'furama', 래플스: 'raffles', 로버트슨키: 'robertson quay', 클락키: 'clarke quay', 오차드: 'orchard', 센토사: 'sentosa', 창이: 'changi', 부기스: 'bugis', 싱가포르: 'singapore', 호텔: '', 바이: '' };
const english = q => Object.entries(BRANDS).sort((a, b) => b[0].length - a[0].length).reduce((x, [k, e]) => x.replaceAll(k, ` ${e} `), q.replace(/홀리데이 인/, '홀리데이인').replace(/리츠 칼튼/, '리츠칼튼').replace(/로버트슨 키/, '로버트슨키').replace(/클락 키/, '클락키')).split(/[\s,]+/).filter(Boolean);
function find(q) {
  q = plain(q).trim().replace(/\s*(mrt|역)$/, ''); if (!q) return [];
  const words = english(q), all = n => words.length && words.every(w => n.includes(w)) ? 3 + n.length / 100 : 99;
  return [...places, ...spots.map(s => [s.name, s.kind, s.lat, s.lng, , s.id])]
    .map(p => { const s = Math.min(score(p[0], q), all(plain(p[0])), p[4] ? score(p[4], q) : 99, p[4] ? score(p[4].replace(/\s/g, ''), q.replace(/\s/g, '')) : 99, p[4] && q.split(/\s+/).every(w => p[4].includes(w)) ? 3 + p[4].length / 100 : 99); return { p, s: s + RANK[p[1]] + (/ 역$/.test(p[4]) ? .6 : 0) }; }) // a sight before the station named after it
    .filter(x => x.s < 90).sort((a, b) => a.s - b.s).slice(0, 12).map(x => x.p);
}
function drawHits() {
  const open = $('q').value.trim() !== '';
  $('hits').hidden = !open; $('q').setAttribute('aria-expanded', open);
  $('hits').innerHTML = hits.map((h, i) => `<li role="option" id="h${i}" data-i="${i}" aria-selected="${i === cur}"><span>${lang === 'ko' && h[4] ? `${esc(h[4])} (${esc(h[0])})` : esc(h[0])}</span><small>${t('kind')[h[1]]}</small></li>`).join('') || `<li>${t('noHit')} <a target="_blank" rel="noopener" href="${esc(gmaps($('q').value.trim()))}">${t('gfind')}</a></li>`;
  $('q').setAttribute('aria-activedescendant', cur >= 0 ? 'h' + cur : '');
}
function choose(h) {
  if (!h) return;
  $('q').value = ''; hits = []; cur = -1; drawHits(); $('q').blur();
  if (h[5]) { setRef({ raw: h[0], k: 'pin', lat: h[2], lng: h[3] }, false); pick(h[5], true); } else setRef(placeRef(h));
}
$('q').addEventListener('input', () => { hits = find($('q').value); cur = hits.length ? 0 : -1; drawHits(); });
$('q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; drawHits(); $('h' + cur)?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter' && !e.isComposing) choose(hits[cur]);
  else if (e.key === 'Escape') { $('q').value = ''; hits = []; drawHits(); }
});
$('hits').addEventListener('pointerdown', e => e.preventDefault());
$('hits').addEventListener('click', e => choose(hits[e.target.closest('li')?.dataset.i]));
$('q').addEventListener('blur', () => { $('hits').hidden = true; });
$('q').addEventListener('focus', () => { if ($('q').value.trim()) drawHits(); });

// ---------- my location ----------
// Browsers refuse location to an embedded page, so the button would only fail there.
if (window.top !== window) { $('gps').hidden = true; $('gps').parentElement.style.gridTemplateColumns = 'minmax(0,1fr)'; }
let toastTimer = 0;
function toast(x) { $('toast').textContent = x; $('toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 6000); }
// Live: the dot, the verdict and the list follow you until you stop it or choose another point.
let live = null, follow = false, lastFix = 0;
function gpsLabel() {
  const on = live !== null, wait = on && ref?.k !== 'gps';
  $('gps').textContent = t(wait ? 'gpsBusy' : on ? (follow ? 'gpsStop' : 'gpsBack') : 'gps'); $('gps').setAttribute('aria-pressed', on);
}
function stopLive() { if (live === null) return; navigator.geolocation.clearWatch(live); live = null; follow = false; store.set('live', false); gpsLabel(); }
function onFix(p) {
  if (live === null) return;
  const now = new Date(p.timestamp || Date.now()), r = { k: 'gps', lat: p.coords.latitude, lng: p.coords.longitude, acc: Math.max(1, p.coords.accuracy || 1), at: now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore' }) };
  if (metres(r, { lat: 1.35, lng: 103.82 }) > 45000) { stopLive(); if (ref?.k === 'gps') draw(); return toast(t('abroad')); }
  if (ref?.k !== 'gps' || !lastFix) { lastFix = Date.now(); follow = true; store.set('live', true); setRef(r); gpsLabel(); proof(); return; }
  // Standing still, GPS jitters: redraw only for a real move, a better fix, or every 5 seconds.
  if (metres(ref, r) < 3 && Math.abs(ref.acc - r.acc) < 5 && Date.now() - lastFix < 5000) return;
  lastFix = Date.now(); ref = r; store.set('ref', r); placeHere(); draw(); proof();
  if (follow) map?.easeTo({ center: [r.lng, r.lat], duration: 600 });
}
function startLive() {
  if (!navigator.geolocation) return toast(t('noGps'));
  lastFix = 0;
  live = navigator.geolocation.watchPosition(onFix, e => {
    // A lost signal is not the end: keep the last point and wait. A refusal is.
    if (e.code !== 1 && ref?.k === 'gps' && lastFix) return;
    stopLive(); toast(t('noGps'));
  }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
  if (ref?.k === 'gps') ref = { ...ref, at: null };
  $('gps').textContent = t('gpsBusy'); $('gps').setAttribute('aria-pressed', true);
}
$('gps').addEventListener('click', () => {
  if (live === null) return startLive();
  if (follow || ref?.k !== 'gps') { stopLive(); return draw(); }
  follow = true; gpsLabel(); map?.easeTo({ center: [ref.lng, ref.lat], zoom: Math.max(map.getZoom(), 16) });
});

// ---------- what to show an officer ----------
// Quoted word for word from NEA_URL on NEA_READ. Read the page again before changing either.
const NEA_URL = 'https://www.nea.gov.sg/service-and-information/smoking-prohibition/where-you-can-cant-smoke-singapore', NEA_READ = '28 December 2026';
const SAYS = { ground: 'Surface carparks except those at Orchard Road No Smoking Zone', roof: 'Uncovered areas on the top deck of multi-storey carpark buildings except those at Orchard Road No Smoking Zone',
  open: ['Open public spaces except at Orchard Road No Smoking Zone', 'Uncovered walkways except those at Orchard Road No Smoking Zone', 'Open spaces in residential estates'] };
const HDB_TYPE = { ground: 'SURFACE CAR PARK', roof: 'MULTI-STOREY CAR PARK', both: 'SURFACE/MULTI-STOREY CAR PARK' };
let proving = undefined;
function openProof(s = null) { proving = s; $('proof').showModal(); $('proof').scrollTop = 0; proof(); }
$('proof').addEventListener('close', () => { proving = undefined; });
async function proof() {
  if (proving === undefined || !ref) return;
  const s = proving, at = ref, gps = at.k === 'gps', k = await judge(at); if (proving !== s || at !== ref) return;
  const away = s ? metres(at, s) : 0, deck = s && s.t !== 'ground' && k === 'building' && away < 120, there = !s || away <= 150, clear = there && (k === 'none' || k === 'near' || deck);
  const says = !s ? SAYS.open : s.t === 'both' ? [SAYS.ground, SAYS.roof] : [SAYS[s.t]];
  $('pf-body').innerHTML = `
    <h3>What the National Environment Agency (NEA) says</h3>
    <blockquote><p>“If you are at these areas, smoking is allowed:”</p><ul>${says.map(x => `<li>“${x}”</li>`).join('')}</ul></blockquote>
    <blockquote class="but"><p>“Specific areas, facilities, or buildings located in the above premises (e.g. restaurants and five metres from entrances to buildings) will still be smoking prohibited areas.”</p></blockquote>
    <p><a target="_blank" rel="noopener" href="${NEA_URL}">Open this page on nea.gov.sg</a><br>“Where you can &amp; cannot smoke in Singapore”, read on ${NEA_READ}.</p>
    ${s ? `<h3>This car park</h3><p><b>${esc(s.name)}</b><br>${s.src === 'osm' ? 'Mapped as an open surface car park in OpenStreetMap, a community map. This is not an official record.' : `HDB car park ${esc(s.id.slice(2))}, listed as “${HDB_TYPE[s.t]}”.<br><a target="_blank" rel="noopener" href="https://data.gov.sg/datasets/d_23f946fa557947f93a8043bbef41dd09/view">HDB Carpark Information on data.gov.sg</a>`}</p>` : ''}
    <h3>${gps ? 'Where I am now' : 'Point chosen on the map (not GPS)'}</h3>
    <p>${at.lat.toFixed(5)}, ${at.lng.toFixed(5)}${gps && at.acc ? `, accurate to about ${Math.round(at.acc)}m` : ''}${s ? `<br>${dist(away)} from the marked centre of this car park` : ''}<br><span id="pf-time"></span></p>
    <p class="${clear ? 'yes' : 'nope'}">${clear ? `Not inside a no-smoking area marked in this app (Orchard Road zone, parks, park connectors, beaches, reservoirs, ABC Waters sites, schools, hospitals, stadiums, playgrounds, covered walkways, bus stops, bus and ferry terminals).${k === 'near' ? ' A building is mapped within 5m of this point. The app cannot see where its entrances and windows are.' : ''}${deck ? ' The app cannot tell which deck I am on: only the uncovered top deck is allowed.' : ''}` : !['none', 'near'].includes(k) && !deck ? `This point is marked in the app as: ${esc(TEXT.en.v[k][0])}. The NEA text above does not support smoking here.` : `This point is ${dist(away)} from the car park above, so the car park record does not apply here.`}</p>
    ${gps || window.top !== window ? '' : `<button type="button" id="pf-gps">${t('proofGps')}</button>`}
    <div class="help" lang="${lang}">${t('proofHelp')}</div>`;
  tick();
}
const tick = () => { const e = $('pf-time'); if (e) e.textContent = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Singapore', dateStyle: 'full', timeStyle: 'medium' }) + ' (Singapore time)'; };
setInterval(() => { if (proving !== undefined) tick(); }, 1000);
$('proof').addEventListener('click', e => { if (e.target.id === 'pf-gps') startLive(); });
$('pf-close').addEventListener('click', () => $('proof').close());
$('verdict').addEventListener('click', e => { if (e.target.id === 'why') openProof(null); });

// ---------- reports from visitors ----------
// The key is the public one: the database only lets it send a report and read approved places.
const DB = 'https://yujkcaueabyxmukpizxn.supabase.co/rest/v1/', DB_KEY = 'sb_publishable_xFTqDc5VdTRh5HqSP1e7-A_J69oFsXa';
// An embedded page may not talk to the database.
const CAN_REPORT = window.top === window;
let telling = false, about = null, at = null, zoneNow = null;
$('tell').hidden = !CAN_REPORT;
async function loadReports() {
  if (!CAN_REPORT) return;
  const r = await fetch(DB + 'reports?select=id,name,note,lat,lng&order=created_at.desc&limit=1000', { headers: { apikey: DB_KEY } }); if (!r.ok) throw Error('reports ' + r.status);
  spots = [...spots, ...(await r.json()).map(x => ({ id: 'r-' + x.id, kind: 'reported', user: true, name: x.name, note: x.note, lat: +x.lat, lng: +x.lng }))];
  refreshPins(); speak();
}
$('tell').addEventListener('click', () => {
  if (ref && (ref.k === 'tap' || ref.k === 'gps')) return openReport();
  telling = true; toast(t('tellTap'));
  if (document.querySelector('main').classList.contains('big')) $('grow').click();
});
async function openReport(spot = null) {
  telling = false; about = spot; at = spot || ref; zoneNow = null; const mine = at;
  $('r-title').textContent = t(spot ? 'probTitle' : 'repTitle'); $('r-at').textContent = spot ? spot.name : t('repAt')[at.k];
  $('r-place').hidden = !!spot; $('r-name').disabled = !!spot; $('r-prob').hidden = $('r-prob').disabled = !spot;
  $('r-name').value = $('r-note').value = ''; $('r-note').placeholder = spot ? '' : t('repMoreEg'); $('r-name').placeholder = t('repNameEg');
  for (const e of $('r-prob').querySelectorAll('input')) e.checked = false;
  $('r-warn').hidden = true; reportState('');
  $('report').showModal(); if (spot) $('r-prob').querySelector('input').focus(); else $('r-name').focus();
  const k = await judge(at); if (at !== mine || k === 'none' || k === 'near') return;
  zoneNow = k; if (!spot) { $('r-warn').textContent = t('repWarn')(t('v')[k][0]); $('r-warn').hidden = false; }
}
// '' = ready to send, 'sending', or one of the answers in TEXT.sent
function reportState(k) {
  $('r-send').disabled = k === 'sending'; $('r-send').textContent = t(k === 'sending' ? 'sending' : 'send');
  $('r-msg').textContent = t('sent')[k] || ''; $('r-msg').className = k === 'ok' ? '' : 'bad';
  $('r-fields').hidden = $('r-send').hidden = k === 'ok';
}
$('r-form').addEventListener('submit', async e => {
  e.preventDefault(); if ($('r-send').disabled) return;
  const what = about && $('r-prob').querySelector('input:checked')?.value, name = about ? about.name.slice(0, 60) : $('r-name').value.trim(), note = $('r-note').value.trim();
  if (name.length < 2) return reportState('bad_text');
  reportState('sending');
  let k = 'fail';
  try {
    const r = await fetch(DB + 'rpc/submit_report', { method: 'POST', headers: { apikey: DB_KEY, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(15000),
      body: JSON.stringify({ p_kind: about ? 'problem' : 'place', p_name: name, p_note: about ? [TEXT.ko.prob[what], note].filter(Boolean).join(' / ') : note, p_lat: +at.lat.toFixed(6), p_lng: +at.lng.toFixed(6), p_spot_id: about?.id ?? null, p_zone: zoneNow }) });
    if (r.ok) k = await r.json();
  } catch { /* offline or timed out: say so below */ }
  reportState(k in t('sent') ? k : 'fail');
});
$('r-close').addEventListener('click', () => $('report').close());
$('report').addEventListener('click', e => { if (e.target === $('report') && !$('r-name').value && !$('r-note').value) $('report').close(); });

// ---------- tabs and language ----------
function tab(n) {
  for (const k of ['near', 'rule']) {
    const on = k === n; $('p-' + k).hidden = !on; $('t-' + k).setAttribute('aria-selected', on); $('t-' + k).tabIndex = on ? 0 : -1;
  }
}
for (const k of ['near', 'rule']) {
  $('t-' + k).addEventListener('click', () => { tab(k); $('panel').scrollTop = 0; });
  $('t-' + k).addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = k === 'near' ? 'rule' : 'near'; tab(o); $('t-' + o).focus(); } });
}
const growText = () => { $('grow').textContent = t(document.querySelector('main').classList.contains('big') ? 'shrink' : 'grow'); };
$('grow').addEventListener('click', () => { $('grow').setAttribute('aria-expanded', document.querySelector('main').classList.toggle('big')); growText(); });
function speak() {
  document.documentElement.lang = lang; document.title = t('title');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  $('all').innerHTML = t('all'); $('all').setAttribute('aria-label', $('all').textContent);
  $('q').placeholder = t('search'); $('q').setAttribute('aria-label', t('search')); $('map').setAttribute('aria-label', t('title'));
  gpsLabel(); proof(); placeHere();
  for (const [l, x] of [['bus-name', t('mBus')], ['fuel-name', t('mFuel')], ['sight', nameText(16)], ['mrt-name', nameText(15)], ['area-name', areaText()]]) if (map?.getLayer(l)) map.setLayoutProperty(l, 'text-field', x);
  $('gist').innerHTML = t('gist');
  $('r-prob').innerHTML = `<legend>${t('probWhat')}</legend>` + Object.entries(t('prob')).map(([k, v]) => `<label><input type="radio" name="what" value="${k}" required>${v}</label>`).join('');
  $('lang').textContent = lang === 'ko' ? 'EN' : '한국어'; $('lang').lang = lang === 'ko' ? 'en' : 'ko'; growText();
  $('chips').innerHTML = REGIONS.map(([n, en, ko]) => `<button type="button" data-n="${esc(n)}">${esc((lang === 'ko' && (ko || koName(n))) || en || n)}</button>`).join('');
  const open = spots.filter(s => s.kind === 'open').length;
  if (spots.length) $('src').textContent = t('src')(meta, open.toLocaleString('en'), spots.filter(s => s.kind === 'reported').length);
  draw();
}
$('lang').addEventListener('click', () => { lang = lang === 'ko' ? 'en' : 'ko'; store.set('lang', lang); speak(); });

// ---------- start ----------
async function load(f) { const r = await fetch(f); if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }
speak();
try { startMap(); } catch (e) { console.error(e); map = null; toast(t('noMap')); }
Promise.all(['spots', 'places', 'zones', 'bans', 'tiles/index'].map(n => load(`data/${n}.json`))).then(([s, p, z, b, i]) => {
  spots = s.spots; meta = s; places = p; have = new Set(i);
  zones = [...z.features, ...b.features].map(({ properties: { k }, geometry: { type, coordinates: c } }) => type === 'LineString' ? { k, lines: [c] } : type === 'MultiLineString' ? { k, lines: c } : { k, polys: type === 'Polygon' ? [c] : c });
  map?.getSource('names')?.setData(nameData());
  // A place saved by an older version may have an older position.
  const now = isNamed(ref) && places.find(x => x[0] === ref.raw && x[1] === ref.k); if (now) store.set('ref', ref = placeRef(now));
  speak(); refreshPins(); loadView(); showTarget().then(b => { if (b && !touched) frame(b, { animate: false }); });
  loadReports().catch(e => console.warn('No visitor reports:', e.message));
}).catch(e => { console.error(e); $('list').innerHTML = `<li class="none">${t('noData')}</li>`; });
// Pick up live location where it was left, but never trigger the permission question on opening.
if (store.get('live') && window.top === window) navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted' && live === null) startLive(); }).catch(() => {});
if (location.protocol === 'https:' && window.top === window) navigator.serviceWorker?.register('sw.js').catch(() => {});
}
