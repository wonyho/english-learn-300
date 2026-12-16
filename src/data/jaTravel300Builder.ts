import { Unit, EpisodeInfo } from '../types';
import jaTravelInfo from './ja_travel_info.json';
import jaTravelEpisodes from './ja_travel_episodes.json';
import jaTravelVocab from './ja_travel_vocab.json';

interface RawLineSpec {
  ep: string;
  line: string;
  speaker: string;
  ko: string;
  target: string;
  pron: string;
  start: number;
  end: number;
}

// 120 Dialogues specifications with full Japanese script & Korean phonetic pronunciations
const RAW_LINES: RawLineSpec[] = [
  // E01: 공항 도착
  { ep: 'E01', line: 'L01', speaker: 'traveler', ko: '실례합니다. 출구가 어디예요?', target: 'すみません、出口はどこですか。', pron: '스미마센, 데구치와 도코데스카', start: 26.821, end: 45.379 },
  { ep: 'E01', line: 'L02', speaker: 'local', ko: '저쪽이에요. 곧장 가세요.', target: 'あちらです。まっすぐ行ってください。', pron: '아치라데스. 맛스구 잇테 쿠다사이', start: 45.379, end: 65.502 },
  { ep: 'E01', line: 'L03', speaker: 'traveler', ko: '수하물 찾는 곳도 저쪽인가요?', target: '荷物受取所もあちらですか。', pron: '니모츠 우케토리쇼모 아치라데스카', start: 65.502, end: 83.28 },
  { ep: 'E01', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'はい、そうです。', pron: '하이, 소-데스', start: 83.28, end: 98.129 },

  // E02: 공항에서 유심/인터넷
  { ep: 'E02', line: 'L01', speaker: 'traveler', ko: '인터넷을 사용하고 싶어요.', target: 'インターネットを使いたいです。', pron: '인타-넷토오 츠카이타이데스', start: 154.512, end: 172.932 },
  { ep: 'E02', line: 'L02', speaker: 'clerk', ko: 'SIM 카드가 한 장 필요하세요?', target: 'SIMカードが一枚必要ですか。', pron: '심카-도가 이치마이 히츠요-데스카', start: 172.932, end: 191.802 },
  { ep: 'E02', line: 'L03', speaker: 'traveler', ko: '네. 이거 얼마예요?', target: 'はい。これはいくらですか。', pron: '하이. 코레와 이쿠라데스카', start: 191.802, end: 207.247 },
  { ep: 'E02', line: 'L04', speaker: 'clerk', ko: '천 엔이에요.', target: '千円です。', pron: '센엔데스', start: 207.247, end: 221.505 },

  // E03: 택시 타기
  { ep: 'E03', line: 'L01', speaker: 'traveler', ko: '이 호텔까지 부탁합니다.', target: 'このホテルまでお願いします。', pron: '코노 호테루마데 오네가이시마스', start: 274.321, end: 292.052 },
  { ep: 'E03', line: 'L02', speaker: 'driver', ko: '네, 타세요.', target: 'はい、どうぞ乗ってください。', pron: '하이, 도-조 놋테 쿠다사이', start: 292.052, end: 308.283 },
  { ep: 'E03', line: 'L03', speaker: 'traveler', ko: '여기서 멀어요?', target: 'ここから遠いですか。', pron: '코코카라 토오이데스카', start: 308.283, end: 323.722 },
  { ep: 'E03', line: 'L04', speaker: 'driver', ko: '아니요, 가까워요.', target: 'いいえ、近いです。', pron: '이이에, 치카이데스', start: 323.722, end: 338.504 },

  // E04: 택시 기사와 대화
  { ep: 'E04', line: 'L01', speaker: 'traveler', ko: '얼마나 걸려요?', target: 'どのくらいかかりますか。', pron: '도노쿠라이 카카리마스카', start: 388.117, end: 403.488 },
  { ep: 'E04', line: 'L02', speaker: 'driver', ko: '조금만 더 가면 돼요.', target: 'もう少しです。', pron: '모- 스코시데스', start: 403.488, end: 418.528 },
  { ep: 'E04', line: 'L03', speaker: 'traveler', ko: '여기서 내려 주세요.', target: 'ここで降ろしてください。', pron: '코코데 오로시테 쿠다사이', start: 418.528, end: 434.908 },
  { ep: 'E04', line: 'L04', speaker: 'driver', ko: '네, 알겠습니다.', target: 'はい、わかりました。', pron: '하이, 와카리마시타', start: 434.908, end: 449.124 },

  // E05: 호텔 체크인
  { ep: 'E05', line: 'L01', speaker: 'traveler', ko: '안녕하세요. 제 이름은 원호예요.', target: 'こんにちは。私の名前はウォノです。', pron: '곤니치와. 와타시노 나마에와 원호데스', start: 499.417, end: 519.824 },
  { ep: 'E05', line: 'L02', speaker: 'reception', ko: '예약하셨어요?', target: 'ご予約はありますか。', pron: '고요야쿠와 아리마스카', start: 519.824, end: 535.109 },
  { ep: 'E05', line: 'L03', speaker: 'traveler', ko: '네, 방 하나 예약했어요.', target: 'はい、一部屋予約しました。', pron: '하이, 히토헤야 요야쿠 시마시타', start: 535.109, end: 553.774 },
  { ep: 'E05', line: 'L04', speaker: 'reception', ko: '여권을 보여주세요.', target: 'パスポートを見せてください。', pron: '파스포-토오 미세테 쿠다사이', start: 553.774, end: 569.666 },

  // E06: 호텔 방 문의
  { ep: 'E06', line: 'L01', speaker: 'traveler', ko: '와이파이 있어요?', target: 'Wi-Fiはありますか。', pron: '와이파이와 아리마스카', start: 622.492, end: 637.283 },
  { ep: 'E06', line: 'L02', speaker: 'reception', ko: '네, 있어요.', target: 'はい、あります。', pron: '하이, 아리마스', start: 637.283, end: 651.139 },
  { ep: 'E06', line: 'L03', speaker: 'traveler', ko: '아침식사는 몇 시예요?', target: '朝食は何時ですか。', pron: '쵸-쇼쿠와 난지데스카', start: 651.139, end: 666.974 },
  { ep: 'E06', line: 'L04', speaker: 'reception', ko: '7시부터예요.', target: '七時からです。', pron: '시치지카라데스', start: 666.974, end: 682.718 },

  // E07: 아침식사 주문
  { ep: 'E07', line: 'L01', speaker: 'traveler', ko: '이거 하나 주세요.', target: 'これを一つください。', pron: '코레오 히토츠 쿠다사이', start: 730.817, end: 746.402 },
  { ep: 'E07', line: 'L02', speaker: 'server', ko: '커피도 마실래요?', target: 'コーヒーも飲みますか。', pron: '코-히-모 노미마스카', start: 746.402, end: 761.644 },
  { ep: 'E07', line: 'L03', speaker: 'traveler', ko: '네, 아이스 커피 한 잔 주세요.', target: 'はい、アイスコーヒーを一杯ください。', pron: '하이, 아이스코-히-오 잇파이 쿠다사이', start: 761.644, end: 781.082 },
  { ep: 'E07', line: 'L04', speaker: 'server', ko: '잠깐 기다리세요.', target: '少々お待ちください。', pron: '쇼-쇼- 오마치 쿠다사이', start: 781.082, end: 796.128 },

  // E08: 현지 식당 주문
  { ep: 'E08', line: 'L01', speaker: 'traveler', ko: '여기 뭐가 맛있어요?', target: 'ここでは何がおいしいですか。', pron: '코코데와 난가 오이시이데스카', start: 847.701, end: 864.67 },
  { ep: 'E08', line: 'L02', speaker: 'server', ko: '라멘이 맛있어요.', target: 'ラーメンがおいしいです。', pron: '라-멘가 오이시이데스', start: 864.67, end: 880.897 },
  { ep: 'E08', line: 'L03', speaker: 'traveler', ko: '그럼 한 그릇 주세요.', target: 'じゃあ、一杯ください。', pron: '쟈-, 잇파이 쿠다사이', start: 880.897, end: 897.469 },
  { ep: 'E08', line: 'L04', speaker: 'server', ko: '네, 잠깐 기다리세요.', target: 'はい、少々お待ちください。', pron: '하이, 쇼-쇼- 오마치 쿠다사이', start: 897.469, end: 914.506 },

  // E09: 주문 변경
  { ep: 'E09', line: 'L01', speaker: 'traveler', ko: '너무 맵지 않게 해 주세요.', target: 'あまり辛くしないでください。', pron: '아마리 카라쿠 시나이데 쿠다사이', start: 966.085, end: 983.336 },
  { ep: 'E09', line: 'L02', speaker: 'server', ko: '조금만 맵게요?', target: '少しだけ辛くしますか。', pron: '스코시다케 카라쿠 시마스카', start: 983.336, end: 998.662 },
  { ep: 'E09', line: 'L03', speaker: 'traveler', ko: '네. 그리고 물도 주세요.', target: 'はい。それから水もください。', pron: '하이. 소레카라 미즈모 쿠다사이', start: 998.662, end: 1016.915 },
  { ep: 'E09', line: 'L04', speaker: 'server', ko: '알겠습니다.', target: 'わかりました。', pron: '와카리마시타', start: 1016.915, end: 1031.545 },

  // E10: 계산하기
  { ep: 'E10', line: 'L01', speaker: 'traveler', ko: '얼마예요?', target: 'いくらですか。', pron: '이쿠라데스카', start: 1080.57, end: 1094.041 },
  { ep: 'E10', line: 'L02', speaker: 'cashier', ko: '천 엔이에요.', target: '千円です。', pron: '센엔데스', start: 1094.041, end: 1108.3 },
  { ep: 'E10', line: 'L03', speaker: 'traveler', ko: '카드를 사용할 수 있어요?', target: 'カードは使えますか。', pron: '카-도와 츠카에마스카', start: 1108.3, end: 1123.754 },
  { ep: 'E10', line: 'L04', speaker: 'cashier', ko: '네, 쓸 수 있어요.', target: 'はい、使えます。', pron: '하이, 츠카에마스', start: 1123.754, end: 1138.877 },

  // E11: 길 묻기
  { ep: 'E11', line: 'L01', speaker: 'traveler', ko: '시장이 어디예요?', target: '市場はどこですか。', pron: '이치바와 도코데스카', start: 1184.172, end: 1198.54 },
  { ep: 'E11', line: 'L02', speaker: 'local', ko: '여기서 곧장 가세요.', target: 'ここからまっすぐ行ってください。', pron: '코코카라 맛스구 잇테 쿠다사이', start: 1198.54, end: 1218.497 },
  { ep: 'E11', line: 'L03', speaker: 'traveler', ko: '멀어요?', target: '遠いですか。', pron: '토오이데스카', start: 1218.497, end: 1231.815 },
  { ep: 'E11', line: 'L04', speaker: 'local', ko: '아니요, 아주 가까워요.', target: 'いいえ、とても近いです。', pron: '이이에, 토테모 치카이데스', start: 1231.815, end: 1247.086 },

  // E12: 대중교통 이용
  { ep: 'E12', line: 'L01', speaker: 'traveler', ko: '시내로 가는 버스가 있어요?', target: '市内へ行くバスはありますか。', pron: '시나이에 이쿠 바스와 아리마스카', start: 1296.358, end: 1313.238 },
  { ep: 'E12', line: 'L02', speaker: 'local', ko: '네, 저쪽에 있어요.', target: 'はい、あちらにあります。', pron: '하이, 아치라니 아리마스', start: 1313.238, end: 1329.176 },
  { ep: 'E12', line: 'L03', speaker: 'traveler', ko: '이 버스가 맞아요?', target: 'このバスで合っていますか。', pron: '코노 바스데 앗테 이마스카', start: 1329.176, end: 1345.195 },
  { ep: 'E12', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'はい、合っています。', pron: '하이, 앗테 이마스', start: 1345.195, end: 1360.127 },

  // E13: 표 사기
  { ep: 'E13', line: 'L01', speaker: 'traveler', ko: '여기까지 표 한 장 주세요.', target: 'ここまで切符を一枚ください。', pron: '코코마데 킷푸오 이치마이 쿠다사이', start: 1408.06, end: 1425.297 },
  { ep: 'E13', line: 'L02', speaker: 'clerk', ko: '오늘 가세요?', target: '今日行きますか。', pron: '쿄- 이키마스카', start: 1425.297, end: 1440.05 },
  { ep: 'E13', line: 'L03', speaker: 'traveler', ko: '네, 지금 가요.', target: 'はい、今行きます package.', pron: '하이, 이마 이키마스', start: 1440.05, end: 1454.912 },
  { ep: 'E13', line: 'L04', speaker: 'clerk', ko: '여기 표입니다.', target: 'こちらが切符です。', pron: '코치라가 킷푸데스', start: 1454.912, end: 1470.545 },

  // E14: 길을 잃음
  { ep: 'E14', line: 'L01', speaker: 'traveler', ko: '죄송합니다. 길을 모르겠어요.', target: 'すみません。道がわかりません。', pron: '스미마센. 미치가 와카리마센', start: 1519.296, end: 1535.882 },
  { ep: 'E14', line: 'L02', speaker: 'local', ko: '어디로 가세요?', target: 'どこへ行きますか。', pron: '도코에 이키마스카', start: 1535.882, end: 1550.493 },
  { ep: 'E14', line: 'L03', speaker: 'traveler', ko: '이 호텔을 찾고 있어요.', target: 'このホテルを探しています。', pron: '코노 호테루오 사가시테 이마스', start: 1550.493, end: 1568.647 },
  { ep: 'E14', line: 'L04', speaker: 'local', ko: '도와드릴게요.', target: 'お手伝いします。', pron: '오테츠다이 시마스', start: 1568.647, end: 1584.758 },

  // E15: 가격 묻기
  { ep: 'E15', line: 'L01', speaker: 'traveler', ko: '이거 얼마예요?', target: 'これはいくらですか。', pron: '코레와 이쿠라데스카', start: 1632.907, end: 1647.747 },
  { ep: 'E15', line: 'L02', speaker: 'seller', ko: '500엔이에요.', target: '五百円です。', pron: '고햐쿠엔데스', start: 1647.747, end: 1662.015 },
  { ep: 'E15', line: 'L03', speaker: 'traveler', ko: '조금 비싸네요.', target: '少し高いですね。', pron: '스코시 타카이데스네', start: 1662.015, end: 1676.685 },
  { ep: 'E15', line: 'L04', speaker: 'seller', ko: '이건 더 싸요.', target: 'これはもっと安いです。', pron: '코레와 못토 야스이데스', start: 1676.685, end: 1692.921 },

  // E16: 크기/색상 바꾸기
  { ep: 'E16', line: 'L01', speaker: 'traveler', ko: '이 옷은 조금 커요.', target: 'この服は少し大きいです。', pron: '코노 후쿠와 스코시 오오키이데스', start: 1741.588, end: 1757.854 },
  { ep: 'E16', line: 'L02', speaker: 'clerk', ko: '작은 사이즈가 좋아요?', target: '小さいサイズがいいですか。', pron: '치이사이 사이즈가 이이데스카', start: 1757.854, end: 1774.839 },
  { ep: 'E16', line: 'L03', speaker: 'traveler', ko: '네, 작은 것으로 바꿔 주세요.', target: 'はい、小さいのに替えてください。', pron: '하이, 치이사이나니 카에테 쿠다사이', start: 1774.839, end: 1794.409 },
  { ep: 'E16', line: 'L04', speaker: 'clerk', ko: '네, 잠깐 기다리세요.', target: 'はい、少々お待ちください。', pron: '하이, 쇼-쇼- 오마치 쿠다사이', start: 1794.409, end: 1810.223 },

  // E17: 기념품 사기
  { ep: 'E17', line: 'L01', speaker: 'traveler', ko: '이게 마음에 들어요. 두 개 살게요.', target: 'これが好きです。二つ買います。', pron: '코레가 스키데스. 후타츠 카이마스', start: 1864.268, end: 1883.336 },
  { ep: 'E17', line: 'L02', speaker: 'seller', ko: '선물인가요?', target: 'お土産ですか。', pron: '오미야게데스카', start: 1883.336, end: 1898.375 },
  { ep: 'E17', line: 'L03', speaker: 'traveler', ko: '네, 한국으로 가져갈 거예요.', target: 'はい、韓国へ持って帰ります。', pron: '하이, 칸코쿠에 못테 카에리마스', start: 1898.375, end: 1916.924 },
  { ep: 'E17', line: 'L04', speaker: 'seller', ko: '감사합니다.', target: 'ありがとうございます。', pron: '아리가토- 고자이마스', start: 1916.924, end: 1931.055 },

  // E18: 현금/카드 결제
  { ep: 'E18', line: 'L01', speaker: 'traveler', ko: '현금과 카드 중 어느 쪽이 돼요?', target: '現金とカード、どちらが使えますか。', pron: '겐킨토 카-도, 도치라가 츠카에마스카', start: 1984.909, end: 2003.882 },
  { ep: 'E18', line: 'L02', speaker: 'cashier', ko: '둘 다 쓸 수 있어요.', target: 'どちらも使えます。', pron: '도치라모 츠카에마스', start: 2003.882, end: 2019.247 },
  { ep: 'E18', line: 'L03', speaker: 'traveler', ko: '그럼 카드로 부탁해요.', target: 'では、カードでお願いします。', pron: '데와, 카-도데 오네가이시마스', start: 2019.247, end: 2036.877 },
  { ep: 'E18', line: 'L04', speaker: 'cashier', ko: '네, 감사합니다.', target: 'はい、ありがとうございます。', pron: '하이, 아리가토- 고자이마스', start: 2036.877, end: 2052.174 },

  // E19: 현지인과 인사
  { ep: 'E19', line: 'L01', speaker: 'local', ko: '안녕하세요. 성함이 어떻게 되세요?', target: 'こんにちは。お名前は何ですか。', pron: '곤니치와. 오나마에와 난데스카', start: 2107.629, end: 2125.688 },
  { ep: 'E19', line: 'L02', speaker: 'traveler', ko: '원호예요. 한국에서 왔어요.', target: 'ウォノです。韓国から来ました。', pron: '원호데스. 칸코쿠카라 키마시타', start: 2125.688, end: 2145.419 },
  { ep: 'E19', line: 'L03', speaker: 'local', ko: '일본을 좋아하세요?', target: '日本は好きですか。', pron: '니혼와 스키데스카', start: 2145.419, end: 2162.296 },
  { ep: 'E19', line: 'L04', speaker: 'traveler', ko: '네, 정말 좋아해요.', target: 'はい、とても好きです。', pron: '하이, 토테모 스키데스', start: 2162.296, end: 2179.188 },

  // E20: 여행 이야기
  { ep: 'E20', line: 'L01', speaker: 'local', ko: '오늘은 어디 가세요?', target: '今日はどこへ行きますか。', pron: '쿄-와 도코에 이키마스카', start: 2233.174, end: 2247.962 },
  { ep: 'E20', line: 'L02', speaker: 'traveler', ko: '오늘은 시장에 가요.', target: '今日は市場へ行きます。', pron: '쿄-와 이치바에 이키마스', start: 2247.962, end: 2263.682 },
  { ep: 'E20', line: 'L03', speaker: 'local', ko: '내일은요?', target: '明日は？', pron: '아시타와?', start: 2263.682, end: 2277.625 },
  { ep: 'E20', line: 'L04', speaker: 'traveler', ko: '내일은 강을 보러 가고 싶어요.', target: '明日は川を見に行きたいです。', pron: '아시타와 카와오 미니 이키타이데스', start: 2277.625, end: 2295.85 },

  // E21: 사진 부탁
  { ep: 'E21', line: 'L01', speaker: 'traveler', ko: '사진 한 장 찍어주세요.', target: '写真を一枚撮ってください。', pron: '샤신오 이치마이 톳테 쿠다사이', start: 2343.755, end: 2361.64 },
  { ep: 'E21', line: 'L02', speaker: 'local', ko: '네, 여기에 서세요.', target: 'はい、ここに立ってください。', pron: '하이, 코코니 탓테 쿠다사이', start: 2361.64, end: 2378.118 },
  { ep: 'E21', line: 'L03', speaker: 'traveler', ko: '감사합니다.', target: 'ありがとうございます。', pron: '아리가토- 고자이마스', start: 2378.118, end: 2393.284 },
  { ep: 'E21', line: 'L04', speaker: 'local', ko: '예쁘게 잘 찍혔어요.', target: 'きれいに撮れました。', pron: '키레이니 톳테마시타', start: 2393.284, end: 2407.602 },

  // E22: 관광지 입장
  { ep: 'E22', line: 'L01', speaker: 'traveler', ko: '여기는 몇 시에 열어요?', target: 'ここは何時に開きますか。', pron: '코코와 난지니 아키마스카', start: 2457.662, end: 2474.344 },
  { ep: 'E22', line: 'L02', speaker: 'staff', ko: '아침 8시에 열어요.', target: '朝八時に開きます。', pron: '아사 하치지니 아키마스', start: 2474.344, end: 2491.428 },
  { ep: 'E22', line: 'L03', speaker: 'traveler', ko: '표 한 장에 얼마예요?', target: '切符一枚はいくらですか。', pron: '킷푸 이치마이와 이쿠라데스카', start: 2491.428, end: 2506.777 },
  { ep: 'E22', line: 'L04', speaker: 'staff', ko: '500엔이에요.', target: '五百円です。', pron: '고햐쿠엔데스', start: 2506.777, end: 2521.23 },

  // E23: 휴대폰/인터넷 문제
  { ep: 'E23', line: 'L01', speaker: 'traveler', ko: '제 스마트폰을 쓸 수 없어요.', target: '私のスマホが使えません。', pron: '와타시노 스마호가 츠카에마센', start: 2572.13, end: 2588.665 },
  { ep: 'E23', line: 'L02', speaker: 'staff', ko: '인터넷에 연결이 안 되나요?', target: 'インターネットにつながりませんか。', pron: '인타-넷토니 츠나가리마센카', start: 2588.665, end: 2605.109 },
  { ep: 'E23', line: 'L03', speaker: 'traveler', ko: '네, 조금 도와주세요.', target: 'はい、ちょっと手伝ってください。', pron: '하이, 춋토 테츠닷테 쿠다사이', start: 2605.109, end: 2622.753 },
  { ep: 'E23', line: 'L04', speaker: 'staff', ko: '한번 볼게요.', target: '見てみます。', pron: '미테 미마스', start: 2622.753, end: 2636.976 },

  // E24: 약국 가기
  { ep: 'E24', line: 'L01', speaker: 'traveler', ko: '배가 아파요.', target: 'お腹が痛いです。', pron: '오나카가 이타이데스', start: 2688.338, end: 2702.492 },
  { ep: 'E24', line: 'L02', speaker: 'pharmacist', ko: '많이 아프세요?', target: 'とても痛いですか。', pron: '토테모 이타이데스카', start: 2702.492, end: 2717.842 },
  { ep: 'E24', line: 'L03', speaker: 'traveler', ko: '조금 아파요. 약이 필요해요.', target: '少し痛いです。薬が必要です。', pron: '스코시 이타이데스. 쿠스리가 히츠요-데스', start: 2717.842, end: 2736.866 },
  { ep: 'E24', line: 'L04', speaker: 'pharmacist', ko: '네, 이 약을 드세요.', target: 'はい、この薬を飲んでください。', pron: '하이, 코노 쿠스리오 논데 쿠다사이', start: 2736.866, end: 2755.603 },

  // E25: 물건 분실
  { ep: 'E25', line: 'L01', speaker: 'traveler', ko: '가방을 잃어버렸어요.', target: 'かばんをなくしました。', pron: '카방오 나쿠시마시타', start: 2794.775, end: 2812.358 },
  { ep: 'E25', line: 'L02', speaker: 'staff', ko: '어디서 잃어버리셨어요?', target: 'どこでなくしましたか。', pron: '도코데 나쿠시마시타카', start: 2812.358, end: 2828.167 },
  { ep: 'E25', line: 'L03', speaker: 'traveler', ko: '역이에요. 찾는 것 좀 도와주세요.', target: '駅です。探すのを手伝ってください。', pron: '에키데스. 사가스노오 테츠닷테 쿠다사이', start: 2828.167, end: 2848.423 },
  { ep: 'E25', line: 'L04', speaker: 'staff', ko: '네, 같이 찾아봐요.', target: 'はい、一緒に探しましょう。', pron: '하이, 잇쇼니 사가시마쇼-', start: 2848.423, end: 2865.253 },

  // E26: 호텔 방 문제
  { ep: 'E26', line: 'L01', speaker: 'traveler', ko: '방에 문제가 있어요.', target: '部屋に問題があります。', pron: '헤야니 몬다이가 아리마스', start: 2930.995, end: 2946.061 },
  { ep: 'E26', line: 'L02', speaker: 'reception', ko: '어떤 문제인가요?', target: 'どんな問題ですか。', pron: '돈나 몬다이데스카', start: 2946.061, end: 2960.597 },
  { ep: 'E26', line: 'L03', speaker: 'traveler', ko: '에어컨이 작동하지 않아요.', target: 'エアコンが動きません。', pron: '에아콘가 우고키마센', start: 2960.597, end: 2977.301 },
  { ep: 'E26', line: 'L04', speaker: 'reception', ko: '직원을 보내겠습니다.', target: 'スタッフを行かせます。', pron: '스탓푸오 이카세마스', start: 2977.301, end: 2993.399 },

  // E27: 마지막 날 추천 받기
  { ep: 'E27', line: 'L01', speaker: 'traveler', ko: '오늘은 어디로 가는 게 좋을까요?', target: '今日はどこへ行くのがいいですか。', pron: '쿄-와 도코에 이쿠노가 이이데스카', start: 3042.831, end: 3060.771 },
  { ep: 'E27', line: 'L02', speaker: 'local', ko: '근처 시장이 좋아요.', target: '近くの市場がいいですよ。', pron: '치카쿠노 이치바가 이이데스요', start: 3060.771, end: 3076.621 },
  { ep: 'E27', line: 'L03', speaker: 'traveler', ko: '걸어갈 수 있나요?', target: '歩いて行けますか。', pron: '아루이테 이케마스카', start: 3076.621, end: 3091.737 },
  { ep: 'E27', line: 'L04', speaker: 'local', ko: '네, 아주 가까워요.', target: 'はい、とても近いです。', pron: '하이, 토테모 치카이데스', start: 3091.737, end: 3107.687 },

  // E28: 마지막 현지 음식
  { ep: 'E28', line: 'L01', speaker: 'traveler', ko: '여기 뭐가 맛있어요?', target: 'ここでは何がおいしいですか。', pron: '코코데와 난가 오이시이데스카', start: 3157.944, end: 3174.912 },
  { ep: 'E28', line: 'L02', speaker: 'server', ko: '라멘이 정말 맛있어요.', target: 'ラーメンが本当においしいです。', pron: '라-멘가 혼토-니 오이시이데스', start: 3174.912, end: 3192.109 },
  { ep: 'E28', line: 'L03', speaker: 'traveler', ko: '그럼 한 그릇 주세요.', target: 'では、一杯ください。', pron: '데와, 잇파이 쿠다사이', start: 3192.109, end: 3208.435 },
  { ep: 'E28', line: 'L04', speaker: 'server', ko: '네, 여기 있습니다.', target: 'はい、どうぞ。', pron: '하이, 도-조', start: 3208.435, end: 3223.648 },

  // E29: 호텔 체크아웃
  { ep: 'E29', line: 'L01', speaker: 'traveler', ko: '지금 체크아웃할게요.', target: '今、チェックアウトします。', pron: '이마, 쳇쿠아우토 시마스', start: 3275.7, end: 3292.083 },
  { ep: 'E29', line: 'L02', speaker: 'reception', ko: '네. 공항에 가시나요?', target: 'はい。空港へ行きますか。', pron: '하이. 쿠-코-에 이키마스카', start: 3292.083, end: 3307.729 },
  { ep: 'E29', line: 'L03', speaker: 'traveler', ko: '네, 택시가 필요해요.', target: 'はい、タクシーが必要です。', pron: '하이, 타쿠시-가 히츠요-데스', start: 3307.729, end: 3326.689 },
  { ep: 'E29', line: 'L04', speaker: 'reception', ko: '불러 드리겠습니다.', target: 'お呼びします。', pron: '오요비 시마스', start: 3326.689, end: 3343.224 },

  // E30: 귀국
  { ep: 'E30', line: 'L01', speaker: 'traveler', ko: '출발 로비는 어디예요?', target: '出発ロビーはどこですか。', pron: '슛파츠 로비-와 도코데스카', start: 3396.48, end: 3412.871 },
  { ep: 'E30', line: 'L02', speaker: 'staff', ko: '저쪽으로 가세요.', target: 'あちらへ行ってください。', pron: '아치라에 잇테 쿠다사이', start: 3412.871, end: 3429.626 },
  { ep: 'E30', line: 'L03', speaker: 'traveler', ko: '감사합니다. 안녕히 계세요.', target: 'ありがとうございます。さようなら。', pron: '아리가토- 고자이마스. 사요-나라', start: 3429.626, end: 3448.243 },
  { ep: 'E30', line: 'L04', speaker: 'staff', ko: '네, 좋은 여행 되세요.', target: 'はい、良い旅を。', pron: '하이, 요이 타비오', start: 3448.243, end: 3463.738 }
];

export function buildJaTravelUnits(): Unit[] {
  return (jaTravelEpisodes as EpisodeInfo[]).map((ep, index) => {
    const epNum = parseInt(ep.episodeId.replace('E', ''), 10);
    const unitId = `ja_${ep.episodeId}`;

    // 1. 에피소드의 기본 대화 내용만 플레이 ("마지막으로 자연속도로..." 성우 멘트 ~2.7초 건너뛰고 순수 원어민 대화 자막 음성만)
    const rawAgainStart = ep.sections?.again?.allVideoStart ?? ep.sections?.listen?.allVideoStart ?? 0;
    const dialogueStart = Number((rawAgainStart + 2.7).toFixed(3));
    const dialogueEnd = ep.sections?.again?.allVideoEnd ?? ep.sections?.listen?.allVideoEnd ?? (dialogueStart + 12);
    const dialogueDuration = Number((dialogueEnd - dialogueStart).toFixed(3));

    // 원어민 대화 구간(dialogueStart ~ dialogueEnd) 내에서 각 문장(L01~L04)의 재생 구간을 정밀 분할
    const matchedLines = RAW_LINES.filter((l) => l.ep === ep.episodeId);
    const weights = matchedLines.map((l) => Math.max(5, (l.target || '').length));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;

    let currentLineStart = dialogueStart;
    const epLines = matchedLines.map((l, lIdx) => {
      const lineWeight = weights[lIdx];
      const isLast = lIdx === matchedLines.length - 1;
      const lineDuration = isLast
        ? Number((dialogueEnd - currentLineStart).toFixed(3))
        : Number((dialogueDuration * (lineWeight / totalWeight)).toFixed(3));
      const lineStart = currentLineStart;
      const lineEnd = isLast ? dialogueEnd : Number((lineStart + lineDuration).toFixed(3));
      currentLineStart = lineEnd;

      return {
        lineNum: lIdx + 1,
        speaker: l.speaker,
        ko: l.ko,
        target: l.target,
        pron: l.pron,
        start: lineStart,
        end: lineEnd,
      };
    });

    // 2. 에피소드에서 기본 대화 내용을 설명하는 내용만 플레이 (한 줄씩 설명 강의 구간: teach, 에피소드 전체 비디오가 아님)
    const teachStart = ep.sections?.teach?.allVideoStart ?? (dialogueEnd + 1);
    const teachEnd = ep.sections?.teach?.allVideoEnd ?? (teachStart + 70);
    const teachDuration = Number((teachEnd - teachStart).toFixed(3));

    return {
      unitId,
      wordId: index + 1,
      unitNum: index + 1,
      courseId: 'ja_travel',
      title: `${ep.episodeId}. ${ep.titleKo}`,
      korean: ep.titleKo,
      target: epLines.map(l => l.target).join(' / '),
      pronunciation: epLines.map(l => l.pron).join(' / '),
      episodeId: ep.episodeId,
      episodeNum: epNum,
      episodeTitle: ep.titleKo,
      episodeLocation: ep.locationKo || '',
      learningObjective: ep.learningObjectiveKo || '',
      lines: epLines,
      videoFile: `${ep.episodeId}_16x9.mp4`,
      duration: dialogueDuration,
      allVideoStart: dialogueStart,
      allVideoEnd: dialogueEnd,
      episodeStart: ep.allVideoStart,
      episodeEnd: ep.allVideoEnd,
      segments: {
        sentence: {
          start: 0,
          end: dialogueDuration,
          duration: dialogueDuration,
          ttsLang: 'ja',
          text: ep.titleKo,
          label: '한 문장씩 반복 듣기',
          allVideoStart: dialogueStart,
          allVideoEnd: dialogueEnd,
        },
        dialogue: {
          start: 0,
          end: dialogueDuration,
          duration: dialogueDuration,
          ttsLang: 'ja',
          text: ep.titleKo,
          label: '기본 대화 내용만 재생',
          allVideoStart: dialogueStart,
          allVideoEnd: dialogueEnd,
        },
        teach: {
          start: 0,
          end: teachDuration,
          duration: teachDuration,
          ttsLang: 'ko',
          text: `[대화 설명] ${ep.titleKo}`,
          label: '대화 설명/해설 내용 재생',
          allVideoStart: teachStart,
          allVideoEnd: teachEnd,
        },
      },
    };
  });
}

export { jaTravelInfo, jaTravelEpisodes, jaTravelVocab };
