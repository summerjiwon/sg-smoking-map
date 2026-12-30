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
    title: '싱가포르 흡연구역 지도', gps: '내 위치', gpsBusy: '찾는 중', gpsStop: '실시간 끄기', gpsBack: '내 위치로', live: (a, h) => ` (실시간, 오차 약 ${a}m, ${h} 기준)`, rough: 'GPS 오차가 커서 판정이 틀릴 수 있습니다. 하늘이 트인 곳에서 잠시 기다려 주세요.', dirs: ['북쪽', '북동쪽', '동쪽', '남동쪽', '남쪽', '남서쪽', '서쪽', '북서쪽'], all: '<i>싱가포르 </i>전체', tabNear: '가까운 곳', tabGo: '길찾기', tabRule: '흡연 규칙', grow: '크게 보기', shrink: '지도 보기',
    search: '역, 호텔, 주소 검색', where: '어디에서 찾을까요?', whereHelp: '지역을 고르거나, 검색하거나, 지도를 누르세요.', gist: '<b>지정 흡연구역에서만 되는 곳은 오차드로드, 공항, 공원, 해변, 대학입니다.</b> 다른 동네는 지붕 없는 야외에서 대체로 피울 수 있습니다.', legend: '지도에 표시',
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
    src: (m, c, r) => `지정 흡연구역 ${m.dsa + m.airport + m.parks + m.sentosa + m.ntu}곳: 오차드로드 ${m.dsa}곳(환경청 NEA, ${m.updated}), 창이공항 ${m.airport}곳, 공원 ${m.parks}곳(NEA 2022년 목록), 센토사 ${m.sentosa}곳, 난양공대 ${m.ntu}곳. 비공식 ${r}곳: OpenStreetMap 등록 장소와 방문자 제보. 야외 주차장 ${c}곳: 주택개발청(HDB) 자료와 OpenStreetMap. 싱가포르 전체의 공식 흡연구역 목록은 공개되어 있지 않아 빠진 곳이 있습니다. 금연구역: NEA, 국립공원청(NParks), OpenStreetMap. 노란 땅은 건물, 금연구역, 차도, 공사장 등을 뺀 야외를 계산해서 칠한 것이라 실제와 다를 수 있습니다. 바탕 지도, 길찾기, 주소 검색: OneMap(싱가포르 국토청). 푸드센터: NEA. MRT 출구와 버스 정류장: 육상교통청(LTA). 버스 번호: OpenStreetMap. 편의점과 마트: 큰 체인만 표시하며 문을 닫은 곳이 섞여 있을 수 있습니다(Overture Maps). 정부 자료는 data.gov.sg에서 받았습니다. 현장 표지판을 우선하세요. 정부 기관이 만든 앱이 아닙니다.`,
    tell: '흡연구역 제보하기', tellTap: '제보할 지점을 지도에서 눌러 주세요.', tellZoom: '지도를 확대했습니다. 정확한 지점을 한 번 더 눌러 주세요.', wrong: '정보가 틀려요', fromUser: '방문자 제보',
    repTitle: '흡연구역 제보', probTitle: '틀린 정보 알리기', repAt: { gps: '위치: 지금 내 위치 (파란 점)', tap: '위치: 지도에서 누른 지점 (파란 점)' }, repName: '장소 이름', repNameEg: '예: 라우파삿 동쪽 출입구 옆', repMore: '설명 (선택)', repMoreEg: '찾아가는 방법, 재떨이나 표지판이 있는지', probWhat: '무엇이 틀렸나요?',
    prob: { gone: '흡연 장소가 없어졌어요', banned: '금연 표지판이 있어요', moved: '위치가 달라요', other: '다른 문제예요' }, repWarn: z => `이 지점은 앱에서 "${z}"로 나옵니다. 흡연구역 표지판이 있을 때만 제보해 주세요.`, repPrivacy: '확인한 뒤에 지도에 반영합니다. 이름이나 연락처는 적지 마세요.', send: '보내기', sending: '보내는 중', close: '닫기',
    sent: { ok: '보냈습니다. 고맙습니다. 확인한 뒤에 반영합니다.', bad_text: '장소 이름은 2자에서 60자 사이로 적어 주세요.', bad_place: '싱가포르 안쪽 위치만 제보할 수 있습니다.', fail: '보내지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.' },
    kind: { mrt: 'MRT 역', mall: '쇼핑몰', hotel: '호텔', food: '푸드센터', airport: '공항', area: '지역', spot: '명소', addr: '주소', official: '흡연구역', open: '주차장', reported: '비공식' }, seeking: '주소를 찾는 중',
    endFrom: '출발', endTo: '도착', endNone: '선택해 주세요', swap: '출발과 도착 바꾸기', askFor: { from: '출발지를 위에서 검색하거나 지도를 눌러 주세요.', to: '도착지를 위에서 검색하거나 지도를 눌러 주세요.' }, askSearch: { from: '출발지 검색', to: '도착지 검색' }, useGps: '내 위치에서 출발',
    walking: '도보', transit: '버스·MRT', leave: '출발 시각 (싱가포르)', leaveNow: '지금으로', routing: '경로를 찾는 중', locating: '내 위치를 찾는 중', again: '다시 찾기', inGmap: '구글 지도로 열기',
    goErr: { same: '출발지와 도착지가 같습니다.', none: '두 곳을 잇는 길을 찾지 못했습니다. 출발지나 도착지를 도로 가까이로 옮겨 보세요.', busy: '지금 요청이 많습니다. 1분 뒤에 다시 눌러 주세요.', token: '지금은 길찾기를 쓸 수 없습니다. 구글 지도로 열어 주세요.', onemap: 'OneMap이 응답하지 않습니다. 잠시 뒤에 다시 눌러 주세요.', offline: '인터넷에 연결되지 않았습니다. 연결한 뒤에 다시 눌러 주세요.' },
    noRide: '이 시각에는 버스와 MRT가 없습니다. 출발 시각을 바꿔 보세요. 보통 새벽 5시 반쯤부터 자정 무렵까지 다닙니다.', noRideNear: '가까워서 걷는 편이 빠릅니다.',
    mins: m => m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}`, fromTo: (a, b) => `${a} 출발, ${b} 도착`, arrive: a => `${a} 도착`, left: (m, d) => `${m} 남음, ${d}`,
    guideOn: '안내 시작', guideBack: '안내 이어서 하기', guideOff: '끝내기', whole: '전체 경로', prev: '이전 단계', next: '다음 단계', onWay: '가는 길의 흡연구역', onWayGap: d => d === '0m' ? '길가' : `길에서 ${d}`,
    goNote: '경로는 OneMap(싱가포르 국토청) 자료이고 시각은 시간표 기준입니다. 길찾기를 쓰면 출발지와 도착지 좌표가 OneMap으로 전달됩니다.',
    turn: { go: d => `${d}으로 출발`, l: '왼쪽으로 꺾기', r: '오른쪽으로 꺾기', fl: '왼쪽 길로 가기', fr: '오른쪽 길로 가기', sl: '왼쪽으로 크게 꺾기', sr: '오른쪽으로 크게 꺾기', u: '뒤로 돌아가기', c: '계속 직진', end: '도착' },
    ahead: (d, x) => `${d} 앞 ${x}`, nowDo: x => `지금 ${x}`, toGo: (d, x) => `${x}까지 ${d}`, then: (x, d) => `그다음 ${d} 가서 ${x}`, thenEnd: (x, d) => `그다음 ${x}까지 ${d}`, here: '도착했습니다', lost: '길에서 벗어났습니다', lostNow: '길에서 벗어나 다시 찾는 중입니다', noFix: '내 위치를 기다리는 중', noFixSub: '지하에서는 위치가 잡히지 않습니다. 화살표로 다음 단계를 보세요.', stale: x => `위치 신호가 약합니다. 지금 표시는 ${x} 위치입니다.`, staleRide: (x, y) => `위치 신호가 약합니다. ${x} 도착 예정 ${y}`, at: '지금 위치: ',
    busStop: '버스 정류장', station: 'MRT 역', goal: '도착지', walkTo: x => `${x}까지 걷기`, takeBus: n => `${n}번 버스 타기`, takeTrain: (n, c) => `${n}선(${c}) 타기`, toward: x => `다음 역이 ${x}인 방향`, towardEnd: (x, y) => `${x} 방향, 다음 역은 ${y}`, byExit: x => `${x}가 가장 가깝습니다`, buses: n => `버스 ${n}`, goalFlag: '도착지', goHere: '여기로 길찾기', off: (n, x) => `${n}정거장 뒤 ${x}에서 내리기`, offNext: '다음 정류장에서 내리기', offNextTrain: '다음 역에서 내리기', offIn: n => `${n}정거장 뒤 내리기`, nextIs: (x, y) => `다음은 ${x}, 내릴 곳은 ${y}`, due: x => `${x} 예정`,
    lines: { NS: '빨간색', EW: '초록색', CG: '초록색', NE: '보라색', CC: '주황색', CE: '주황색', DT: '파란색', TE: '갈색', LRT: '회색' }, rides: '주변 MRT 역과 버스 정류장', exitNo: n => /^\d/.test(n) ? `${n}번 출구` : `${n}출구`,
    v: { orchard: ['오차드로드 금연구역 안', '길거리에서 피우면 벌금입니다. 아래 지정 흡연구역으로 가세요.'], park: ['공원 금연구역 안', '공원 안 지정 흡연구역으로 가거나 공원 밖으로 나가세요.'], fuel: ['주유소 바로 옆', '불이 날 위험이 있으니 피우지 마세요. 주유소에서 완전히 벗어나세요.'], pcn: ['공원 산책로 위로 보입니다', '공원을 잇는 산책로(park connector)는 금연입니다. 산책로에서 벗어나세요.'], school: ['학교 부지나 그 둘레 5m 안', '학교와 주변 5m는 금연입니다. 대학은 교내 지정 흡연구역에서만 됩니다.'], hospital: ['병원 부지 안', '병원 부지 전체가 금연입니다.'],
      sport: ['경기장 안', '경기장 부지는 금연입니다.'], play: ['놀이터 안', '놀이터와 운동 공간은 금연입니다.'], water: ['저수지나 하천 금연구역 안', '저수지와 정비된 하천 구간(ABC Waters)은 금연입니다.'], beach: ['금연 해변 안', '센토사 해변 3곳을 포함해 해변 10곳이 금연입니다. 근처 지정 흡연구역으로 가세요.'], term: ['버스·페리 터미널 안', '터미널은 부지 전체가 금연입니다.'], building: ['건물 안으로 보입니다', '실내는 금연입니다. 출입구에서 5m 이상 떨어진 야외로 나가세요.'],
      cover: ['지붕 있는 보행로나 육교로 보입니다', '지붕 있는 통로, 육교, 지하보도는 금연입니다.'], bus: ['버스 정류장 바로 옆', '정류장 지붕 끝에서 5m 넘게 떨어지세요.'], near: ['건물에서 5m 이내', '상가, 사무실, 공공건물의 출입구와 창문, 환기구에서 5m 이내는 금연입니다. 조금 더 떨어지세요.'], none: ['표시된 금연구역 밖', '지붕 없는 야외는 대체로 가능합니다. 건물 출입구와 버스 정류장 5m 이내, 지붕 있는 통로는 금지입니다.'],
      town: ['이 동네는 야외에서 대체로 피울 수 있습니다', '지붕이 없고, 건물과 버스 정류장에서 5m 넘게 떨어진 곳이면 됩니다. 지도를 확대하면 보이는 노란 땅이 그런 곳입니다. 길가 쓰레기통 중에 재떨이가 달린 것이 많으니 그 옆이 좋습니다.'], airport: ['공항에서는 지정 흡연구역에서만', '터미널마다 있습니다. 아래 목록에서 터미널을 누르면 자세한 위치가 나옵니다.'] }, townRed: '바로 옆 오차드로드 금연구역(붉은 부분)에서는 지정 흡연구역만 됩니다.',
  },
  en: {
    title: 'Singapore Smoking Map', gps: 'Near me', gpsBusy: 'Locating', gpsStop: 'Stop live', gpsBack: 'Recentre', live: (a, h) => ` (live, within about ${a}m, at ${h})`, rough: 'GPS is not precise right now, so this may be wrong. Wait a moment under open sky.', dirs: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'], all: 'All<i> of Singapore</i>', tabNear: 'Nearby', tabGo: 'Directions', tabRule: 'Rules', grow: 'Expand', shrink: 'Show map',
    search: 'Search station, hotel or address', where: 'Where are you headed?', whereHelp: 'Pick an area, search, or tap the map.', gist: '<b>Only Orchard Road, the airport, parks, beaches and universities limit you to designated areas.</b> Elsewhere, smoking in the open air is generally allowed.', legend: 'Show on map',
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
    src: (m, c, r) => `${m.dsa + m.airport + m.parks + m.sentosa + m.ntu} designated smoking areas: ${m.dsa} on Orchard Road (NEA, ${m.updated}), ${m.airport} at Changi Airport, ${m.parks} in parks (NEA list of 2022), ${m.sentosa} on Sentosa and ${m.ntu} at NTU. ${r} unofficial places: OpenStreetMap and visitor reports. ${c} open car parks: HDB data and OpenStreetMap. No official list covers all of Singapore, so some areas are missing. No-smoking areas: NEA, NParks and OpenStreetMap. The yellow ground is calculated: open land minus buildings, no-smoking areas, roads, building sites and the like, so it can be wrong. Base map, directions and address search: OneMap (Singapore Land Authority). Food centres: NEA. MRT exits and bus stops: LTA. Bus numbers: OpenStreetMap. Convenience stores and supermarkets: large chains only, and some may have closed (Overture Maps). Government data comes from data.gov.sg. Signs on site come first. This app is not made by any government agency.`,
    tell: 'Report a smoking area', tellTap: 'Tap the exact spot on the map.', tellZoom: 'Zoomed in. Tap the exact spot once more.', wrong: 'Report a problem', fromUser: 'Reported by a visitor',
    repTitle: 'Report a smoking area', probTitle: 'Report a problem', repAt: { gps: 'Location: where you are now (blue dot)', tap: 'Location: the point you tapped (blue dot)' }, repName: 'Name of the place', repNameEg: 'e.g. Beside the east entrance of Lau Pa Sat', repMore: 'Details (optional)', repMoreEg: 'How to find it, whether there is an ashtray or a sign', probWhat: 'What is wrong?',
    prob: { gone: 'The smoking spot is gone', banned: 'There is a no-smoking sign', moved: 'It is in a different place', other: 'Something else' }, repWarn: z => `The app shows this point as "${z}". Report it only if there is a smoking area sign.`, repPrivacy: 'Reports are checked before they go on the map. Please leave out names and contact details.', send: 'Send', sending: 'Sending', close: 'Close',
    sent: { ok: 'Sent. Thank you. It will be checked before it goes on the map.', bad_text: 'Use 2 to 60 characters for the name.', bad_place: 'Only places in Singapore can be reported.', fail: 'Could not send. Check your connection and try again.' },
    kind: { mrt: 'MRT station', mall: 'Mall', hotel: 'Hotel', food: 'Food centre', airport: 'Airport', area: 'Area', spot: 'Landmark', addr: 'Address', official: 'Smoking area', open: 'Car park', reported: 'Unofficial' }, seeking: 'Looking for addresses',
    endFrom: 'From', endTo: 'To', endNone: 'Choose a place', swap: 'Swap start and destination', askFor: { from: 'Search for the starting point above, or tap it on the map.', to: 'Search for the destination above, or tap it on the map.' }, askSearch: { from: 'Search starting point', to: 'Search destination' }, useGps: 'Start from my location',
    walking: 'Walk', transit: 'Bus, MRT', leave: 'Leave at (Singapore time)', leaveNow: 'Now', routing: 'Finding a route', locating: 'Finding your location', again: 'Try again', inGmap: 'Open in Google Maps',
    goErr: { same: 'Start and destination are the same.', none: 'No way found between these two points. Try a point closer to a road.', busy: 'Too many requests right now. Try again in a minute.', token: 'Directions are not available right now. Please use Google Maps.', onemap: 'OneMap is not answering. Try again in a moment.', offline: 'You are offline. Connect and try again.' },
    noRide: 'No buses or trains at this time. Try another departure time. They usually run from about 5.30am to around midnight.', noRideNear: 'It is close, so walking is faster.',
    mins: m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`, fromTo: (a, b) => `Leave ${a}, arrive ${b}`, arrive: a => `arrive ${a}`, left: (m, d) => `${m} left, ${d}`,
    guideOn: 'Start', guideBack: 'Resume', guideOff: 'End', whole: 'Whole route', prev: 'Previous step', next: 'Next step', onWay: 'Smoking areas on the way', onWayGap: d => d === '0m' ? 'on the way' : `${d} off the route`,
    goNote: 'Routes come from OneMap (Singapore Land Authority), and times from the timetable. When you use directions, the coordinates of your start and destination are sent to OneMap.',
    turn: { go: d => `Head ${d}`, l: 'Turn left', r: 'Turn right', fl: 'Keep left', fr: 'Keep right', sl: 'Turn sharp left', sr: 'Turn sharp right', u: 'Turn back', c: 'Go straight on', end: 'Arrive' },
    ahead: (d, x) => `${x} in ${d}`, nowDo: x => `${x} now`, toGo: (d, x) => `${d} to ${x}`, then: (x, d) => `Then ${x[0].toLowerCase()}${x.slice(1)} after ${d}`, thenEnd: (x, d) => `Then ${d} to ${x}`, here: 'You have arrived', lost: 'You are off the route', lostNow: 'Off the route, finding a new one', noFix: 'Waiting for your location', noFixSub: 'There is no signal underground. Use the arrows to see the next step.', stale: x => `Weak location signal. Showing where you were at ${x}.`, staleRide: (x, y) => `Weak location signal. Due at ${x} at ${y}`, at: 'Where you are: ',
    busStop: 'the bus stop', station: 'the MRT station', goal: 'your destination', walkTo: x => `Walk to ${x}`, takeBus: n => `Take bus ${n}`, takeTrain: (n, c) => `Take the ${n} line (${c})`, toward: x => `Next station ${x}`, towardEnd: (x, y) => `Towards ${x}, next station ${y}`, byExit: x => `${x} is closest`, buses: n => `bus ${n}`, goalFlag: 'Destination', goHere: 'Directions to here', off: (n, x) => `Get off at ${x}, ${n === 1 ? 'the next stop' : `${n} stops`}`, offNext: 'Get off at the next stop', offNextTrain: 'Get off at the next station', offIn: n => `Get off in ${n} stops`, nextIs: (x, y) => `Next ${x}, get off at ${y}`, due: x => `due ${x}`,
    lines: { NS: 'red', EW: 'green', CG: 'green', NE: 'purple', CC: 'orange', CE: 'orange', DT: 'blue', TE: 'brown', LRT: 'grey' }, rides: 'MRT stations and bus stops nearby', exitNo: n => `Exit ${n}`,
    v: { orchard: ['Inside the Orchard Road No Smoking Zone', 'Smoking on the street is an offence here. Use one of the designated areas below.'], park: ['Inside a no-smoking park', 'Use a designated smoking area in the park, or leave the park.'], fuel: ['Right by a petrol station', 'Do not smoke here: fire risk. Move well away from the station.'], pcn: ['This looks like a park connector', 'Park connectors, the paths between parks, are smoke-free. Step away from the path.'], school: ['Inside school grounds or within 5m', 'Schools and the 5m around them are smoke-free. Universities allow only their designated areas.'], hospital: ['Inside hospital grounds', 'The whole compound is smoke-free.'],
      sport: ['Inside a stadium', 'Stadium grounds are smoke-free.'], play: ['Inside a playground', 'Playgrounds and exercise areas are smoke-free.'], water: ['Inside a no-smoking reservoir or waterway', 'Reservoirs and the ABC Waters stretches of rivers and canals are smoke-free.'], beach: ['On a no-smoking beach', 'Ten beaches are smoke-free, including the three on Sentosa. Use a designated area nearby.'], term: ['Inside a bus or ferry terminal', 'The whole terminal is smoke-free.'], building: ['This looks like the inside of a building', 'Indoors is smoke-free. Go outside, at least 5m from the entrance.'],
      cover: ['This looks like a covered walkway or bridge', 'Covered walkways, overhead bridges and underpasses are smoke-free.'], bus: ['Right next to a bus stop', 'Move more than 5m away from the edge of the shelter.'], near: ['Within 5m of a building', 'Smoking is banned within 5m of the entrances, windows and vents of shops, offices and public buildings. Move a little farther away.'], none: ['Outside the marked no-smoking areas', 'Unsheltered outdoor space is generally fine. Stay 5m from building entrances and bus stops, and out of covered walkways.'],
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
if (saved && isFinite(saved.lat) && isFinite(saved.lng)) ref = { raw: saved.raw ?? saved.name, k: saved.k, lat: saved.lat, lng: saved.lng, ...(saved.sub && { sub: saved.sub }) };
for (const k of ['official', 'open', 'reported']) { const on = store.get('show.' + k); if (on !== null) $('k-' + k).checked = on; }

const metres = (a, b) => {
  const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r;
  return Math.hypot(x, y) * 6371000;
};
const dist = m => m < 995 ? `${Math.round(m / 10) * 10}m` : `${(m / 1000).toFixed(1)}km`;
// Streets are longer than a straight line: assume 1.3 times, at 75 m a minute.
const walk = m => { const w = Math.max(1, Math.round(m * 1.3 / 75)); return w > 60 ? '' : t('walk')(w); };
const way = s => { const y = s.lat - ref.lat, x = (s.lng - ref.lng) * Math.cos(ref.lat * Math.PI / 180); return [s.m > 15 ? t('dirs')[(Math.round(Math.atan2(x, y) / (Math.PI / 4)) + 8) % 8] : '', walk(s.m)].filter(Boolean).join(', '); };
const koName = n => places.find(p => p[0] === n)?.[4];
const nameOf = r => r.k === 'gps' ? t('mine') : r.k === 'tap' ? t('tapped') : (lang === 'ko' && koName(r.raw) ? `${koName(r.raw)}(${r.raw})` : r.raw);
const refName = () => nameOf(ref);
const visible = () => spots.filter(s => $('k-' + s.kind).checked);

// ---------- detail squares: open ground, buildings, paths, covered walkways, bus stops, shops, station exits ----------
const S = 0.03, X0 = 103.59, Y0 = 1.15, MAXCELLS = 12, cells = new Map();
let have = new Set(), nearData = { type: 'FeatureCollection', features: [] };
const cellOf = (lng, lat) => [Math.floor((lng - X0) / S + 1e-9), Math.floor((lat - Y0) / S + 1e-9)];
function decode(d, cx, cy) {
  const ox = Math.round((X0 + cx * S) * 1e5), oy = Math.round((Y0 + cy * S) * 1e5);
  const line = a => { const o = []; let x = 0, y = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push([(ox + x) / 1e5, (oy + y) / 1e5]); } return o; };
  const f = (type, coordinates, properties) => ({ type: 'Feature', properties, geometry: { type, coordinates } });
  const at = (x, y) => [(ox + x) / 1e5, (oy + y) / 1e5], bus = d.t.map(([x, y, code, name, nos, x2, y2]) => ({ at: at(x, y), also: x2 === undefined ? null : at(x2, y2), code, name, nos: nos ? nos.split(',') : [] })), exits = d.x.map(([n, x, y]) => ({ n, at: at(x, y) }));
  const cover = d.c.map(line), blds = d.b.map(([n, ...r]) => ({ n, rings: r.map(line) }));
  return { bus, exits, cover, blds, features: [...d.y.map(r => f('Polygon', r.map(line), { k: 'open' })),
    ...blds.map(b => f('Polygon', b.rings, b.n ? { k: 'b', n: b.n } : { k: 'b' })),
    f('MultiLineString', d.s.map(line), { k: 'path', c: 1 }), f('MultiLineString', d.p.map(line), { k: 'path', c: 2 }),
    f('MultiLineString', cover, { k: 'cover' }), ...bus.map(b => f('Point', b.at, { k: 'bus', n: b.nos.join(', ') })),
    ...d.m.map(([n, x, y]) => f('Point', at(x, y), { k: 'shop', n })), ...exits.map(x => f('Point', x.at, { k: 'exit', n: x.n }))] };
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
async function squares(p, d) {
  const ks = new Map([[0, 0], [-d, -d], [-d, d], [d, -d], [d, d]].map(([x, y]) => cellOf(p.lng + x, p.lat + y)).map(c => [c.join(), c]));
  return (await Promise.all([...ks.values()].map(c => getCell(...c)))).filter(Boolean);
}
const buildingsNear = async (p, gap = 0) => (await squares(p, .0015)).flatMap(c => c.blds.filter(b => inPoly(p, b.rings) || gap && lineGap(p, b.rings[0]) < gap));
const buildingsAt = p => buildingsNear(p);
async function judge(p) {
  const z = zoneAt(p); if (z) return z;
  const cs = await squares(p, .0002), some = (k, f) => cs.some(c => c[k].some(f)), within = (at, m) => !!at && metres(p, llOf(at)) <= m; if (!cs.length) return 'none';
  const by = await buildingsNear(p, 5); if (by.some(b => inPoly(p, b.rings))) return 'building';
  if (some('cover', l => lineGap(p, l) < 2.5)) return 'cover';
  // The list has one point for each bus stop, but the shelter is about 10 m long and the 5 m count from its edge. For some stops the sources disagree about the place: careful with both.
  if (some('bus', b => within(b.at, 10) || within(b.also, 10))) return 'bus';
  return by.length || some('exits', e => within(e.at, 5)) ? 'near' : 'none';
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

// An embedded page may not talk to our server: there the links to Google Maps stay.
const EMBEDDED = window.top !== window, CAN_GO = !EMBEDDED;

// ---------- map style ----------
const isDark = () => { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
const ICON = { official: 'dsa', open: 'open', reported: 'rep' };
// Stations, sights and food centres, and every other place that has a Korean name.
const nameData = () => ({ type: 'FeatureCollection', features: places.filter(p => p[4] || ['mrt', 'food', 'spot'].includes(p[1])).map(([n, k, lat, lng, ko]) => ({ type: 'Feature', properties: ko ? { k, n, ko } : { k, n }, geometry: { type: 'Point', coordinates: [lng, lat] } })) });
// In Korean, the Korean name; from the given zoom on also the name on the street signs. OneMap writes that one itself.
const nameText = z => onemap ? ['step', ['zoom'], lang === 'ko' ? ['coalesce', ['get', 'ko'], ['get', 'n']] : ['get', 'n'], 16, lang === 'ko' ? ['coalesce', ['get', 'ko'], ''] : ''] : lang === 'ko' ? ['step', ['zoom'], ['coalesce', ['get', 'ko'], ['get', 'n']], z, ['case', ['has', 'ko'], ['format', ['get', 'ko'], {}, '\n', {}, ['get', 'n'], { 'font-scale': .85 }], ['get', 'n']]] : ['get', 'n'];
const stationText = () => onemap ? lang === 'ko' ? ['coalesce', ['get', 'ko'], ''] : '' : nameText(15);
const areaText = () => { const ko = lang === 'ko' ? [...new Map(places.filter(p => p[4]).map(p => [p[0], p[4]]))].flat() : []; return ko.length ? ['match', ['get', 'n'], ...ko, ['get', 'n']] : onemap ? ['step', ['zoom'], ['get', 'n'], 11, ''] : ['get', 'n']; };
// While a way is shown, only the smoking areas along it have w: the others would hide it from afar.
const spotData = () => { const p = going() && !wants && plan(), by = p && new Set(onWay(p).map(x => x.s.id)); return { type: 'FeatureCollection', features: visible().map(s => ({
  type: 'Feature', properties: { id: s.id, name: s.name, icon: ICON[s.kind], o: s.kind === 'open' ? 1 : 0, w: !by || by.has(s.id) || s.lat === ends.to.lat && s.lng === ends.to.lng ? 1 : 0 }, geometry: { type: 'Point', coordinates: [s.lng, s.lat] } })) }; };

// The map underneath is OneMap, the free map of the Singapore Land Authority. Its pictures need no key and are shown as they are: our own marks lie on top.
// Our own drawing takes over where OneMap cannot be reached: offline, or in an embedded page.
const SHARP = devicePixelRatio >= 1.5;
let onemap = !EMBEDDED && navigator.onLine;
const picture = (z, x, y) => `https://www.onemap.gov.sg/maps/tiles/${isDark() ? 'Night' : 'Default'}${SHARP ? '_HD' : ''}/${z}/${x}/${y}.png`;

function style() {
  const d = isDark(), om = onemap;
  const c = om // the colours of OneMap, for the moment before a picture arrives
    ? d
      ? { sea: '#003753', land: '#19282f', other: '#19282f', park: '#1c3a2e', wood: '#1c3a2e', water: '#003753' }
      : { sea: '#6da8e4', land: '#fbf8f3', other: '#fbf8f3', park: '#ace2a4', wood: '#ace2a4', water: '#6da8e4' }
    : d
    ? { sea: '#15303c', land: '#24262a', out: '#4b4625', other: '#1e2023', park: '#26382b', wood: '#223226', water: '#1b3f50', major: '#5b5e66', mid: '#474a51', minor: '#383b41', path: '#4a4d54', build: '#31343a', rail: '#77707f' }
    : { sea: '#9fd0e3', land: '#f4f1e8', out: '#ffeda3', other: '#e6e2d6', park: '#c9e2b3', wood: '#d6e6c4', water: '#9fd0e3', major: '#ffffff', mid: '#ffffff', minor: '#ffffff', path: '#d4cdbd', build: '#e2dccd', rail: '#a99cb5' };
  Object.assign(c, d ? { text: '#dcdad2', halo: '#1a1b1e', red: '#ff7a75' } : { text: '#33353a', halo: '#ffffff', red: '#d92b20' });
  const k = (...v) => ['in', ['get', 'k'], ['literal', v]];
  const flat = n => ({ id: n, type: 'fill', source: 'base', filter: k(n), paint: { 'fill-color': c[n], 'fill-antialias': false } });
  // a width in metres on the ground, in pixels at each zoom
  const ground = m => ['interpolate', ['exponential', 2], ['zoom'], 12, m * .05233, 20, m * 13.397];
  const w = (...s) => ['interpolate', ['exponential', 1.6], ['zoom'], ...s];
  const line = { 'line-cap': 'round', 'line-join': 'round' };
  const edge = d ? '#1a1b1e' : '#cfc8b6', open = ['!', ['has', 'u']];
  const label = (size, extra) => ({ 'text-font': ['Noto Sans KR', 'sans-serif'], 'text-size': size, ...extra });
  const halo = (color, width) => ({ 'text-color': color, 'text-halo-color': c.halo, 'text-halo-width': width });
  const own = (...layers) => om ? [] : layers, pinFilter = o => ['all', ['==', ['get', 'o'], o], ['any', ['==', ['get', 'w'], 1], ['>=', ['zoom'], 15]]];
  return {
    version: 8,
    sources: {
      ...(om && { om: { type: 'raster', tiles: [picture('{z}', '{x}', '{y}')], tileSize: SHARP ? 128 : 256, minzoom: 11, maxzoom: SHARP ? 20 : 19, bounds: [103.596, 1.1443, 104.4309, 1.4835] } }),
      base: { type: 'geojson', data: 'data/base.json', tolerance: .3, attribution: '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>, <a href="https://overturemaps.org">Overture Maps</a>' },
      minor: { type: 'geojson', data: 'data/minor.json', tolerance: .3 },
      zones: { type: 'geojson', data: 'data/zones.json', tolerance: .2 },
      bans: { type: 'geojson', data: 'data/bans.json', tolerance: .2 },
      near: { type: 'geojson', data: nearData, tolerance: .2 },
      names: { type: 'geojson', data: nameData() },
      acc: { type: 'geojson', data: accData() },
      target: { type: 'geojson', data: targetData() },
      spots: { type: 'geojson', data: spotData() },
      route: { type: 'geojson', data: routeData() },
    },
    layers: [
      { id: 'sea', type: 'background', paint: { 'background-color': c.sea } },
      ...['other', 'land', 'wood', 'park', 'water'].map(flat),
      // Main roads of OneMap are yellow, and close up yellow means something else here: paler there.
      ...(om ? [{ id: 'om', type: 'raster', source: 'om', paint: { 'raster-fade-duration': 150, 'raster-saturation': d ? 0 : ['interpolate', ['linear'], ['zoom'], 14.6, 0, 15.4, -.4] } }] : []),
      // Close up, open ground where smoking is generally allowed is yellow.
      { id: 'out', type: 'fill', source: 'near', minzoom: 15.5, filter: k('open'), paint: { 'fill-color': om ? '#ffd100' : c.out, 'fill-opacity': om ? d ? .3 : .45 : 1, 'fill-antialias': false } },
      ...own({ id: 'build', type: 'fill', source: 'near', minzoom: 14, filter: k('b'), paint: { 'fill-color': c.build, 'fill-outline-color': d ? '#43464d' : '#cbc3b0' } }),
      { id: 'target', type: 'fill', source: 'target', paint: { 'fill-color': d ? '#6ea8ff' : '#0b57c2', 'fill-opacity': .38 } },
      { id: 'target-edge', type: 'line', source: 'target', layout: line, paint: { 'line-color': d ? '#6ea8ff' : '#0b57c2', 'line-width': 3.5 } },
      ...own({ id: 'path', type: 'line', source: 'near', minzoom: 15, filter: k('path'), layout: line, paint: { 'line-color': c.path, 'line-width': ['match', ['get', 'c'], 1, 3, 1.4] } }),
      { id: 'ban-park', type: 'fill', source: 'zones', minzoom: 11.5, filter: k('park'), paint: { 'fill-pattern': 'hatch', 'fill-opacity': .5 } },
      { id: 'ban-osm', type: 'fill', source: 'bans', minzoom: 12.5, filter: ['!', k('pcn')], paint: { 'fill-pattern': 'hatch', 'fill-opacity': .5 } },
      { id: 'ban-path', type: 'line', source: 'bans', minzoom: 13, filter: k('pcn'), layout: { 'line-join': 'round' }, paint: { 'line-pattern': 'hatch', 'line-opacity': .55, 'line-width': ['interpolate', ['exponential', 2], ['zoom'], 13, 2.5, 16, 5.5, 20, 80] } },
      ...own({ id: 'minor-edge', type: 'line', source: 'minor', minzoom: 13.5, filter: open, layout: line, paint: { 'line-color': edge, 'line-width': w(13, 1.6, 18, 17) } },
      { id: 'road-edge', type: 'line', source: 'base', minzoom: 12, filter: ['all', k('road'), open], layout: line, paint: { 'line-color': edge, 'line-width': w(12, ['match', ['get', 'c'], 1, 5, 2, 4, 3, 3.6, 4, 2.8, 2], 18, ['match', ['get', 'c'], 1, 32, 2, 30, 3, 28, 4, 24, 20]) } },
      { id: 'minor', type: 'line', source: 'minor', minzoom: 12.5, filter: open, layout: line, paint: { 'line-color': c.minor, 'line-width': w(13, .8, 18, 14) } },
      { id: 'under', type: 'line', source: 'base', maxzoom: 13.5, filter: ['all', k('road'), ['!', open]], layout: line, paint: { 'line-color': d ? '#4d4a40' : '#efe3c8', 'line-width': w(10, ['match', ['get', 'c'], 1, 1.6, 2, 1.1, .7], 13, ['match', ['get', 'c'], 1, 5, 2, 4, 2]) } },
      { id: 'road', type: 'line', source: 'base', filter: ['all', k('road'), open], layout: { ...line, 'line-sort-key': ['-', 0, ['get', 'c']] }, // main roads are yellowish on the overview, but close up yellow means something else
        paint: { 'line-color': ['interpolate', ['linear'], ['zoom'], 14.6, ['match', ['get', 'c'], 1, d ? '#7a6a3a' : '#f7d58a', 2, d ? '#66604b' : '#fbe8b9', 3, c.major, c.mid], 15.4, ['match', ['get', 'c'], 1, d ? '#6b6e76' : '#dcd8d0', 2, d ? '#5f626a' : '#ebe8e1', 3, c.major, c.mid]], 'line-width': w(10, ['match', ['get', 'c'], 1, 1.6, 2, 1.1, 3, .9, .4], 12, ['match', ['get', 'c'], 1, 3.6, 2, 2.8, 3, 2.4, 4, 1.8, 1.2], 18, ['match', ['get', 'c'], 1, 28, 2, 26, 3, 24, 4, 20, 17]) } }),
      { id: 'cover', type: 'line', source: 'near', minzoom: 16, filter: k('cover'), layout: line, paint: { 'line-color': c.red, 'line-opacity': .5, 'line-width': w(16, 2, 19, 9) } },
      { id: 'ban', type: 'fill', source: 'zones', filter: k('orchard'), paint: { 'fill-color': '#d92b20', 'fill-opacity': d ? .2 : .13 } },
      { id: 'ban-edge', type: 'line', source: 'zones', filter: k('orchard'), layout: line, paint: { 'line-color': c.red, 'line-width': w(10, 1.2, 14, 2.5) } },
      // 10 m on the ground
      { id: 'bus', type: 'circle', source: 'near', minzoom: 16, filter: k('bus'), paint: { 'circle-color': c.red, 'circle-opacity': .3, 'circle-stroke-color': c.red, 'circle-stroke-width': 1, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 16, 8.4, 19, 67] } },
      ...own({ id: 'rail', type: 'line', source: 'base', minzoom: 11, filter: k('rail'), paint: { 'line-color': c.rail, 'line-width': 1.6, 'line-dasharray': [3, 2] } },
      { id: 'road-name', type: 'symbol', source: 'base', minzoom: 14, filter: ['all', k('road'), open], layout: label(13, { 'symbol-placement': 'line', 'text-field': ['get', 'n'], 'symbol-spacing': 320 }), paint: { ...halo(c.text, 1.6), 'text-opacity': .85 } },
      { id: 'minor-name', type: 'symbol', source: 'minor', minzoom: 15.5, filter: open, layout: label(12, { 'symbol-placement': 'line', 'text-field': ['get', 'n'] }), paint: { ...halo(c.text, 1.5), 'text-opacity': .75 } },
      { id: 'build-name', type: 'symbol', source: 'near', minzoom: 16, filter: buildFilter(), layout: label(12, { 'text-field': ['get', 'n'], 'text-max-width': 8 }), paint: halo(c.text, 1.4) }),
      // The way: above everything on the ground, below the names and pins. Walks are dotted.
      { id: 'way-case', type: 'line', source: 'route', filter: k('walk', 'ride'), layout: line, paint: { 'line-color': '#fff', 'line-opacity': ['get', 'o'], 'line-width': w(12, 7, 17, 13) } },
      { id: 'way-ride', type: 'line', source: 'route', filter: k('ride'), layout: line, paint: { 'line-color': ['get', 'c'], 'line-opacity': ['get', 'o'], 'line-width': w(12, 4, 17, 8) } },
      { id: 'way-walk', type: 'line', source: 'route', filter: k('walk'), layout: line, paint: { 'line-color': ['get', 'c'], 'line-opacity': ['get', 'o'], 'line-width': w(12, 4, 17, 8), 'line-dasharray': [0, 1.7] } },
      { id: 'way-stop', type: 'circle', source: 'route', filter: k('via', 'stop'), paint: { 'circle-color': '#fff', 'circle-stroke-color': ['get', 'c'], 'circle-radius': ['match', ['get', 'k'], 'via', 2.5, 6], 'circle-stroke-width': ['match', ['get', 'k'], 'via', 1.5, 3.5] } },
      // close up, say what the red circles are
      { id: 'bus-name', type: 'symbol', source: 'near', minzoom: 17.2, filter: k('bus'), layout: label(12, { 'text-field': t('mBus'), 'text-anchor': 'top', 'text-offset': ['interpolate', ['exponential', 2], ['zoom'], 17, ['literal', [0, 1.5]], 19, ['literal', [0, 5.7]]] }), paint: halo(c.red, 1.6) },
      { id: 'fuel-name', type: 'symbol', source: 'bans', minzoom: 16.5, filter: k('fuel'), layout: label(12, { 'text-field': t('mFuel'), 'text-anchor': 'bottom', 'text-offset': [0, -1.2] }), paint: halo(c.red, 1.6) },
      // Later layers get their place first, so names of sights move out of the way of shops and exits.
      { id: 'sight', type: 'symbol', source: 'names', minzoom: 14.5, filter: nameFilter('spot', 'food', 'mall', 'hotel'), layout: label(13, { 'icon-image': ['match', ['get', 'k'], 'food', 'food', 'spot', 'sight', ''], 'icon-size': ['interpolate', ['linear'], ['zoom'], 14.5, .6, 17, 1], 'text-field': nameText(16), 'text-optional': true, 'text-max-width': 9,
        'text-variable-anchor-offset': ['match', ['get', 'k'], ['spot', 'food'], ['literal', ['top', [0, .95], 'bottom', [0, -.95], 'left', [1.1, 0], 'right', [-1.1, 0]]], ['literal', ['center', [0, 0], 'top', [0, .8], 'bottom', [0, -.8]]]] }), paint: halo(c.text, 1.8) },
      { id: 'shop', type: 'symbol', source: 'near', minzoom: 16, filter: k('shop'), layout: label(13, { 'icon-image': 'shop', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 16, .7, 17.5, 1], 'text-field': ['get', 'n'], 'text-optional': true, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 8 }), paint: halo(c.text, 1.8) },
      { id: 'exit', type: 'symbol', source: 'near', minzoom: 16, filter: k('exit'), layout: label(12, { 'icon-image': 'exit', 'icon-allow-overlap': true, 'text-field': ['get', 'n'], 'text-allow-overlap': true }), paint: { 'text-color': '#fff' } },
      { id: 'way-name', type: 'symbol', source: 'route', filter: k('stop'), layout: label(14, { 'text-field': ['get', 'n'], 'text-variable-anchor-offset': ['literal', ['top', [0, .8], 'bottom', [0, -.8], 'left', [.8, 0], 'right', [-.8, 0]]], 'text-max-width': 9 }), paint: halo(d ? '#fff' : '#16171a', 2) },
      // how far off the GPS may be, to scale
      { id: 'acc', type: 'circle', source: 'acc', paint: { 'circle-color': '#0b57c2', 'circle-opacity': .14, 'circle-stroke-color': '#0b57c2', 'circle-stroke-width': 1, 'circle-stroke-opacity': .5, 'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 0, ['*', ['get', 'a'], 1.2776e-5], 22, ['*', ['get', 'a'], 53.586]] } },
      { id: 'dots-open', type: 'circle', source: 'spots', maxzoom: 14, filter: pinFilter(1), paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 1.4, 11, 2.2, 14, 5.5], 'circle-color': '#1668c7', 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 11, 0, 13, 1.2] } },
      ...own({ id: 'mrt', type: 'circle', source: 'names', minzoom: 12, filter: nameFilter('mrt'), paint: { 'circle-radius': 4, 'circle-color': '#7b3f98', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } }),
      { id: 'mrt-name', type: 'symbol', source: 'names', minzoom: 12.5, filter: nameFilter('mrt'), layout: label(14, { 'text-field': stationText(), 'text-offset': [0, .6], 'text-anchor': 'top', 'text-max-width': 9 }), paint: halo(d ? '#d9b8ea' : '#5f2a7a', 1.8) },
      { id: 'area-name', type: 'symbol', source: 'base', minzoom: 9.8, maxzoom: 12.5, filter: k('area'), layout: label(13, { 'text-field': areaText(), 'text-max-width': 7 }), paint: halo(c.text, 1.8) },
      { id: 'dots', type: 'circle', source: 'spots', maxzoom: 12.5, filter: pinFilter(0), paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 3.5, 13, 7], 'circle-color': ['match', ['get', 'icon'], 'dsa', '#ffd100', '#fff'], 'circle-stroke-color': '#16171a', 'circle-stroke-width': 1.6 } },
      { id: 'pins-open', type: 'symbol', source: 'spots', minzoom: 14, filter: pinFilter(1), layout: { 'icon-image': 'open', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 14, .5, 17, .9] } },
      { id: 'pins', type: 'symbol', source: 'spots', minzoom: 12.5, filter: pinFilter(0), layout: label(13, { 'icon-image': ['get', 'icon'], 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 13, .62, 16, 1], 'text-field': ['step', ['zoom'], '', 15.5, ['get', 'name']], 'text-optional': true, 'text-offset': [0, 1.3], 'text-anchor': 'top', 'text-max-width': 11 }), paint: halo(d ? '#fff' : '#16171a', 2) },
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
  const spot = document.createElement('div'); spot.className = 'here';
  here = new maplibregl.Marker({ element: spot });
  const sign = document.createElement('div'); sign.className = 'flag'; sign.append(document.createElement('b'), document.createElement('i'));
  flag = new maplibregl.Marker({ element: sign, anchor: 'bottom' }); placeHere(); showTarget();
  const near = pt => map.queryRenderedFeatures([[pt.x - 12, pt.y - 12], [pt.x + 12, pt.y + 12]], { layers: ['pick', 'pins', 'dots', 'pins-open', ...(map.getZoom() > 12.5 ? ['dots-open'] : [])].filter(l => map.getLayer(l)) })[0];
  // The dot of a sight or food centre opens it, as if you had searched for it.
  const sight = pt => { const f = map.getLayer('sight') && map.queryRenderedFeatures([[pt.x - 9, pt.y - 9], [pt.x + 9, pt.y + 9]], { layers: ['sight'] }).find(f => ['spot', 'food'].includes(f.properties.k)), p = f && places.find(p => p[0] === f.properties.n && p[1] === f.properties.k); return p && placeRef(p); };
  map.on('click', e => {
    const f = near(e.point);
    if (tabNow === 'go') return tapWay(f && spots.find(s => s.id === f.properties.id), sight(e.point), e, !map.getLayer('land') || !map.areTilesLoaded() || map.queryRenderedFeatures(e.point, { layers: ['land'] }).length);
    follow = false; gpsLabel();
    if (f && !telling) pick(f.properties.id, true);
    else if (!telling && sight(e.point)) setRef(sight(e.point));
    else if (map.getLayer('land') && map.areTilesLoaded() && !map.queryRenderedFeatures(e.point, { layers: ['land'] }).length) toast(t('sea'));
    else if (telling && map.getZoom() < 15.5) { map.easeTo({ center: e.lngLat, zoom: 17 }); toast(t('tellZoom')); }
    else { setRef({ k: 'tap', lat: e.lngLat.lat, lng: e.lngLat.lng }, map.getZoom() < 13); if (telling) openReport(); }
  });
  map.on('mousemove', e => { map.getCanvas().style.cursor = near(e.point) || !telling && sight(e.point) ? 'pointer' : ''; });
  map.on('moveend', loadView); map.on('moveend', nudge); map.on('load', showTarget);
  map.on('dragstart', () => { follow = false; gpsLabel(); drawGuide(); });
  map.on('movestart', e => { if (e.originalEvent) touched = true; });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', restyle);
  new MutationObserver(restyle).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // A picture that fails, or 5 seconds of waiting without a single one: ask whether OneMap can still be reached.
  let came = Date.now(), asked = 0;
  const check = () => { if (!onemap || Date.now() - asked < 6000) return; asked = Date.now(); hasOneMap().then(ok => { if (!ok) useOneMap(false); }); };
  setInterval(() => { if (!onemap || document.hidden || !map.getSource('om') || map.isSourceLoaded('om')) came = Date.now(); else if (Date.now() - came > 5000) check(); }, 1000);
  map.on('error', e => { if (e.sourceId === 'om') check(); else console.error(e.error); });
  map.on('sourcedata', e => { if (e.sourceId === 'om' && e.tile?.state === 'loaded') came = Date.now(); });
  addEventListener('online', () => { if (!onemap && !EMBEDDED) tryOneMap(); });
  // The names of OpenStreetMap and Overture fold up after a few seconds. The line of OneMap always stays.
  setTimeout(() => { const e = document.querySelector('.maplibregl-ctrl-attrib'); e?.classList.remove('maplibregl-compact-show'); e?.removeAttribute('open'); }, 6000);
  $('credit').hidden = !onemap; if (!onemap && !EMBEDDED) again = setInterval(tryOneMap, 30000);
}
const restyle = () => map.setStyle(style());
let again = 0;
function useOneMap(on) {
  if (onemap === on) return;
  onemap = on; $('credit').hidden = !on; clearInterval(again); again = on ? 0 : setInterval(tryOneMap, 30000); restyle();
  const logo = $('credit').querySelector('img'); if (on && !logo.naturalWidth) logo.src = logo.src;
}
// One picture that certainly exists, not from the cache of the browser.
const hasOneMap = () => fetch(picture(12, 3229, 2032), { cache: 'no-store', signal: AbortSignal.timeout?.(5000) }).then(r => r.ok, () => false);
const tryOneMap = () => hasOneMap().then(ok => { if (ok) useOneMap(true); });
// The blue dot: where you are, or else the point you tapped.
const dotAt = () => me || (!going() && ref && !isNamed(ref) ? ref : null);
const accData = () => { const d = dotAt(); return { type: 'FeatureCollection', features: d?.k === 'gps' && d.acc ? [{ type: 'Feature', properties: { a: d.acc }, geometry: { type: 'Point', coordinates: [d.lng, d.lat] } }] : [] }; };
// A searched hotel, mall, sight, food centre or address: colour its building and put its name on it. A station or a district only gets the name.
const isPlace = r => ['hotel', 'mall', 'spot', 'food', 'addr'].includes(r?.k), isTown = r => ['mrt', 'area'].includes(r?.k), isNamed = r => isPlace(r) || isTown(r);
let target = null;
const targetData = () => ({ type: 'FeatureCollection', features: target ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: target.rings } }] : [] });
const buildFilter = () => ['all', ['==', ['get', 'k'], 'b'], ['has', 'n'], ['!=', ['get', 'n'], target?.n || '']];
// The chosen place already carries its name on the blue label.
const nameFilter = (...v) => ['all', ['in', ['get', 'k'], ['literal', v]], ['!=', ['get', 'n'], isNamed(marked()) ? marked().raw : '']];
const NAMED = { sight: ['spot', 'food', 'mall', 'hotel'], mrt: ['mrt'], 'mrt-name': ['mrt'] };
const shortName = r => lang === 'ko' && koName(r.raw) || r.raw;
async function showTarget() {
  const at = marked(), b = isPlace(at) ? (await buildingsAt(at).catch(() => []))[0] ?? null : null;
  if (at !== marked()) return null;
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
const seeMap = () => { if (document.querySelector('main').classList.contains('big')) { $('grow').click(); map?.resize(); } };
function frame(b, how) {
  seeMap();
  if (!b) return map.easeTo({ center: [ref.lng, ref.lat], zoom: isTown(ref) ? around(ref) : close(), ...how });
  const box = new maplibregl.LngLatBounds(); b.rings[0].forEach(c => box.extend(c));
  map.fitBounds(box, { padding: { top: Math.max(76, Math.min(120, $('map').clientHeight * .28)), bottom: 24, left: 44, right: 24 }, maxZoom: close(), ...how });
}
function placeHere() {
  map?.getSource('acc')?.setData(accData()); if (!here) return;
  const p = marked(), d = dotAt();
  if (d) here.setLngLat([d.lng, d.lat]).addTo(map); else here.remove();
  if (going() ? !p || p.k === 'gps' : !isNamed(p)) return void flag.remove();
  flag.getElement().firstChild.textContent = p.k === 'tap' ? t('goalFlag') : shortName(p);
  flag.setLngLat([p.lng, roofAt(p)]).setOffset([0, !isPlace(p) && visible().some(s => metres(p, s) < 30) ? -34 : 0]).addTo(map); // above a smoking area, not on it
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
    <div class="act">${CAN_GO ? `<button type="button" data-go="${esc(s.id)}">${t('directions')}</button>` : `<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}&travelmode=walking">${t('directions')}</a>`}${s.kind === 'open' ? `<button type="button" data-proof="${esc(s.id)}">${t('proofBtn')}</button>` : ''}${link(s.photo, t('photo'))}${link(s.url, t(s.id === 'r-tekka' ? 'news' : 'official'))}<button type="button" data-copy="${s.lat}, ${s.lng}">${t('copy')}</button>${CAN_REPORT ? `<button type="button" data-wrong="${esc(s.id)}">${t('wrong')}</button>` : ''}</div>`;
}
const gmaps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(/singapore/i.test(q) ? q : q + ' Singapore');
function card() {
  const named = isNamed(ref), go = CAN_GO && (named || ref?.k === 'tap') ? `<button type="button" id="go-here">${t(named ? 'directions' : 'goHere')}</button>` : '';
  $('place').hidden = !named; $('links').hidden = !named && !go; if (!named) return void ($('links').innerHTML = go);
  const ko = lang === 'ko' && koName(ref.raw), q = ref.k === 'mrt' ? ref.raw + ' MRT station' : ref.raw, a = (q, l) => `<a target="_blank" rel="noopener" href="${esc(gmaps(q))}">${l}</a>`;
  $('place').innerHTML = `<h2>${esc(shortName(ref))}</h2><p>${ko ? esc(ref.raw) + ', ' : ''}${ref.sub ? esc(ref.sub) : t('kind')[ref.k]}${ref.k === 'mrt' ? ' ' + esc(places.find(p => p[1] === 'mrt' && p[0] === ref.raw)?.[5] || '') : ''}</p>`;
  $('links').innerHTML = `${go}${a(q, t('gmap'))}${a('convenience store near ' + q, t('gshop'))}<button type="button" id="wide">${t('wide')}</button>`;
}
$('links').addEventListener('click', e => { if (e.target.id === 'wide') fitNear(ref, 3000); else if (e.target.id === 'go-here') goTo(ref); });
function draw() {
  $('regions').hidden = !!ref; $('from').hidden = !ref; card(); drawRides();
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
  if (r?.k !== 'gps') { if (guide) liveFor = 'go'; else stopLive(); }
  ref = r; shown = PAGE; if (r?.k !== 'gps') picked = null; store.set('ref', r); markPick();
  tab('near'); placeHere(); draw(); $('panel').scrollTop = 0;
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
  const go = e.target.closest('[data-go]'); if (go) return goTo(spotRef(spots.find(s => s.id === go.dataset.go)));
  const show = e.target.closest('[data-proof]'); if (show) return openProof(spots.find(s => s.id === show.dataset.proof));
  const wrong = e.target.closest('[data-wrong]'); if (wrong) return openReport(spots.find(s => s.id === wrong.dataset.wrong));
  if (e.target.closest('.row')) pick(e.target.closest('li').dataset.id);
});
$('more').addEventListener('click', () => { shown += PAGE; draw(); });
$('all').addEventListener('click', () => setRef(null));
for (const k of ['official', 'open', 'reported']) $('k-' + k).addEventListener('change', e => { store.set('show.' + k, e.target.checked); refreshPins(); draw(); });
const placeRef = h => ({ raw: h[0], k: h[1], lat: h[2], lng: h[3], ...(h[6] && { sub: h[6] }) });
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
  return [...places, ...spots.map(s => [s.name, s.kind, s.lat, s.lng, , , , s.id])]
    .map(p => { const s = Math.min(score(p[0], q), all(plain(p[0])), p[4] ? score(p[4], q) : 99, p[4] ? score(p[4].replace(/\s/g, ''), q.replace(/\s/g, '')) : 99, p[4] && q.split(/\s+/).every(w => p[4].includes(w)) ? 3 + p[4].length / 100 : 99, p[1] === 'mrt' && p[5]?.toLowerCase().split(' ').includes(q) ? 0 : 99); return { p, s: s + RANK[p[1]] + (/ 역$/.test(p[4]) ? .6 : 0) }; }) // a sight before the station named after it
    .filter(x => x.s < 90).sort((a, b) => a.s - b.s).slice(0, 12).map(x => x.p);
}
function drawHits() {
  const open = $('q').value.trim() !== '';
  $('hits').hidden = !open; $('q').setAttribute('aria-expanded', open);
  $('hits').innerHTML = hits.map((h, i) => `<li role="option" id="h${i}" data-i="${i}" aria-selected="${i === cur}"><span>${lang === 'ko' && h[4] ? `${esc(h[4])}(${esc(h[0])})` : esc(h[0])}${h[6] ? ` <i>${esc(h[6])}</i>` : ''}</span><small>${t('kind')[h[1]]}</small></li>`).join('') + (seeking ? `<li class="none">${t('seeking')}</li>` : '') || `<li>${t('noHit')} <a target="_blank" rel="noopener" href="${esc(gmaps($('q').value.trim()))}">${t('gfind')}</a></li>`;
  $('q').setAttribute('aria-activedescendant', cur >= 0 ? 'h' + cur : '');
}
// A hit is a place: name, kind, latitude, longitude, Korean name, codes of the station; then the address, or the id of a smoking area.
function choose(h) {
  if (!h) return;
  $('q').value = ''; hits = []; cur = -1; seeking = false; drawHits(); $('q').blur();
  if (tabNow === 'go' && wants) return fill({ ...placeRef(h), ...(h[7] && { k: 'pin' }) });
  if (h[7]) { setRef({ raw: h[0], k: 'pin', lat: h[2], lng: h[3] }, false); pick(h[7], true); } else setRef(placeRef(h));
}
// Addresses, postcodes and all other buildings come from OneMap. It only knows the English names.
let asking = 0, seeking = false;
function findMore() {
  clearTimeout(asking); const typed = $('q').value, latin = /^[\x20-\x7e]+$/, q = latin.test(typed.trim()) ? typed.trim() : english(plain(typed)).join(' ');
  seeking = CAN_GO && navigator.onLine && q.length > 2 && latin.test(q) && /[a-z0-9]/i.test(q); if (!seeking) return;
  asking = setTimeout(async () => {
    const d = await ask({ op: 'find', text: q.slice(0, 80) }, 8000).catch(() => null); if ($('q').value !== typed) return;
    const real = x => x && x !== 'NIL' ? x : '', key = x => plain(x).replace(/[^a-z0-9]/g, ''), codes = new Set(); let n = 0; seeking = false;
    // One line for each postcode, with the name of the building where there is one
    for (const r of (d?.results || []).sort((a, b) => !real(a.BUILDING) - !real(b.BUILDING))) {
      const street = calm([real(r.BLK_NO), real(r.ROAD_NAME)].filter(Boolean).join(' ')), name = real(r.BUILDING) ? calm(r.BUILDING) : street, at = { lat: +r.LATITUDE, lng: +r.LONGITUDE }, k = key(name);
      if (n > 4 || !name || codes.has(real(r.POSTAL) || name) || /\bERP\(/i.test(name) || hits.some(h => key(h[0]) === k || !/ exit /i.test(name) && metres({ lat: h[2], lng: h[3] }, at) < 150 && (key(h[0]).includes(k) || k.includes(key(h[0]))))) continue;
      codes.add(real(r.POSTAL) || name); n++; hits.push([name, 'addr', at.lat, at.lng, , , [name === street ? '' : street, real(r.POSTAL)].filter(Boolean).join(' ')]);
    }
    if (cur < 0 && hits.length) cur = 0; if (document.activeElement === $('q')) drawHits();
  }, 350);
}
$('q').addEventListener('input', () => { hits = find($('q').value); cur = hits.length ? 0 : -1; findMore(); drawHits(); });
$('q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (hits.length) cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; drawHits(); $('h' + cur)?.scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter' && !e.isComposing) choose(hits[cur]);
  else if (e.key === 'Escape') { $('q').value = ''; hits = []; seeking = false; drawHits(); }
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
// Live: the dot follows you until you stop it. Started for the list ('near'), the verdict and the list follow too, until you choose another point. Directions ('go') need only the dot.
let live = null, liveFor = '', me = null, follow = false, lastFix = 0, lastGood = 0, trail = [];
// Under the ground the phone only guesses from masts and Wi-Fi, often hundreds of metres off.
const sure = r => r.acc <= 100;
function gpsLabel() {
  const on = live !== null && (liveFor === 'near' || going());
  $('gps').textContent = t(!on ? 'gps' : !me ? 'gpsBusy' : follow && !guide ? 'gpsStop' : 'gpsBack'); $('gps').setAttribute('aria-pressed', on);
}
function stopLive() { if (live === null) return; navigator.geolocation.clearWatch(live); live = me = null; trail = []; follow = false; store.set('live', false); placeHere(); gpsLabel(); }
function onFix(p) {
  if (live === null) return;
  const now = new Date(p.timestamp || Date.now()), c = p.coords, first = !me, r = { k: 'gps', lat: c.latitude, lng: c.longitude, acc: Math.max(1, c.accuracy || 1), t: Date.now(), at: now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore' }) };
  if (metres(r, { lat: 1.35, lng: 103.82 }) > 45000) { stopLive(); if (ref?.k === 'gps') draw(); toast(t('abroad')); return noStart(); }
  if (!compass && c.speed > .7 && isFinite(c.heading ?? NaN) && guide) face(c.heading);
  // Standing still, GPS jitters: redraw only for a real move, a better fix, or every 5 seconds.
  if (!first && metres(me, r) < 3 && Math.abs(me.acc - r.acc) < 5 && Date.now() - lastFix < 5000) return;
  // How fast at least, over the last 8 to 30 seconds. Single readings jump, so the possible error of both ends is taken off.
  trail = trail.filter(x => r.t - x.t < 30000); r.speed = sure(r) ? Math.max(0, ...trail.filter(x => r.t - x.t >= 8000).map(x => (metres(x, r) - x.acc - r.acc) / (r.t - x.t) * 1000)) : 0;
  if (sure(r)) { trail.push(r); lastGood = Date.now(); }
  lastFix = Date.now(); me = r; noFixYet = false;
  if (liveFor === 'near') {
    if (first) { follow = true; store.set('live', true); setRef(r); } else if (ref?.k === 'gps') { ref = r; store.set('ref', r); draw(); if (follow && !guide) map?.easeTo({ center: [r.lng, r.lat], duration: 600 }); }
    proof();
  } else if (first && follow && !guide) map?.easeTo({ center: [r.lng, r.lat], zoom: Math.max(16, map.getZoom()) });
  placeHere(); gpsLabel(); onMove(first);
}
function startLive(kind) {
  liveFor = kind; if (live !== null) { if (kind === 'near' && me) setRef(me); return; }
  if (!navigator.geolocation) { toast(t('noGps')); return noStart(); }
  lastFix = 0;
  live = navigator.geolocation.watchPosition(onFix, e => {
    // A lost signal is not the end: keep the last point and wait. A refusal is.
    if (e.code !== 1 && (me || guide)) return;
    stopLive(); toast(t('noGps')); noStart();
  }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 });
  if (ref?.k === 'gps') ref = { ...ref, at: null };
  gpsLabel();
}
$('gps').addEventListener('click', () => {
  if (tabNow === 'go' && wants && ends[wants === 'from' ? 'to' : 'from']?.k !== 'gps') return fill({ k: 'gps' });
  if (going()) { if (live === null) { follow = true; startLive('go'); } else if (follow && me && !guide) stopLive(); else recentre(); return; }
  if (live === null) return startLive('near');
  if (follow || !me) { stopLive(); return draw(); }
  follow = true; gpsLabel(); map?.easeTo({ center: [me.lng, me.lat], zoom: Math.max(map.getZoom(), 16) });
});

// ---------- directions ----------
// OneMap finds the way. It wants an access token, so the question goes through our own server function (supabase/functions/onemap), which keeps it.
const SERVER = 'https://yujkcaueabyxmukpizxn.supabase.co/functions/v1/onemap', answers = new Map();
async function ask(q, limit = 25000) {
  const body = JSON.stringify(q); if (answers.has(body)) return answers.get(body);
  const r = await fetch(SERVER, { method: 'POST', headers: { apikey: DB_KEY, 'Content-Type': 'application/json' }, body, signal: AbortSignal.timeout?.(limit) }).catch(() => { throw Error(navigator.onLine ? 'onemap' : 'offline'); }), d = await r.json().catch(() => null);
  if (!r.ok || !d) throw Error(d?.error || 'onemap');
  answers.set(body, d); return d;
}
const llOf = c => ({ lng: c[0], lat: c[1] }), pair = p => `${p.lat.toFixed(5)},${p.lng.toFixed(5)}`;
// The line of a route, as OneMap packs it, and how many metres each of its points is from the start.
function unpack(s) {
  let i = 0, x = 0, y = 0; const o = [], next = () => { let b, r = 0, k = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << k; k += 5; } while (b > 31); return r & 1 ? ~(r >> 1) : r >> 1; };
  while (i < s.length) { y += next(); x += next(); o.push([x / 1e5, y / 1e5]); }
  return o;
}
const lengths = l => l.reduce((o, c, i) => { o.push(i ? o[i - 1] + metres(llOf(l[i - 1]), llOf(c)) : 0); return o; }, []);
// The point of a leg nearest to p: how far off it is, and how many metres from the start. Of several equally near ones, the first.
function along(p, { line, at }, from = 0, to = Infinity) {
  let best = { gap: Infinity, m: 0 }; const kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110574;
  for (let i = 1; i < line.length; i++) {
    if (at[i] < from || at[i - 1] > to) continue;
    const ax = (line[i - 1][0] - p.lng) * kx, ay = (line[i - 1][1] - p.lat) * ky, dx = (line[i][0] - p.lng) * kx - ax, dy = (line[i][1] - p.lat) * ky - ay;
    const u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))), gap = Math.hypot(ax + u * dx, ay + u * dy);
    if (gap < best.gap - .5) best = { gap, m: at[i - 1] + u * (at[i] - at[i - 1]) };
  }
  return best;
}
function pointAt({ line, at }, m) {
  const i = at.findIndex(x => x >= m); if (i < 1) return i ? line.at(-1) : line[0];
  const u = (m - at[i - 1]) / (at[i] - at[i - 1] || 1); return line[i].map((c, k) => line[i - 1][k] + u * (c - line[i - 1][k]));
}
const bearing = (a, b) => Math.atan2((b[0] - a[0]) * Math.cos(a[1] * Math.PI / 180), b[1] - a[1]) * 180 / Math.PI;

// A plan is { mode, s: seconds, m: metres, legs }, a leg { k: walk, bus or mrt, line, at, m, s }, with turns [{ k, m, road }] for a walk, or no, from, to, stops, start and end for a ride.
const TURNS = { sharpleft: 'sl', left: 'l', slightleft: 'fl', slightright: 'fr', right: 'r', sharpright: 'sr', uturn: 'u' };
function walkPlan(d) {
  const line = unpack(d.route_geometry), leg = { k: 'walk', line, at: lengths(line), m: d.route_summary.total_distance, s: d.route_summary.total_time }; let m = 0;
  const all = d.route_instructions.map(([dir, road, , at, , , , , , text]) => {
    const [lat, lng] = at.split(',').map(Number), head = /^head ([a-z ]+?)( on .*)?$/i.exec(text), to = head ? TEXT.en.dirs.indexOf(head[1].toLowerCase().replace(/ /g, '')) : -1;
    m = along({ lat, lng }, leg, m).m; return { k: to >= 0 ? 'go' : TURNS[dir.toLowerCase().replace(/[^a-z]/g, '')] || 'c', d: to, m, road: /[a-z]/i.test(road || '') ? road : '' };
  }), end = { k: 'end', m: leg.at.at(-1) };
  // Straight on into a road with another name is no turn. Two instructions within 6 m are one corner: the second one says where it leads.
  leg.turns = [...all.slice(0, -1).filter((x, i) => !i || x.k !== 'c').filter((x, i, l) => !i || (l[i + 1] || end).m - x.m >= 6), end];
  return { mode: 'walk', s: leg.s, m: leg.m, legs: [leg] };
}
// For the walks between stops OneMap gives only the line. Its bends of more than 35 degrees are the turns.
function bends({ line, at }) {
  const keep = [0, line.length - 1], split = (a, b) => {
    let far = 5, k = 0; for (let i = a + 1; i < b; i++) { const g = lineGap(llOf(line[i]), [line[a], line[b]]); if (g > far) { far = g; k = i; } }
    if (k) { keep.push(k); split(a, k); split(k, b); }
  };
  split(0, line.length - 1); keep.sort((a, b) => a - b);
  const v = keep.filter((i, j) => !j || j === keep.length - 1 || at[i] - at[keep[j - 1]] >= 8), out = [{ k: 'go', d: (Math.round(bearing(line[0], line[v[1]]) / 45) + 8) % 8, m: 0 }];
  for (let i = 1; i < v.length - 1; i++) {
    const x = (bearing(line[v[i]], line[v[i + 1]]) - bearing(line[v[i - 1]], line[v[i]]) + 540) % 360 - 180, z = Math.abs(x);
    if (z > 35) out.push({ k: (z > 130 ? 's' : z < 60 ? 'f' : '') + (x < 0 ? 'l' : 'r'), m: at[v[i]] });
  }
  return [...out, { k: 'end', m: at.at(-1) }];
}
// SOMERSET MRT STATION -> Somerset, AFT RIVER VALLEY RD -> Aft River Valley Rd
const calm = s => s.toLowerCase().replace(/(^|[^a-z'])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Mrt|Lrt|Hdb|Nus|Ntu|Smu|Ite)\b/g, x => x.toUpperCase());
function stopOf({ name, stopCode: code = '', lon: lng, lat }) {
  const n = calm(name.replace(/ (MRT|LRT) STATION$/i, '')), s = n.length < name.length && places.find(p => p[1] === 'mrt' && p[0].toLowerCase() === n.toLowerCase());
  return { n: s ? s[0] : n, code, lng, lat };
}
function transitPlans(d) {
  return d.plan.itineraries.filter(i => i.legs.some(l => l.mode !== 'WALK')).map(i => ({ mode: 'transit', s: i.duration, m: i.walkDistance, fare: /^\d/.test(i.fare) ? i.fare : '', start: i.startTime, end: i.endTime, legs: i.legs.map(l => {
    const line = unpack(l.legGeometry.points), leg = { k: l.mode === 'WALK' ? 'walk' : l.mode === 'BUS' ? 'bus' : 'mrt', line, at: lengths(line), m: Math.round(l.distance), s: l.duration, start: l.startTime, end: l.endTime };
    if (leg.k === 'walk') return { ...leg, turns: bends(leg) };
    let m = 0; const stops = [...(l.intermediateStops || []), l.to].map(stopOf).map(s => ({ ...s, m: m = along(s, leg, m).m }));
    return { ...leg, no: l.route, from: stopOf(l.from), stops, to: stops.at(-1) };
  }) }));
}
// Which exit of a station is nearest to where the walk after it leads
async function addExits(all) {
  await Promise.all(all.flatMap(p => p.legs.map(async (l, i) => {
    const from = p.legs[i - 1]; if (l.k !== 'walk' || from?.k !== 'mrt' || p.legs[i + 1]?.k === 'mrt') return;
    const near = (await squares(from.to, .003)).flatMap(c => c.exits).filter(x => metres(llOf(x.at), from.to) < 330), goal = llOf(l.line.at(-1));
    l.exit = near.sort((a, b) => metres(llOf(a.at), goal) - metres(llOf(b.at), goal))[0]?.n;
  }))).catch(() => { /* no detail squares: go without */ });
  return all;
}

// Both ends of the way, the field that the next search, tap or location fills, and what came back: { walk, transit }, each a list of plans or an Error.
let ends = { from: null, to: null }, wants = null, how = null, when = '', plans = null, nth = 0, busy = false, seek = 0;
// While guiding: the leg, the metres along it, the step looked at by hand, since when off the route, and whether it was ever on it.
let guide = null, resumed = null, noFixYet = false;
// The place with the blue label: the chosen one, or the destination while directions are shown.
const going = () => tabNow === 'go' || !!guide, marked = () => going() ? ends.to : ref;
const plan = () => Array.isArray(plans?.[how]) ? plans[how][nth] : undefined;
const spotOf = r => r?.k === 'gps' ? me : r;
const same = (a, b) => !!a && !!b && a.k === b.k && a.raw === b.raw && (a.k === 'gps' || a.lat === b.lat && a.lng === b.lng);
const spotRef = s => ({ raw: s.name, k: 'pin', lat: s.lat, lng: s.lng });
const sgTime = ms => new Date(ms).toLocaleTimeString('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit' });
const sgNow = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Singapore' }).slice(0, 16).replace(' ', 'T');
const mins = s => t('mins')(Math.max(1, Math.round(s / 60)));

function goTo(r, by = null) {
  // The list is sorted from the chosen place, so the way starts there too, unless the location is on.
  const from = live !== null ? null : ref && !same(ref, r) ? ref : noFixYet && !same(ends.from, r) ? ends.from : null;
  ends = { from: from && from.k !== 'gps' ? from : { k: 'gps' }, to: r }; how = by; tab('go'); $('panel').scrollTop = 0; begin();
}
// Work out what is still missing: a place, the location, or the way itself.
function begin() {
  if (guide) endGuide(); plans = null; nth = 0; busy = false; seek++; wants = !ends.to ? 'to' : !ends.from ? 'from' : null; resumed = null;
  if ([ends.from, ends.to].some(r => r?.k === 'gps') && !me) { if (live === null) startLive('go'); else liveFor = 'go'; }
  if (!wants && spotOf(ends.from) && spotOf(ends.to)) findWay();
  drawGo(); showRoute(); showTarget();
}
function fill(r) {
  const k = wants, other = k === 'from' ? 'to' : 'from'; if (!k) return;
  if (same(r, ends[other])) ends[other] = null;
  ends[k] = r; how = null; begin(); if (wants && r.k !== 'gps') map?.easeTo({ center: [r.lng, r.lat], zoom: Math.max(15, map.getZoom()) });
}
// No location: refused, not found, or outside Singapore. The start has to be chosen then.
function noStart() {
  noFixYet = true; if (guide) return drawGuide();
  if (![ends.from, ends.to].some(r => r?.k === 'gps')) return;
  for (const k of ['from', 'to']) if (ends[k]?.k === 'gps') ends[k] = null;
  if (tabNow === 'go') begin();
}
async function findWay(only = '') {
  const a = spotOf(ends.from), b = spotOf(ends.to), mine = ++seek; if (!a || !b) return;
  if (metres(a, b) < 15) { plans = { walk: Error('same'), transit: Error('same') }; busy = false; how ??= 'walk'; return drawGo(); }
  const q = { from: pair(a), to: pair(b) }, old = plans, no = e => { if (e.message in t('goErr')) return e; console.error(e); return Error('onemap'); };
  busy = true; drawGo();
  const [walk, transit] = await Promise.all([only === 'transit' && old?.walk || ask({ op: 'walk', ...q }).then(d => [walkPlan(d)]).catch(no), ask({ op: 'transit', ...q, at: when || sgNow() }).then(transitPlans).then(addExits).catch(no)]);
  if (mine !== seek) return;
  busy = false; plans = { walk, transit }; nth = 0;
  // Up to 20 minutes, walking is the better idea.
  how ??= Array.isArray(walk) && (walk[0].s <= 1200 || !transit.length) ? 'walk' : 'transit';
  drawGo(); showRoute(true);
}

// ---- the page
const LINE = { NS: '#d42e12', EW: '#009645', CG: '#009645', NE: '#9900aa', CC: '#fa9e0d', CE: '#fa9e0d', DT: '#005ec4', TE: '#9d5b25' }, BLUE = '#0b57c2';
const lineColor = no => LINE[no.slice(0, 2)] || '#66756a';
// Bus numbers are blue here, train lines and stations have the colour of the line.
const badge = no => `<i class="ln" style="background:${/^[A-Z]{2}\d*$/.test(no) ? lineColor(no) : BLUE}${/^C[CE]/.test(no) ? ';color:#16171a' : ''}">${esc(no)}</i>`;
const stationName = n => { const ko = lang === 'ko' && places.find(p => p[1] === 'mrt' && p[0] === n)?.[4]; return ko ? `${ko}(${n})` : n; };
const stopText = s => !s.code || /^[A-Z]/.test(s.code) ? stationName(s.n) : `${s.n} (${s.code})`;
const ICONS = { up: 'M12 20V5M6 11l6-6 6 6', bend: 'M7 20v-7a4 4 0 0 1 4-4h7M14 4.5 18.5 9 14 13.5', u: 'M17 20V9a4.5 4.5 0 0 0-9 0v8M4.5 13.5 8 17l3.5-3.5', end: 'M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zM12 9v2', walk: 'M13 4v.5M12.5 8.5 9.5 12M12.5 8.500l.5 5-3.5 7M13 13.500l3 3 1 4M12.5 8.500l3 3 3 .5' };
function icon(k) {
  const [d, turn] = { go: ['up'], c: ['up'], fl: ['up', 'rotate(-40 12 12)'], fr: ['up', 'rotate(40 12 12)'], sl: ['up', 'rotate(-140 12 12)'], sr: ['up', 'rotate(140 12 12)'], l: ['bend', 'matrix(-1 0 0 1 24 0)'], r: ['bend'] }[k] || [k];
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[d]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${turn ? ` transform="${turn}"` : ''}/></svg>`;
}
const turnText = x => x.k === 'go' ? t('turn').go(t('dirs')[x.d]) : t('turn')[x.k];
// Where a walk of this plan leads: to a stop, a station or the destination.
function goalOf(p, i) { const n = p.legs[i + 1]; return n ? { what: t(n.k === 'bus' ? 'busStop' : 'station'), name: stopText(n.from) } : { what: t('goal'), name: nameOf(ends.to) }; }
const rideText = l => l.k === 'bus' ? t('takeBus')(l.no) : t('takeTrain')(l.no, t('lines')[l.no] || t('lines').LRT);
// The signs on the platform name the last station of the line. The Circle Line goes round, so there only the next station helps.
function toward(l) {
  const n = c => +(RegExp(`^${l.no}(\\d+)$`).exec(c)?.[1] || 0), a = n(l.from.code), b = n(l.to.code), next = stationName(l.stops[0].n);
  if (!a || !b || !['NS', 'EW', 'NE', 'DT', 'TE'].includes(l.no)) return t('toward')(next);
  const all = places.filter(p => p[1] === 'mrt' && p[5]).flatMap(p => p[5].split(' ').map(c => [n(c), p[0]])).filter(x => x[0]).sort((x, y) => x[0] - y[0]);
  return all.length ? t('towardEnd')(stationName(all.at(b > a ? -1 : 0)[1]), next) : t('toward')(next);
}
const rideSub = l => `${l.k === 'mrt' ? toward(l) + '. ' : ''}${t('off')(l.stops.length, stopText(l.to))}`;
const walkSub = (p, i) => [goalOf(p, i).name, p.legs[i].exit ? t('byExit')(t('exitNo')(p.legs[i].exit)) : ''].filter(Boolean).join('. ');
// The steps as they are listed: each turn of a walk, or each walk and ride of a trip.
function rows(p) {
  if (p.mode === 'walk') { const l = p.legs[0]; return l.turns.map((x, i) => ({ leg: 0, m: x.m, icon: icon(x.k), head: turnText(x), sub: x.k === 'end' ? nameOf(ends.to) : x.road ? calm(x.road) : '', side: x.k === 'end' ? '' : dist(l.turns[i + 1].m - x.m) })); }
  return [...p.legs.map((l, i) => l.k === 'walk'
    ? { leg: i, m: 0, icon: icon('walk'), head: t('walkTo')(goalOf(p, i).what), sub: walkSub(p, i), side: `${dist(l.m)}, ${mins(l.s)}` }
    : { leg: i, m: 0, icon: badge(l.no), head: rideText(l), sub: `${stopText(l.from)}, ${t('due')(sgTime(l.start))}. ${rideSub(l)}`, side: mins(l.s) }),
  { leg: p.legs.length - 1, m: Infinity, icon: icon('end'), head: t('turn').end, sub: nameOf(ends.to), side: sgTime(p.end) }];
}
// Smoking areas within 120 m of the walks
const onWay = p => visible().filter(s => s.kind !== 'open').flatMap(s => { const x = p.legs.flatMap((l, i) => l.k === 'walk' ? [{ s, i, ...along(s, l) }] : []).sort((a, b) => a.gap - b.gap)[0]; return x?.gap <= 120 ? [x] : []; }).sort((a, b) => a.i - b.i || a.m - b.m);
function gmapsWay() {
  const p = r => r && r.k !== 'gps' ? `${r.lat},${r.lng}` : '', q = { api: 1, travelmode: how === 'transit' ? 'transit' : 'walking' };
  if (p(ends.from)) q.origin = p(ends.from); if (p(ends.to)) q.destination = p(ends.to);
  return `<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?${new URLSearchParams(q)}">${t('inGmap')}</a>`;
}
function drawGo() {
  for (const k of ['from', 'to']) { const b = $('e-' + k), r = ends[k]; b.className = `${wants === k ? 'on' : ''} ${r ? '' : 'empty'}`; b.setAttribute('aria-pressed', wants === k); b.lastElementChild.textContent = r ? nameOf(r) : t('endNone'); }
  $('swap').title = t('swap'); $('swap').setAttribute('aria-label', t('swap'));
  $('go-ask').hidden = !wants; $('go-ask').firstElementChild.textContent = wants ? t('askFor')[wants] : ''; $('go-gps').hidden = wants !== 'from' || ends.to?.k === 'gps';
  $('q').placeholder = tabNow === 'go' && wants ? t('askSearch')[wants] : t('search'); $('q').setAttribute('aria-label', $('q').placeholder);
  const got = plans?.[how], p = plan(), time = k => Array.isArray(plans?.[k]) && plans[k][0] ? ` ${mins(plans[k][0].s)}` : '';
  $('modes').hidden = !plans; $('modes').innerHTML = ['walk', 'transit'].map(k => `<button type="button" data-how="${k}" aria-pressed="${how === k}">${t(k === 'walk' ? 'walking' : 'transit')}<b>${time(k)}</b></button>`).join('');
  $('leave').hidden = !plans || how !== 'transit' || got?.message === 'same'; if (document.activeElement !== $('w-at')) $('w-at').value = when || sgNow(); $('w-now').hidden = !when;
  const act = `<div class="act"><button type="button" id="go-start">${t(resumed ? 'guideBack' : 'guideOn')}</button>${gmapsWay()}</div>`; let x = '', y = '';
  if (busy) x = `<p class="none" role="status">${t('routing')}</p>`;
  else if (!plans) x = wants ? '' : `<p class="none" role="status">${t('locating')}</p>`;
  else if (got instanceof Error) x = `<p class="none" role="status">${t('goErr')[got.message]}</p>${got.message === 'same' ? '' : `<div class="act"><button type="button" id="go-again">${t('again')}</button>${gmapsWay()}</div>`}`;
  else if (!p) x = `<p class="none" role="status">${t(plans.walk?.[0]?.s < 900 ? 'noRideNear' : 'noRide')}</p>`;
  else {
    const way = onWay(p).slice(0, 6);
    x = `${act}${how === 'walk' ? `<p class="sum"><b>${mins(p.s)}</b> ${dist(p.m)}</p>` : got.map((q, i) => `<button type="button" class="plan" data-plan="${i}" aria-pressed="${i === nth}"><b>${mins(q.s)}</b><span>${t('fromTo')(sgTime(q.start), sgTime(q.end))}</span><em>${q.fare ? 'S$' + esc(q.fare) : ''}</em><span class="legs">${q.legs.filter(l => l.k !== 'walk' || l.s > 45).map(l => l.k === 'walk' ? `<i>${t('walking')} ${mins(l.s)}</i>` : badge(l.no)).join('')}</span></button>`).join('')}`;
    y = `<ol class="steps">${rows(p).map((r, i) => `<li><button type="button" data-row="${i}">${r.icon}<b>${esc(r.head)}</b><em>${r.side}</em>${r.sub ? `<span>${esc(r.sub)}</span>` : ''}</button></li>`).join('')}</ol>
    ${way.length ? `<h3>${t('onWay')}</h3><ol class="steps">${way.map(({ s, gap }) => `<li><button type="button" data-spot="${esc(s.id)}"><i class="sw ${ICON[s.kind]}"></i><b>${esc(s.name)}</b><em>${t('onWayGap')(dist(gap))}</em><span>${esc(blurb(s))}</span></button></li>`).join('')}</ol>` : ''}
    <p class="src">${t('goNote')}</p>`;
  }
  $('plans').innerHTML = x; $('steps').innerHTML = y;
}
// The way on the map. Walks are dotted, rides have the colour of the line.
function routeData() {
  const p = going() ? plan() : null, out = [], f = (type, coordinates, properties) => out.push({ type: 'Feature', properties, geometry: { type, coordinates } });
  p?.legs.forEach((l, i) => {
    const c = l.k === 'mrt' ? lineColor(l.no) : BLUE, k = l.k === 'walk' ? 'walk' : 'ride', cut = guide && i === guide.leg && !guide.done ? l.at.findIndex(m => m > guide.m) : -1, done = guide && (i < guide.leg || guide.done);
    if (l.line.length < 2) return;
    if (cut > 0) { const mid = pointAt(l, guide.m); f('LineString', [...l.line.slice(0, cut), mid], { k, c, o: .3 }); f('LineString', [mid, ...l.line.slice(cut)], { k, c, o: 1 }); } else f('LineString', l.line, { k, c, o: done ? .3 : 1 });
    if (l.k !== 'walk') { for (const s of l.stops.slice(0, -1)) f('Point', [s.lng, s.lat], { k: 'via', c }); for (const s of [l.from, l.to]) f('Point', [s.lng, s.lat], { k: 'stop', c, n: s.n === ends.to?.raw ? '' : lang === 'ko' && koName(s.n) || s.n }); }
  });
  if (going() && ends.from && ends.from.k !== 'gps') f('Point', [ends.from.lng, ends.from.lat], { k: 'stop', c: '#16171a', n: '' });
  return { type: 'FeatureCollection', features: out };
}
function showRoute(fit = false) {
  map?.getSource('route')?.setData(routeData()); refreshPins(); placeHere(); const p = plan(); if (!fit || !p || !map) return;
  if (!guide) seeMap(); const b = new maplibregl.LngLatBounds(); for (const l of p.legs) for (const c of l.line) b.extend(c); for (const r of [spotOf(ends.from), spotOf(ends.to)]) if (r) b.extend([r.lng, r.lat]);
  follow = false; gpsLabel(); map.fitBounds(b, { padding: { top: 76, bottom: 40, left: 50, right: 60 }, maxZoom: 17.5 });
}
function lookAt(r) { const l = plan().legs[r.leg]; follow = false; gpsLabel(); map?.easeTo({ center: pointAt(l, Math.min(r.m, l.at.at(-1))), zoom: 17.5 }); }
// A tap on the map: it fills the field that is asking. Otherwise a pin only says what it is, so the way stays on the screen.
function tapWay(s, p, e, land) {
  if (guide && !wants || !wants && !s) return; if (!wants) return toast(`${s.name}. ${blurb(s)}`);
  if (!s && !p && !land) return toast(t('sea'));
  fill(s ? spotRef(s) : p || { k: 'tap', lat: e.lngLat.lat, lng: e.lngLat.lng });
}
$('p-go').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (guide && (d.how || d.plan || b.id === 'w-now')) endGuide(); // another way than the one you are on
  if (d.end) { wants = wants === d.end && ends.from && ends.to ? null : d.end; drawGo(); if (wants) $('q').focus(); }
  else if (b.id === 'swap') { ends = { from: ends.to, to: ends.from }; how = null; begin(); }
  else if (b.id === 'go-gps') fill({ k: 'gps' });
  else if (b.id === 'go-again') begin();
  else if (b.id === 'w-now') { when = ''; findWay('transit'); }
  else if (d.how) { how = d.how; nth = 0; if (plans[how]) { drawGo(); showRoute(true); } else begin(); }
  else if (d.plan) { nth = +d.plan; drawGo(); showRoute(true); }
  else if (b.id === 'go-start') startGuide();
  else if (d.row) lookAt(rows(plan())[d.row]);
  else if (d.spot) { const s = spots.find(x => x.id === d.spot); follow = false; gpsLabel(); map?.easeTo({ center: [s.lng, s.lat], zoom: Math.max(17, map.getZoom()) }); }
});
$('w-at').addEventListener('change', () => { if (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test($('w-at').value)) { when = $('w-at').value.slice(0, 16); if (guide) endGuide(); findWay('transit'); } });

// ---- on the move
let awake = null, compass = false, buzzed = '';
async function stayAwake(on) { if (!on) { awake?.release().catch(() => {}); awake = null; return; } try { awake = await navigator.wakeLock?.request('screen'); } catch { /* low battery: the screen may go dark */ } }
document.addEventListener('visibilitychange', () => { if (guide && !guide.done && document.visibilityState === 'visible') stayAwake(true); });
// Which way the phone points: from the compass where there is one, else the way you are moving.
const onTurn = e => { const h = e.webkitCompassHeading ?? (e.absolute && e.alpha !== null ? 360 - e.alpha : null); if (h === null) return; compass = true; face(h + (screen.orientation?.angle || 0)); };
function face(h) { const e = here?.getElement(); if (e) { e.classList.add('faces'); e.style.setProperty('--h', `${Math.round(h / 5) * 5}deg`); } }
function listenTurn(on) { for (const n of ['deviceorientation', 'deviceorientationabsolute']) (on ? addEventListener : removeEventListener)(n, onTurn); if (!on) { compass = false; here?.getElement().classList.remove('faces'); } }
const saveTrip = () => store.set('trip', guide && !guide.done ? { at: Date.now(), ends, how, plan: plan(), leg: guide.leg } : null);
async function startGuide() {
  if (guide || !plan()) return;
  window.DeviceOrientationEvent?.requestPermission?.().catch(() => { /* no arrow then */ }); // iPhones ask, and only right after a tap
  // Times that were looked up a while ago: ask again before you set off.
  if (how === 'transit' && !when && plan().start < Date.now() - 120e3) { await findWay('transit'); if (guide || !plan() || busy) return; }
  wants = null; buzzed = '';
  guide = { leg: Math.min(resumed?.leg || 0, plan().legs.length - 1), m: 0, look: null, lost: 0, on: false, asked: 0, rule: '' }; document.body.classList.add('guiding'); $('g-now').hidden = $('g-bar').hidden = false;
  resumed = null; listenTurn(true); stayAwake(true); saveTrip(); if (live === null) startLive('go'); follow = true;
  if (me) { track(); recentre(); } else { lookAt(rows(plan())[0]); follow = true; }
  drawGuide(); showRoute();
}
function endGuide() {
  if (!guide) return; guide = null; saveTrip(); document.body.classList.remove('guiding'); $('g-now').hidden = $('g-bar').hidden = true; listenTurn(false); stayAwake(false);
  drawGo(); gpsLabel(); map?.resize(); if (tabNow === 'go') showRoute(true); else { if (liveFor === 'go') stopLive(); showRoute(); showTarget(); }
}
function recentre() {
  follow = true; if (guide) guide.look = null; gpsLabel(); const k = guide && plan().legs[guide.leg].k;
  if (me) map?.easeTo({ center: [me.lng, me.lat], zoom: k === 'mrt' ? 15 : k === 'bus' ? 16 : 17.6 });
}
const far = m => Math.max(45, m * 1.5), byItself = () => guide.on || ends.from?.k === 'gps';
// Find the new location on the route.
function track() {
  const p = plan(), g = guide, was = g.leg, last = p.legs.length - 1; if (!me || !sure(me) || g.done) return; let l, hit;
  const next = () => {
    if (l.at.at(-1) - hit.m < (l.k === 'walk' ? Math.max(20, Math.min(50, me.acc * 1.5)) : 40) && hit.gap < 45) return g.leg + 1; // the end of this one
    if (l.k === 'walk') return me.speed > 5 ? p.legs.findIndex((x, j) => j > g.leg && x.k !== 'walk' && along(me, x).gap < 40) : -1; // in a moving bus already
    // After a train ride, or several, the location comes back somewhere at an exit of the station.
    const out = l.k === 'mrt' && me.speed < 3 ? p.legs.findLastIndex((x, j) => j >= g.leg && x.k === 'mrt' && metres(me, x.to) < Math.min(300, metres(me, x.from))) : -1;
    return out >= 0 ? out + 1 : hit.gap > 60 ? p.legs.findIndex((x, j) => j > g.leg && along(me, x).gap < 40) : -1;
  };
  for (let i = 0; i < 4; i++) {
    l = p.legs[g.leg]; const close = along(me, l, g.m - 60, g.m + 400); hit = close.gap < 35 ? close : along(me, l);
    const n = g.leg < last ? next() : -1; if (n < 0) break; g.leg = Math.min(n, last); g.m = 0;
  }
  if (hit.gap > (l.k === 'walk' ? far(me.acc) : 150)) g.lost ||= Date.now(); else { g.lost = 0; g.on = true; g.m = hit.m; }
  if (!g.lost && g.leg === last && l.at.at(-1) - g.m < 20) { g.done = true; g.look = null; stayAwake(false); saveTrip(); navigator.vibrate?.([200, 100, 200]); }
  if (g.leg !== was) { g.look = null; saveTrip(); if (follow) recentre(); }
  if (g.lost && l.k === 'walk' && byItself() && Date.now() - g.lost > 8000 && Date.now() - g.asked > 20000) reroute();
}
// Off the route on foot: a new way for this walk. Off a bus or a train: the whole trip again from here.
async function reroute() {
  const g = guide, p = plan(), i = g.leg, l = p.legs[i]; if (!me) return; g.asked = Date.now();
  try {
    if (l.k === 'walk') {
      const goal = i === p.legs.length - 1 ? spotOf(ends.to) : llOf(l.line.at(-1)), n = walkPlan(await ask({ op: 'walk', from: pair(me), to: pair(goal) })).legs[0]; if (guide !== g || g.leg !== i) return;
      p.legs[i] = { ...n, start: l.start, end: l.end }; if (p.mode === 'walk') Object.assign(p, { s: n.s, m: n.m });
    } else {
      const got = await addExits(transitPlans(await ask({ op: 'transit', from: pair(me), to: pair(spotOf(ends.to)), at: sgNow() }))); if (guide !== g || !got.length) return;
      plans = { ...plans, transit: got }; nth = 0; g.leg = 0;
    }
    if (!g.leg) ends.from = { k: 'gps' }; Object.assign(g, { m: 0, lost: 0, look: null }); buzzed = ''; saveTrip(); track(); drawGo(); showRoute();
  } catch (e) { console.warn('No new route:', e.message); } // the old line stays
  if (guide === g) drawGuide();
}
// What to do now
function nowDo(p, g) {
  const l = p.legs[g.leg], first = rows(p)[0];
  if (g.look !== null) { const r = rows(p)[g.look]; return { ...r, sub: [r.sub, r.side].filter(Boolean).join(', ') }; }
  if (g.done) { const s = ends.to.k === 'pin' && spots.find(s => s.lat === ends.to.lat && s.lng === ends.to.lng); return { icon: icon('end'), head: t('here'), sub: s ? `${s.name}. ${blurb(s)}` : nameOf(ends.to) }; }
  if (!me) return { ...first, sub: live === null ? first.sub : t('noFix') };
  if (g.lost && Date.now() - g.lost > 8000) return { icon: icon('u'), head: t(l.k === 'walk' && byItself() ? 'lostNow' : 'lost'), sub: '', again: true };
  if (l.k === 'walk') {
    const at = l.turns.findIndex(x => x.m > g.m + 8), i = at < 0 ? l.turns.length - 1 : at, x = l.turns[i], d = Math.max(0, x.m - g.m), goal = goalOf(p, g.leg), say = y => y.k === 'end' ? t('toGo')(dist(y.m - g.m), goal.what) : t('ahead')(dist(y.m - g.m), turnText(y));
    // At the start, which way to go. A walk out of a station begins at an exit.
    if (g.m < 12) return { icon: icon(l.turns[0].k), head: turnText(l.turns[0]), sub: [l.exit ? t('byExit')(t('exitNo')(l.exit)) : '', say(x)].filter(Boolean).join('. ') };
    if (x.k === 'end') return { icon: icon('end'), head: say(x), sub: goal.name };
    const y = l.turns[i + 1], on = dist(y.m - x.m);
    return { icon: icon(x.k), head: d < 15 ? t('nowDo')(turnText(x)) : say(x), sub: x.road ? calm(x.road) : y.k === 'end' ? t('thenEnd')(goal.what, on) : t('then')(turnText(y), on), key: d < 15 ? `${g.leg}.${i}` : '' };
  }
  const rest = l.stops.filter(s => s.m > g.m + 25);
  if (g.m < 60) return { icon: badge(l.no), head: rideText(l), sub: `${stopText(l.from)}, ${t('due')(sgTime(l.start))}. ${rideSub(l)}` };
  if (rest.length < 2) return { icon: badge(l.no), head: t(l.k === 'bus' ? 'offNext' : 'offNextTrain'), sub: stopText(l.to), loud: true, key: `${g.leg}.off` };
  return { icon: badge(l.no), head: t('offIn')(rest.length), sub: t('nextIs')(stationName(rest[0].n), stopText(l.to)) };
}
function drawGuide() {
  const p = plan(), g = guide; if (!g || !p) return;
  const x = nowDo(p, g), l = p.legs[g.leg], all = l.at.at(-1) || 1, rest = Math.max(0, all - g.m), m = rest + p.legs.slice(g.leg + 1).reduce((a, q) => a + q.m, 0);
  // By bus or train you are not there before the timetable says so.
  const s = Math.max(l.s * rest / all + (p.end ? (p.end - l.end) / 1000 : 0), p.end ? (p.end - Date.now()) / 1000 : 0), later = p.start > Date.now() + 1800e3;
  if (x.key && x.key !== buzzed) { buzzed = x.key; navigator.vibrate?.(x.loud ? [250, 120, 250] : 150); }
  const html = `${x.icon}<div><b>${esc(x.head)}</b>${x.sub ? `<span>${esc(x.sub)}</span>` : ''}${x.again ? `<button type="button" id="g-again">${t('again')}</button>` : ''}</div>`;
  if ($('g-now').dataset.html !== html) { $('g-now').dataset.html = html; $('g-now').innerHTML = html; } $('g-now').classList.toggle('loud', !!x.loud);
  $('g-left').innerHTML = g.done ? '' : later ? t('fromTo')(sgTime(p.start), sgTime(p.end)) : `<b>${t('left')(mins(s), dist(m))}</b> ${t('arrive')(sgTime(Date.now() + s * 1000))}`;
  const old = me && !g.done && Date.now() - lastGood > 30000;
  $('g-rule').innerHTML = old ? esc(l.k === 'walk' ? t('stale')(me.at.slice(0, 5)) : t('staleRide')(stopText(l.to), sgTime(l.end))) : me && g.rule ? `${t('at')}<b class="${g.rule === 'none' ? 'ok' : 'no'}">${t('v')[g.rule][0]}</b>` : !me && live !== null ? t('noFixSub') : '';
  $('g-prev').setAttribute('aria-label', t('prev')); $('g-next').setAttribute('aria-label', t('next')); $('g-view').textContent = t(follow && me || !me && live !== null ? 'whole' : 'gpsBack'); $('g-stop').textContent = t('guideOff');
}
async function onMove(first) {
  if (!guide) {
    if (tabNow !== 'go' || plans || busy || wants) return;
    // The first location is often rough. Wait up to 6 seconds for a better one.
    if (sure(me) || first === 'late') begin(); else if (first) setTimeout(() => { if (me) onMove('late'); }, 6000);
    return;
  }
  const g = guide; track(); drawGuide(); map?.getSource('route')?.setData(routeData());
  if (first && follow) recentre(); else if (follow && sure(me)) map?.easeTo({ center: [me.lng, me.lat], duration: 600 });
  const k = sure(me) ? await judge(me).catch(() => '') : ''; if (guide === g && k !== g.rule) { g.rule = k; drawGuide(); }
}
$('g-bar').addEventListener('click', e => {
  const id = e.target.closest('button')?.id; if (!id || !guide) return;
  if (id === 'g-stop') return endGuide();
  if (id === 'g-view') { if (follow && me || !me && live !== null) { guide.look = null; showRoute(true); } else if (live === null) { follow = true; startLive('go'); } else recentre(); }
  else {
    const r = rows(plan()), now = guide.look ?? Math.max(0, r.findLastIndex(x => x.leg < guide.leg || x.leg === guide.leg && x.m <= guide.m + 8));
    guide.look = Math.max(0, Math.min(r.length - 1, now + (id === 'g-next' ? 1 : -1))); lookAt(r[guide.look]);
  }
  drawGuide();
});
$('g-now').addEventListener('click', e => { if (e.target.id === 'g-again' && guide) reroute(); });
// The minutes left go down, and a lost signal is said, without a new location too.
setInterval(() => { if (guide && !document.hidden) drawGuide(); }, 5000);
// The browser may drop the page in the middle of a trip, for example while you use another app. Offer to go on.
function restoreTrip() {
  const x = store.get('trip'); if (!CAN_GO || !x?.plan?.legs || Date.now() - x.at > 3 * 3600e3) return;
  ends = x.ends; how = x.how; plans = { [how]: [x.plan] }; nth = 0; resumed = { leg: x.leg || 0 }; tab('go'); drawGo(); showRoute(true);
}

// ---------- stations and bus stops nearby ----------
let ridesOf = '';
async function drawRides() {
  const at = CAN_GO && ref; $('ride').hidden = !at; if (!at) { ridesOf = ''; return; }
  // Walking with the location on: look again every 30 m or so.
  const key = [lang, places.length, at.k, (at.lat * 3500).toFixed(), (at.lng * 3500).toFixed()].join(); if (key === ridesOf) return; ridesOf = key;
  const cs = await squares(at, .0045).catch(() => []); if (key !== ridesOf) return;
  const off = (list, p, most) => list.map(x => ({ x, m: metres(at, p(x)) })).filter(x => x.m < most).sort((a, b) => a.m - b.m), exits = cs.flatMap(c => c.exits);
  const trains = off(places.filter(p => p[1] === 'mrt'), p => ({ lat: p[2], lng: p[3] }), 1500).slice(0, 3).map(({ x: p, m }) => {
    const door = off(exits.filter(e => metres(llOf(e.at), { lat: p[2], lng: p[3] }) < 330), e => llOf(e.at), 1500)[0];
    return { r: { raw: p[0], k: 'mrt', ...(door ? llOf(door.x.at) : { lat: p[2], lng: p[3] }) }, m: door ? door.m : m, icon: (p[5] || '').split(' ').filter(Boolean).map(badge).join(''), name: stationName(p[0]), sub: door ? t('exitNo')(door.x.n) : '' };
  }).sort((a, b) => a.m - b.m);
  const stops = off(cs.flatMap(c => c.bus), b => llOf(b.at), 500).slice(0, 6).map(({ x: b, m }) => ({ r: { raw: b.code ? `${b.name || t('mBus')} (${b.code})` : b.name || t('mBus'), k: 'stop', ...llOf(b.at) }, m, icon: '', name: b.name || t('mBus'), sub: [b.code, b.nos.length ? t('buses')(b.nos.join(', ')) : ''].filter(Boolean).join(', ') }));
  const all = [...trains, ...stops]; $('ride').hidden = !all.length; if (!all.length) return;
  $('ride').innerHTML = `<summary><b>${t('rides')}</b><span>${[trains[0] && `${lang === 'ko' && koName(trains[0].r.raw) || trains[0].r.raw} ${dist(trains[0].m)}`, stops[0] && `${t('mBus')} ${dist(stops[0].m)}`].filter(Boolean).join(', ')}</span></summary>
    <ol class="steps">${all.map((x, i) => `<li><button type="button" data-i="${i}">${x.icon ? `<i class="lns">${x.icon}</i>` : '<i class="sw stop"></i>'}<b>${esc(x.name)}</b><em>${dist(x.m)}</em><span>${esc(x.sub)}</span></button></li>`).join('')}</ol>`;
  $('ride').onclick = e => { const b = e.target.closest('button'); if (b) goTo(all[b.dataset.i].r, 'walk'); };
}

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
$('proof').addEventListener('click', e => { if (e.target.id === 'pf-gps') startLive('near'); });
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
const TABS = CAN_GO ? ['near', 'go', 'rule'] : ['near', 'rule']; let tabNow = 'near';
$('t-go').hidden = !CAN_GO;
function tab(n) {
  const was = tabNow; tabNow = n;
  for (const k of TABS) { const on = k === n; $('p-' + k).hidden = !on; $('t-' + k).setAttribute('aria-selected', on); $('t-' + k).tabIndex = on ? 0 : -1; }
  if (was === n || was !== 'go' && n !== 'go') return;
  if (was === 'go') { if (ends.from && ends.to) wants = null; if (liveFor === 'go' && !guide) stopLive(); }
  drawGo(); showRoute(); showTarget(); gpsLabel();
}
function openTab(k) {
  const was = tabNow; tab(k); $('panel').scrollTop = 0; if (was === k) return;
  if (k === 'go') { if (plans) return showRoute(true); if (!ends.to) ends = { from: { k: 'gps' }, to: ref && ref.k !== 'gps' ? ref : null }; begin(); }
  else if (was === 'go' && k === 'near' && ref && !guide) showTarget().then(b => { if (tabNow === 'near' && ref) isNamed(ref) ? frame(b) : fitNear(ref); });
}
for (const [i, k] of TABS.entries()) {
  $('t-' + k).addEventListener('click', () => openTab(k));
  $('t-' + k).addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = TABS[(i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length]; openTab(o); $('t-' + o).focus(); } });
}
const growText = () => { $('grow').textContent = t(document.querySelector('main').classList.contains('big') ? 'shrink' : 'grow'); };
$('grow').addEventListener('click', () => { $('grow').setAttribute('aria-expanded', document.querySelector('main').classList.toggle('big')); growText(); });
function speak() {
  document.documentElement.lang = lang; document.title = t('title');
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  $('all').innerHTML = t('all'); $('all').setAttribute('aria-label', $('all').textContent);
  $('map').setAttribute('aria-label', t('title'));
  gpsLabel(); proof(); drawGo(); showRoute(); drawGuide();
  for (const [l, x] of [['bus-name', t('mBus')], ['fuel-name', t('mFuel')], ['sight', nameText(16)], ['mrt-name', stationText()], ['area-name', areaText()]]) if (map?.getLayer(l)) map.setLayoutProperty(l, 'text-field', x);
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
  speak(); refreshPins(); loadView(); showTarget().then(b => { if (b && !touched && tabNow === 'near') frame(b, { animate: false }); });
  restoreTrip(); loadReports().catch(e => console.warn('No visitor reports:', e.message));
}).catch(e => { console.error(e); $('list').innerHTML = `<li class="none">${t('noData')}</li>`; });
// Pick up live location where it was left, but never trigger the permission question on opening.
if (store.get('live') && window.top === window) navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (p.state === 'granted' && live === null) startLive(resumed ? 'go' : 'near'); }).catch(() => {});
if (location.protocol === 'https:' && window.top === window) navigator.serviceWorker?.register('sw.js').catch(() => {});
}
