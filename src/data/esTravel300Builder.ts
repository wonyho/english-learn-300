import { Unit, EpisodeInfo } from '../types';
import esTravelInfo from './es_travel_info.json';
import esTravelEpisodes from './es_travel_episodes.json';
import esTravelVocab from './es_travel_vocab.json';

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

// 120 Dialogues specifications with full Spanish script & Korean phonetic pronunciations
const RAW_LINES: RawLineSpec[] = [
  // E01: 공항 도착
  { ep: 'E01', line: 'L01', speaker: 'traveler', ko: '실례합니다. 출구가 어디예요?', target: 'Perdón, ¿dónde está la salida?', pron: '뻬르돈, 돈데 에스따 라 살리다?', start: 26.943, end: 44.646 },
  { ep: 'E01', line: 'L02', speaker: 'local', ko: '저쪽이에요. 곧장 가세요.', target: 'Está allí. Siga recto, por favor.', pron: '에스따 아지. 시가 렉또, 뽀르 파보르', start: 44.646, end: 64.939 },
  { ep: 'E01', line: 'L03', speaker: 'traveler', ko: '수하물 찾는 곳도 저쪽인가요?', target: '¿La recogida de equipaje también está allí?', pron: '라 레꼬히다 데 에끼빠헤 땀비엔 에스따 아지?', start: 64.939, end: 83.671 },
  { ep: 'E01', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'Sí, así es.', pron: '시, 아시 에스', start: 83.671, end: 98.383 },

  // E02: 공항에서 유심/인터넷
  { ep: 'E02', line: 'L01', speaker: 'traveler', ko: '인터넷을 사용하고 싶어요.', target: 'Quiero usar internet.', pron: '끼에로 우사르 인떼르넷', start: 154.468, end: 170.278 },
  { ep: 'E02', line: 'L02', speaker: 'clerk', ko: 'SIM 카드 하나 필요하세요?', target: '¿Necesita una tarjeta SIM?', pron: '네쎄시따 우나 따르헤따 심?', start: 170.278, end: 186.892 },
  { ep: 'E02', line: 'L03', speaker: 'traveler', ko: '네. 이거 얼마예요?', target: 'Sí. ¿Cuánto cuesta esto?', pron: '시. 꽌또 꾸에스따 에스또?', start: 186.892, end: 205.232 },
  { ep: 'E02', line: 'L04', speaker: 'clerk', ko: '십 유로예요.', target: 'Cuesta diez euros.', pron: '꾸에스따 디에스 에우로스', start: 205.232, end: 220.341 },

  // E03: 택시 타기
  { ep: 'E03', line: 'L01', speaker: 'traveler', ko: '이 호텔까지 가 주세요.', target: 'Por favor, lléveme hasta este hotel.', pron: '뽀르 파보르, 예베메 아스따 에스떼 오뗄', start: 271.604, end: 289.441 },
  { ep: 'E03', line: 'L02', speaker: 'driver', ko: '네, 타세요.', target: 'Sí, suba por favor.', pron: '시, 수바 뽀르 파보르', start: 289.441, end: 304.639 },
  { ep: 'E03', line: 'L03', speaker: 'traveler', ko: '여기서 멀어요?', target: '¿Está lejos de aquí?', pron: '에스따 레호스 데 아끼?', start: 304.639, end: 319.605 },
  { ep: 'E03', line: 'L04', speaker: 'driver', ko: '아니요, 가까워요.', target: 'No, está cerca.', pron: '노, 에스따 세르까', start: 319.605, end: 334.96 },

  // E04: 택시 기사와 대화
  { ep: 'E04', line: 'L01', speaker: 'traveler', ko: '얼마나 걸려요?', target: '¿Cuánto tiempo tarda?', pron: '꽌또 띠엠뽀 따르다?', start: 383.95, end: 398.848 },
  { ep: 'E04', line: 'L02', speaker: 'driver', ko: '조금만 더 가면 돼요.', target: 'Falta poco.', pron: '팔따 뽀꼬', start: 398.848, end: 413.494 },
  { ep: 'E04', line: 'L03', speaker: 'traveler', ko: '여기서 내려 주세요.', target: 'Déjeme aquí, por favor.', pron: '데헤메 아끼, 뽀르 파보르', start: 413.494, end: 430.109 },
  { ep: 'E04', line: 'L04', speaker: 'driver', ko: '네, 알겠습니다.', target: 'Sí, de acuerdo.', pron: '시, 데 아꾸에르도', start: 430.109, end: 445.043 },

  // E05: 호텔 체크인
  { ep: 'E05', line: 'L01', speaker: 'traveler', ko: '안녕하세요. 제 이름은 원호예요.', target: 'Hola. Mi nombre es Won Ho.', pron: '올라. 미 놈브레 에스 원호', start: 493.594, end: 513.026 },
  { ep: 'E05', line: 'L02', speaker: 'reception', ko: '예약하셨어요?', target: '¿Tiene una reserva?', pron: '띠에네 우나 레세르바?', start: 513.026, end: 527.99 },
  { ep: 'E05', line: 'L03', speaker: 'traveler', ko: '네, 방 하나 예약했어요.', target: 'Sí, reservé una habitación.', pron: '시, 레세르베 우나 아비따시온', start: 527.99, end: 545.508 },
  { ep: 'E05', line: 'L04', speaker: 'reception', ko: '여권을 보여 주세요.', target: 'Muéstreme su pasaporte, por favor.', pron: '무에스뜨레메 수 빠사뽀르떼, 뽀르 파보르', start: 545.508, end: 562.629 },

  // E06: 호텔 방 문의
  { ep: 'E06', line: 'L01', speaker: 'traveler', ko: '와이파이 있어요?', target: '¿Hay Wi-Fi?', pron: '아이 와이파이?', start: 613.887, end: 628.071 },
  { ep: 'E06', line: 'L02', speaker: 'reception', ko: '네, 있어요.', target: 'Sí, hay.', pron: '시, 아이', start: 628.071, end: 642.145 },
  { ep: 'E06', line: 'L03', speaker: 'traveler', ko: '아침은 몇 시예요?', target: '¿A qué hora es el desayuno?', pron: '아 께 오라 에스 엘 데사유노?', start: 642.145, end: 657.969 },
  { ep: 'E06', line: 'L04', speaker: 'reception', ko: '일곱 시부터예요.', target: 'Desde las siete.', pron: '데스데 라스 시에떼', start: 657.969, end: 672.794 },

  // E07: 아침식사 주문
  { ep: 'E07', line: 'L01', speaker: 'traveler', ko: '이거 하나 주세요.', target: 'Quiero uno de estos, por favor.', pron: '끼에로 우노 데 에스또스, 뽀르 파보르', start: 720.919, end: 737.783 },
  { ep: 'E07', line: 'L02', speaker: 'server', ko: '커피도 드실래요?', target: '¿Quiere tomar café también?', pron: '끼에레 또마르 까페 땀비엔?', start: 737.783, end: 753.57 },
  { ep: 'E07', line: 'L03', speaker: 'traveler', ko: '네, 아이스커피 한 잔 주세요.', target: 'Sí, un café con hielo, por favor.', pron: '시, 운 까페 꼰 이에로, 뽀르 파보르', start: 753.57, end: 772.551 },
  { ep: 'E07', line: 'L04', speaker: 'server', ko: '잠시 기다려 주세요.', target: 'Espere un momento, por favor.', pron: '에스뻬레 운 모멘또, 뽀르 파보르', start: 772.551, end: 788.941 },

  // E08: 현지 식당 주문
  { ep: 'E08', line: 'L01', speaker: 'traveler', ko: '여기 뭐가 맛있어요?', target: '¿Qué está rico aquí?', pron: '께 에스따 리꼬 아끼?', start: 843.55, end: 858.933 },
  { ep: 'E08', line: 'L02', speaker: 'server', ko: '파에야가 맛있어요.', target: 'La paella está muy rica.', pron: '라 빠에야 에스따 무이 리까', start: 858.933, end: 875.026 },
  { ep: 'E08', line: 'L03', speaker: 'traveler', ko: '좋아요. 하나 주세요.', target: 'Bien. Quiero una, por favor.', pron: '비엔. 끼에로 우나, 뽀르 파보르', start: 875.026, end: 893.933 },
  { ep: 'E08', line: 'L04', speaker: 'server', ko: '네, 잠시 기다려 주세요.', target: 'Sí, espere un momento.', pron: '시, 에스뻬레 운 모멘또', start: 893.933, end: 910.437 },

  // E09: 주문 변경
  { ep: 'E09', line: 'L01', speaker: 'traveler', ko: '너무 맵지 않게 해 주세요.', target: 'Por favor, que no esté muy picante.', pron: '뽀르 파보르, 께 노 에스떼 무이 삐깐떼', start: 962.101, end: 979.867 },
  { ep: 'E09', line: 'L02', speaker: 'server', ko: '조금만 맵게요?', target: '¿Solo un poco picante?', pron: '솔로 운 뽀꼬 삐깐떼?', start: 979.867, end: 995.053 },
  { ep: 'E09', line: 'L03', speaker: 'traveler', ko: '네, 그리고 물도 주세요.', target: 'Sí, y agua también, por favor.', pron: '시, 이 아구아 땀비엔, 뽀르 파보르', start: 995.053, end: 1013.47 },
  { ep: 'E09', line: 'L04', speaker: 'server', ko: '알겠습니다.', target: 'De acuerdo.', pron: '데 아꾸에르도', start: 1013.47, end: 1027.293 },

  // E10: 계산하기
  { ep: 'E10', line: 'L01', speaker: 'traveler', ko: '얼마예요?', target: '¿Cuánto cuesta?', pron: '꽌또 꾸에스따?', start: 1075.723, end: 1089.489 },
  { ep: 'E10', line: 'L02', speaker: 'cashier', ko: '십 유로예요.', target: 'Diez euros.', pron: '디에스 에우로스', start: 1089.489, end: 1103.877 },
  { ep: 'E10', line: 'L03', speaker: 'traveler', ko: '카드 사용할 수 있어요?', target: '¿Puedo usar tarjeta?', pron: '뿌에도 우사르 따르헤따?', start: 1103.877, end: 1119.478 },
  { ep: 'E10', line: 'L04', speaker: 'cashier', ko: '네, 됩니다.', target: 'Sí, puede.', pron: '시, 뿌에데', start: 1119.478, end: 1133.427 },

  // E11: 길 묻기
  { ep: 'E11', line: 'L01', speaker: 'traveler', ko: '시장은 어디예요?', target: '¿Dónde está el mercado?', pron: '돈데 에스따 엘 메르까도?', start: 1177.313, end: 1192.737 },
  { ep: 'E11', line: 'L02', speaker: 'local', ko: '여기서 곧장 가세요.', target: 'Vaya recto desde aquí.', pron: '바야 렉또 데스데 아끼', start: 1192.737, end: 1208.741 },
  { ep: 'E11', line: 'L03', speaker: 'traveler', ko: '멀어요?', target: '¿Está lejos?', pron: '에스따 레호스?', start: 1208.741, end: 1222.401 },
  { ep: 'E11', line: 'L04', speaker: 'local', ko: '아니요, 아주 가까워요.', target: 'No, está muy cerca.', pron: '노, 에스따 무이 세르까', start: 1222.401, end: 1238.392 },

  // E12: 대중교통 이용
  { ep: 'E12', line: 'L01', speaker: 'traveler', ko: '시내로 가는 버스가 있어요?', target: '¿Hay un autobús al centro?', pron: '아이 운 아우또부스 알 센뜨로?', start: 1285.212, end: 1301.606 },
  { ep: 'E12', line: 'L02', speaker: 'local', ko: '네, 저쪽에 있어요.', target: 'Sí, está allí.', pron: '시, 에스따 아지', start: 1301.606, end: 1317.018 },
  { ep: 'E12', line: 'L03', speaker: 'traveler', ko: '이 버스 맞아요?', target: '¿Este autobús va al centro?', pron: '에스떼 아우또부스 바 알 센뜨로?', start: 1317.018, end: 1332.759 },
  { ep: 'E12', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'Sí, correcto.', pron: '시, 꼬렉또', start: 1332.759, end: 1347.303 },

  // E13: 표 사기
  { ep: 'E13', line: 'L01', speaker: 'traveler', ko: '여기까지 표 한 장 주세요.', target: 'Un billete hasta aquí, por favor.', pron: '운 비예떼 아스따 아끼, 뽀르 파보르', start: 1393.764, end: 1411.595 },
  { ep: 'E13', line: 'L02', speaker: 'clerk', ko: '오늘 가세요?', target: '¿Va hoy?', pron: '바 오이?', start: 1411.595, end: 1425.406 },
  { ep: 'E13', line: 'L03', speaker: 'traveler', ko: '네, 지금 가요.', target: 'Sí, voy ahora.', pron: '시, 보이 아오라', start: 1425.406, end: 1440.909 },
  { ep: 'E13', line: 'L04', speaker: 'clerk', ko: '여기 표입니다.', target: 'Aquí tiene su billete.', pron: '아끼 띠에네 수 비예떼', start: 1440.909, end: 1456.269 },

  // E14: 길을 잃음
  { ep: 'E14', line: 'L01', speaker: 'traveler', ko: '죄송합니다. 길을 모르겠어요.', target: 'Perdón. No conozco el camino.', pron: '뻬르돈. 노 꼬노스꼬 엘 까미노', start: 1504.442, end: 1524.225 },
  { ep: 'E14', line: 'L02', speaker: 'local', ko: '어디 가세요?', target: '¿A dónde va?', pron: '아 돈데 바?', start: 1524.225, end: 1538.007 },
  { ep: 'E14', line: 'L03', speaker: 'traveler', ko: '이 호텔을 찾고 있어요.', target: 'Estoy buscando este hotel.', pron: '에스또이 부스깐도 에스떼 오뗄', start: 1538.007, end: 1554.194 },
  { ep: 'E14', line: 'L04', speaker: 'local', ko: '제가 도와드릴게요.', target: 'Le ayudo.', pron: '레 아유도', start: 1554.194, end: 1568.489 },

  // E15: 가격 묻기
  { ep: 'E15', line: 'L01', speaker: 'traveler', ko: '이거 얼마예요?', target: '¿Cuánto cuesta esto?', pron: '꽌또 꾸에스따 에스또?', start: 1615.17, end: 1630.137 },
  { ep: 'E15', line: 'L02', speaker: 'seller', ko: '오 유로예요.', target: 'Cinco euros.', pron: '싱꼬 에우로스', start: 1630.137, end: 1644.761 },
  { ep: 'E15', line: 'L03', speaker: 'traveler', ko: '조금 비싸네요.', target: 'Es un poco caro.', pron: '에스 운 뽀꼬 까로', start: 1644.761, end: 1659.782 },
  { ep: 'E15', line: 'L04', speaker: 'seller', ko: '이건 더 싸요.', target: 'Esto es más barato.', pron: '에스또 에스 마스 바라또', start: 1659.782, end: 1675.943 },

  // E16: 크기/색상 바꾸기
  { ep: 'E16', line: 'L01', speaker: 'traveler', ko: '이 옷 조금 커요.', target: 'Esta ropa es un poco grande.', pron: '에스따 로빠 에스 운 뽀꼬 그란데', start: 1724.675, end: 1741.271 },
  { ep: 'E16', line: 'L02', speaker: 'clerk', ko: '작은 사이즈 원하세요?', target: '¿Quiere una talla más pequeña?', pron: '끼에레 우나 따야 마스 뻬께냐?', start: 1741.271, end: 1757.862 },
  { ep: 'E16', line: 'L03', speaker: 'traveler', ko: '네, 작은 걸로 바꿔 주세요.', target: 'Sí, cámbielo por uno más pequeño, por favor.', pron: '시, 깜비엘로 뽀르 우노 마스 뻬께뇨, 뽀르 파보르', start: 1757.862, end: 1777.863 },
  { ep: 'E16', line: 'L04', speaker: 'clerk', ko: '네, 잠시 기다려 주세요.', target: 'Sí, espere un momento.', pron: '시, 에스뻬레 운 모멘또', start: 1777.863, end: 1794.366 },

  // E17: 기념품 사기
  { ep: 'E17', line: 'L01', speaker: 'traveler', ko: '이거 좋아요. 두 개 살게요.', target: 'Me gusta esto. Voy a comprar dos.', pron: '메 구스따 에스또. 보이 아 콤쁘라르 도스', start: 1848.329, end: 1868.663 },
  { ep: 'E17', line: 'L02', speaker: 'seller', ko: '선물이에요?', target: '¿Es un regalo?', pron: '에스 운 레갈로?', start: 1868.663, end: 1882.823 },
  { ep: 'E17', line: 'L03', speaker: 'traveler', ko: '네, 한국에 가져갈 거예요.', target: 'Sí, lo llevaré a Corea.', pron: '시, 로 예바레 아 꼬레아', start: 1882.823, end: 1900.046 },
  { ep: 'E17', line: 'L04', speaker: 'seller', ko: '감사합니다.', target: 'Gracias.', pron: '그라시아스', start: 1900.046, end: 1913.91 },

  // E18: 현금/카드 결제
  { ep: 'E18', line: 'L01', speaker: 'traveler', ko: '현금이나 카드 돼요?', target: '¿Puedo pagar en efectivo o con tarjeta?', pron: '뿌에도 빠가르 엔 에펙띠보 오 꼰 따르헤따?', start: 1965.094, end: 1982.568 },
  { ep: 'E18', line: 'L02', speaker: 'cashier', ko: '둘 다 됩니다.', target: 'Puede usar los dos.', pron: '뿌에데 우사르 로스 도스', start: 1982.568, end: 1997.61 },
  { ep: 'E18', line: 'L03', speaker: 'traveler', ko: '그럼 카드로 할게요.', target: 'Entonces, con tarjeta.', pron: '엔똔세스, 꼰 따르헤따', start: 1997.61, end: 2014.125 },
  { ep: 'E18', line: 'L04', speaker: 'cashier', ko: '네, 감사합니다.', target: 'Sí, gracias.', pron: '시, 그라시아스', start: 2014.125, end: 2028.91 },

  // E19: 현지인과 인사
  { ep: 'E19', line: 'L01', speaker: 'local', ko: '안녕하세요. 이름이 뭐예요?', target: 'Hola. ¿Cómo se llama?', pron: '올라. 꼬모 세 야마?', start: 2080.777, end: 2098.748 },
  { ep: 'E19', line: 'L02', speaker: 'traveler', ko: '제 이름은 원호예요. 한국에서 왔어요.', target: 'Me llamo Won Ho. Vengo de Corea.', pron: '메 야모 원호. 벵고 데 꼬레아', start: 2098.748, end: 2119.697 },
  { ep: 'E19', line: 'L03', speaker: 'local', ko: '스페인 좋아하세요?', target: '¿Le gusta España?', pron: '레 구스따 에스빠냐?', start: 2119.697, end: 2134.688 },
  { ep: 'E19', line: 'L04', speaker: 'traveler', ko: '네, 정말 좋아해요.', target: 'Sí, me gusta mucho.', pron: '시, 메 구스따 무초', start: 2134.688, end: 2150.964 },

  // E20: 여행 이야기
  { ep: 'E20', line: 'L01', speaker: 'local', ko: '오늘 어디 가요?', target: '¿A dónde va hoy?', pron: '아 돈데 바 오이?', start: 2203.024, end: 2217.565 },
  { ep: 'E20', line: 'L02', speaker: 'traveler', ko: '오늘 시장에 가요.', target: 'Hoy voy al mercado.', pron: '오이 보이 알 메르까도', start: 2217.565, end: 2232.784 },
  { ep: 'E20', line: 'L03', speaker: 'local', ko: '내일은요?', target: '¿Y mañana?', pron: '이 마냐나?', start: 2232.784, end: 2246.499 },
  { ep: 'E20', line: 'L04', speaker: 'traveler', ko: '내일은 강을 보러 가고 싶어요.', target: 'Mañana quiero ir a ver el río.', pron: '마냐나 끼에로 이르 아 베르 엘 리오', start: 2246.499, end: 2264.092 },

  // E21: 사진 부탁
  { ep: 'E21', line: 'L01', speaker: 'traveler', ko: '사진 하나 찍어 주세요.', target: 'Por favor, tome una foto.', pron: '뽀르 파보르, 또메 우나 포또', start: 2309.692, end: 2326.463 },
  { ep: 'E21', line: 'L02', speaker: 'local', ko: '네, 여기 서세요.', target: 'Sí, póngase aquí.', pron: '시, 뽕가세 아끼', start: 2326.463, end: 2341.854 },
  { ep: 'E21', line: 'L03', speaker: 'traveler', ko: '감사합니다.', target: 'Gracias.', pron: '그라시아스', start: 2341.854, end: 2355.801 },
  { ep: 'E21', line: 'L04', speaker: 'local', ko: '사진 잘 나왔어요.', target: 'La foto salió muy bien.', pron: '라 포또 살리오 무이 비엔', start: 2355.801, end: 2371.835 },

  // E22: 관광지 입장
  { ep: 'E22', line: 'L01', speaker: 'traveler', ko: '여기 몇 시에 열어요?', target: '¿A qué hora abre aquí?', pron: '아 께 오라 아브레 아끼?', start: 2419.815, end: 2435.173 },
  { ep: 'E22', line: 'L02', speaker: 'staff', ko: '아침 여덟 시에 열어요.', target: 'Abre a las ocho de la mañana.', pron: '아브레 아 라스 오초 데 라 마냐나', start: 2435.173, end: 2451.636 },
  { ep: 'E22', line: 'L03', speaker: 'traveler', ko: '표 한 장 얼마예요?', target: '¿Cuánto cuesta una entrada?', pron: '꽌또 꾸에스따 우나 엔뜨라다?', start: 2451.636, end: 2467.471 },
  { ep: 'E22', line: 'L04', speaker: 'staff', ko: '오 유로예요.', target: 'Cinco euros.', pron: '싱꼬 에우로스', start: 2467.471, end: 2482.09 },

  // E23: 휴대폰/인터넷 문제
  { ep: 'E23', line: 'L01', speaker: 'traveler', ko: '제 전화가 안 돼요.', target: 'Mi teléfono no funciona.', pron: '미 뗄레포노 노 훈시오나', start: 2531.387, end: 2547.517 },
  { ep: 'E23', line: 'L02', speaker: 'staff', ko: '인터넷이 안 돼요?', target: '¿No funciona internet?', pron: '노 훈시오나 인떼르넷?', start: 2547.517, end: 2562.997 },
  { ep: 'E23', line: 'L03', speaker: 'traveler', ko: '네, 좀 도와주세요.', target: 'Sí, ayúdeme un poco, por favor.', pron: '시, 아유데메 운 뽀꼬, 뽀르 파보르', start: 2562.997, end: 2581.697 },
  { ep: 'E23', line: 'L04', speaker: 'staff', ko: '제가 볼게요.', target: 'Voy a mirar.', pron: '보이 아 미라르', start: 2581.697, end: 2595.584 },

  // E24: 약국 가기
  { ep: 'E24', line: 'L01', speaker: 'traveler', ko: '배가 아파요.', target: 'Me duele el estómago.', pron: '메 두엘레 엘 에스또마고', start: 2646.166, end: 2661.123 },
  { ep: 'E24', line: 'L02', speaker: 'pharmacist', ko: '많이 아파요?', target: '¿Le duele mucho?', pron: '레 두엘레 무초?', start: 2661.123, end: 2675.574 },
  { ep: 'E24', line: 'L03', speaker: 'traveler', ko: '조금 아파요. 약이 필요해요.', target: 'Me duele un poco. Necesito medicina.', pron: '메 두엘레 운 뽀꼬. 네쎄시또 메디시나', start: 2675.574, end: 2696.364 },
  { ep: 'E24', line: 'L04', speaker: 'pharmacist', ko: '네, 이 약 드세요.', target: 'Sí, tome esta medicina.', pron: '시, 또메 에스따 메디시나', start: 2696.364, end: 2712.879 },

  // E25: 물건 분실
  { ep: 'E25', line: 'L01', speaker: 'traveler', ko: '가방을 잃어버렸어요.', target: 'Perdí mi bolso.', pron: '뻬르디 미 볼소', start: 2766.712, end: 2781.839 },
  { ep: 'E25', line: 'L02', speaker: 'staff', ko: '어디에서 잃어버렸어요?', target: '¿Dónde lo perdió?', pron: '돈데 로 뻬르디오?', start: 2781.839, end: 2796.802 },
  { ep: 'E25', line: 'L03', speaker: 'traveler', ko: '역에서요. 찾는 것 좀 도와주세요.', target: 'En la estación. Ayúdeme a buscarlo, por favor.', pron: '엔 라 에스따시온. 아유데메 아 부스까를로, 뽀르 파보르', start: 2796.802, end: 2819.229 },
  { ep: 'E25', line: 'L04', speaker: 'staff', ko: '네, 같이 찾아봐요.', target: 'Sí, vamos a buscarlo juntos.', pron: '시, 바모스 아 부스까를로 훈또스', start: 2819.229, end: 2836.338 },

  // E26: 호텔 방 문제
  { ep: 'E26', line: 'L01', speaker: 'traveler', ko: '방에 문제가 있어요.', target: 'Hay un problema en la habitación.', pron: '아이 운 쁘로블레마 엔 라 아비따시온', start: 2888.412, end: 2904.953 },
  { ep: 'E26', line: 'L02', speaker: 'reception', ko: '무슨 문제예요?', target: '¿Qué problema hay?', pron: '께 쁘로블레마 아이?', start: 2904.953, end: 2919.547 },
  { ep: 'E26', line: 'L03', speaker: 'traveler', ko: '에어컨이 안 돼요.', target: 'El aire acondicionado no funciona.', pron: '엘 아이레 아꼰디시오나도 노 훈시오나', start: 2919.547, end: 2936.498 },
  { ep: 'E26', line: 'L04', speaker: 'reception', ko: '직원을 보내겠습니다.', target: 'Enviaré a alguien.', pron: '엔비아레 아 알기엔', start: 2936.498, end: 2951.719 },

  // E27: 마지막 날 추천 받기
  { ep: 'E27', line: 'L01', speaker: 'traveler', ko: '오늘 어디 가면 좋아요?', target: '¿A dónde es bueno ir hoy?', pron: '아 돈데 에스 부에노 이르 오이?', start: 3001.161, end: 3017.026 },
  { ep: 'E27', line: 'L02', speaker: 'local', ko: '가까운 시장이 좋아요.', target: 'El mercado cercano está bien.', pron: '엘 메르까도 세르까노 에스따 비엔', start: 3017.026, end: 3033.712 },
  { ep: 'E27', line: 'L03', speaker: 'traveler', ko: '걸어갈 수 있어요?', target: '¿Puedo ir caminando?', pron: '뿌에도 이르 까미난도?', start: 3033.712, end: 3048.855 },
  { ep: 'E27', line: 'L04', speaker: 'local', ko: '네, 아주 가까워요.', target: 'Sí, está muy cerca.', pron: '시, 에스따 무이 세르까', start: 3048.855, end: 3064.511 },

  // E28: 마지막 현지 음식
  { ep: 'E28', line: 'L01', speaker: 'traveler', ko: '현지 음식 뭐가 맛있어요?', target: '¿Qué comida local está rica?', pron: '께 꼬미다 로깔 에스따 리까?', start: 3113.544, end: 3130.71 },
  { ep: 'E28', line: 'L02', speaker: 'server', ko: '파에야가 정말 맛있어요.', target: 'La paella está realmente rica.', pron: '라 빠에야 에스따 레알멘떼 리까', start: 3130.71, end: 3148.019 },
  { ep: 'E28', line: 'L03', speaker: 'traveler', ko: '그럼 하나 주세요.', target: 'Entonces, una por favor.', pron: '엔똔세스, 우나 뽀르 파보르', start: 3148.019, end: 3164.378 },
  { ep: 'E28', line: 'L04', speaker: 'server', ko: '네, 맛있게 드세요.', target: 'Sí, que aproveche.', pron: '시, 께 아쁘로베체', start: 3164.378, end: 3179.678 },

  // E29: 호텔 체크아웃
  { ep: 'E29', line: 'L01', speaker: 'traveler', ko: '저 지금 체크아웃할게요.', target: 'Quiero hacer el check-out ahora.', pron: '끼에로 아쎄르 엘 체크아웃 아오라', start: 3231.829, end: 3248.733 },
  { ep: 'E29', line: 'L02', speaker: 'reception', ko: '네. 공항 가세요?', target: 'Sí. ¿Va al aeropuerto?', pron: '시. 바 알 아에로뿌에르또?', start: 3248.733, end: 3266.868 },
  { ep: 'E29', line: 'L03', speaker: 'traveler', ko: '네, 택시가 필요해요.', target: 'Sí, necesito un taxi.', pron: '시, 네쎄시또 운 따끄시', start: 3266.868, end: 3283.799 },
  { ep: 'E29', line: 'L04', speaker: 'reception', ko: '제가 불러드릴게요.', target: 'Voy a llamar uno.', pron: '보이 아 야마르 우노', start: 3283.799, end: 3298.633 },

  // E30: 귀국
  { ep: 'E30', line: 'L01', speaker: 'traveler', ko: '출국장은 어디예요?', target: '¿Dónde está la zona de salidas?', pron: '돈데 에스따 라 소나 데 살리다스?', start: 3350.169, end: 3366.763 },
  { ep: 'E30', line: 'L02', speaker: 'staff', ko: '저쪽으로 가세요.', target: 'Vaya por allí.', pron: '바야 뽀르 아지', start: 3366.763, end: 3381.381 },
  { ep: 'E30', line: 'L03', speaker: 'traveler', ko: '감사합니다. 안녕히 계세요.', target: 'Gracias. Adiós.', pron: '그라시아스. 아디오스', start: 3381.381, end: 3399.886 },
  { ep: 'E30', line: 'L04', speaker: 'staff', ko: '네, 좋은 여행 되세요.', target: 'Sí, buen viaje.', pron: '시, 부엔 비아헤', start: 3399.886, end: 3415.338 }
];

export function buildEsTravelUnits(): Unit[] {
  return (esTravelEpisodes as EpisodeInfo[]).map((ep, index) => {
    const epNum = parseInt(ep.episodeId.replace('E', ''), 10);
    const unitId = `es_${ep.episodeId}`;

    // 1. 에피소드의 기본 대화 내용만 플레이 ("마지막으로 자연속도로..." 성우 멘트 ~2.7초 건너뛰고 순수 원어민 대화 자막 음성만)
    const rawAgainStart = ep.sections?.again?.allVideoStart ?? ep.sections?.listen?.allVideoStart ?? 0;
    const dialogueStart = Number((rawAgainStart + 2.7).toFixed(3));
    const dialogueEnd = ep.sections?.again?.allVideoEnd ?? ep.sections?.listen?.allVideoEnd ?? (dialogueStart + 12);
    const dialogueDuration = Number((dialogueEnd - dialogueStart).toFixed(3));

    // 원어민 대화 구간(dialogueStart ~ dialogueEnd) 내에서 각 문장(L01~L04)의 재생 구간을 정밀 분할
    const matchedLines = RAW_LINES.filter((l) => l.ep === ep.episodeId);
    const weights = matchedLines.map((l) => Math.max(3, (l.target || '').split(' ').length));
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
      courseId: 'es_travel',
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
          ttsLang: 'es',
          text: ep.titleKo,
          label: '한 문장씩 반복 듣기',
          allVideoStart: dialogueStart,
          allVideoEnd: dialogueEnd,
        },
        dialogue: {
          start: 0,
          end: dialogueDuration,
          duration: dialogueDuration,
          ttsLang: 'es',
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

export { esTravelInfo, esTravelEpisodes, esTravelVocab };
