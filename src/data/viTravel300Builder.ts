import { Unit, EpisodeInfo } from '../types';
import viTravelInfo from './vi_travel_info.json';
import viTravelEpisodes from './vi_travel_episodes.json';
import viTravelVocab from './vi_travel_vocab.json';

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

// 120 Dialogues specifications with full southern Vietnamese pronunciation
const RAW_LINES: RawLineSpec[] = [
  // E01: 공항 도착
  { ep: 'E01', line: 'L01', speaker: 'traveler', ko: '실례합니다. 출구가 어디예요?', target: 'Xin lỗi nghen, lối ra ở đâu nè?', pron: '씬 로이 녠, 로이 자 어 더우 네?', start: 23.915, end: 39.664 },
  { ep: 'E01', line: 'L02', speaker: 'local', ko: '저쪽이에요. 곧장 가세요.', target: 'Ở đằng kia. Anh đi thẳng nhen.', pron: '어 당 기아. 아잉 디 탕 녠.', start: 39.664, end: 56.581 },
  { ep: 'E01', line: 'L03', speaker: 'traveler', ko: '수하물 찾는 곳도 저쪽인가요?', target: 'Chỗ lấy hành lý cũng ở đằng kia hả?', pron: '쪼 레이 하잉 리 꿍 어 당 기아 하?', start: 56.581, end: 75.476 },
  { ep: 'E01', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'Dạ, đúng rồi.', pron: '야, 둥 로이.', start: 75.476, end: 88.796 },

  // E02: 공항에서 유심/인터넷
  { ep: 'E02', line: 'L01', speaker: 'traveler', ko: '인터넷을 사용하고 싶어요.', target: 'Tui muốn xài internet.', pron: '뚜이 무온 싸이 인터넷.', start: 135.365, end: 150.145 },
  { ep: 'E02', line: 'L02', speaker: 'clerk', ko: '유심 하나 필요하세요?', target: 'Anh cần một SIM hông?', pron: '아잉 껀 못 심 홈?', start: 150.145, end: 165.384 },
  { ep: 'E02', line: 'L03', speaker: 'traveler', ko: '네. 이거 얼마예요?', target: 'Dạ. Cái này nhiêu nè?', pron: '야. 까이 나이 니에우 네?', start: 165.384, end: 179.233 },
  { ep: 'E02', line: 'L04', speaker: 'clerk', ko: '십만 동이에요.', target: 'Một trăm ngàn.', pron: '못 짬 응안.', start: 179.233, end: 194.729 },

  // E03: 택시 타기
  { ep: 'E03', line: 'L01', speaker: 'traveler', ko: '이 호텔까지 가 주세요.', target: 'Cho tui đi tới khách sạn này nhen.', pron: '쩌 뚜이 디 떠이 칵 산 나이 녠.', start: 237.106, end: 251.816 },
  { ep: 'E03', line: 'L02', speaker: 'driver', ko: '네, 차에 타세요.', target: 'Dạ, lên xe đi anh.', pron: '야, 렌 쎄 디 아잉.', start: 251.816, end: 266.236 },
  { ep: 'E03', line: 'L03', speaker: 'traveler', ko: '여기서 멀어요?', target: 'Từ đây tới đó xa hông?', pron: '뜨 데이 떠이 도 싸 홈?', start: 266.236, end: 280.661 },
  { ep: 'E03', line: 'L04', speaker: 'driver', ko: '아니요, 가까워요.', target: 'Hông, gần xịt hà.', pron: '홈, 건 씻 하.', start: 280.661, end: 294.642 },

  // E04: 택시 기사와 대화
  { ep: 'E04', line: 'L01', speaker: 'traveler', ko: '얼마나 걸려요?', target: 'Đi tới đó bao lâu?', pron: '디 떠이 도 바오 라우?', start: 335.229, end: 347.789 },
  { ep: 'E04', line: 'L02', speaker: 'driver', ko: '조금만 가면 돼요.', target: 'Đi chút xíu nữa là tới.', pron: '디 쭛 씨우 느어 라 떠이.', start: 347.789, end: 361.9 },
  { ep: 'E04', line: 'L03', speaker: 'traveler', ko: '여기서 내려 주세요.', target: 'Cho tui xuống ở đây nhen.', pron: '쩌 뚜이 쑤옹 어 데이 녠.', start: 361.9, end: 376.883 },
  { ep: 'E04', line: 'L04', speaker: 'driver', ko: '네, 알겠습니다.', target: 'Dạ, được.', pron: '야, 드억.', start: 376.883, end: 391.106 },

  // E05: 호텔 체크인
  { ep: 'E05', line: 'L01', speaker: 'traveler', ko: '안녕하세요. 제 이름은 원호예요.', target: 'Chào anh/chị nhen. Tên tui là Won Ho.', pron: '짜오 아잉/찌 녠. 뗀 뚜이 라 원호.', start: 431.81, end: 451.887 },
  { ep: 'E05', line: 'L02', speaker: 'reception', ko: '예약하셨어요?', target: 'Anh có đặt phòng hông?', pron: '아잉 꼬 닷 퐁 홈?', start: 451.887, end: 465.338 },
  { ep: 'E05', line: 'L03', speaker: 'traveler', ko: '네, 방 하나 예약했어요.', target: 'Dạ, tui có đặt một phòng.', pron: '야, 뚜이 꼬 닷 못 퐁.', start: 465.338, end: 480.155 },
  { ep: 'E05', line: 'L04', speaker: 'reception', ko: '여권 좀 주세요.', target: 'Cho tui xin hộ chiếu nhen.', pron: '쩌 뚜이 씬 호 찌에우 녠.', start: 480.155, end: 494.022 },

  // E06: 호텔 방 문의
  { ep: 'E06', line: 'L01', speaker: 'traveler', ko: '와이파이 있어요?', target: 'Ở đây có Wi-Fi hông?', pron: '어 데이 꼬 와이파이 홈?', start: 537.834, end: 551.335 },
  { ep: 'E06', line: 'L02', speaker: 'reception', ko: '네, 있어요.', target: 'Dạ, có.', pron: '야, 꼬.', start: 551.335, end: 563.971 },
  { ep: 'E06', line: 'L03', speaker: 'traveler', ko: '아침은 몇 시예요?', target: 'Ăn sáng lúc mấy giờ?', pron: '안 쌍 룩 메이 지어?', start: 563.971, end: 578.974 },
  { ep: 'E06', line: 'L04', speaker: 'reception', ko: '일곱 시부터예요.', target: 'Từ bảy giờ sáng.', pron: '뜨 바이 지어 쌍.', start: 578.974, end: 592.564 },

  // E07: 아침식사 주문
  { ep: 'E07', line: 'L01', speaker: 'traveler', ko: '이거 하나 주세요.', target: 'Cho tui xin một cái này nhen.', pron: '쩌 뚜이 씬 못 까이 나이 녠.', start: 633.199, end: 647.779 },
  { ep: 'E07', line: 'L02', speaker: 'server', ko: '커피도 마실래요?', target: 'Anh uống cà phê hông?', pron: '아잉 우옹 까 페 홈?', start: 647.779, end: 661.833 },
  { ep: 'E07', line: 'L03', speaker: 'traveler', ko: '네, 아이스 밀크커피 한 잔 주세요.', target: 'Dạ, cho tui một ly cà phê sữa đá.', pron: '야, 쩌 뚜이 못 리 까 페 쓰어 다.', start: 661.833, end: 679.034 },
  { ep: 'E07', line: 'L04', speaker: 'server', ko: '잠깐 기다리세요.', target: 'Đợi chút xíu nhen.', pron: '더이 쭛 씨우 녠.', start: 679.034, end: 693.398 },

  // E08: 현지 식당 주문
  { ep: 'E08', line: 'L01', speaker: 'traveler', ko: '여기 뭐가 맛있어요?', target: 'Ở đây đồ ăn cái gì ngon?', pron: '어 데이 도 안 까이 지 응온?', start: 737.193, end: 753.186 },
  { ep: 'E08', line: 'L02', speaker: 'server', ko: '후띠에우가 맛있어요.', target: 'Hủ tiếu ngon lắm.', pron: '후 띠에우 응온 람.', start: 753.186, end: 766.626 },
  { ep: 'E08', line: 'L03', speaker: 'traveler', ko: '좋아요. 한 그릇 주세요.', target: 'Được. Cho tui một tô hủ tiếu nhen.', pron: '드억. 쩌 뚜이 못 또 후 띠에우 녠.', start: 766.626, end: 783.173 },
  { ep: 'E08', line: 'L04', speaker: 'server', ko: '네, 잠깐 기다리세요.', target: 'Dạ, đợi chút xíu nhen.', pron: '야, 더이 쭛 씨우 녠.', start: 783.173, end: 798.269 },

  // E09: 주문 변경
  { ep: 'E09', line: 'L01', speaker: 'traveler', ko: '너무 맵지 않게 해 주세요.', target: 'Đừng cay quá trời nhen.', pron: '등 까이 꾸아 쩌이 녠.', start: 840.605, end: 855.86 },
  { ep: 'E09', line: 'L02', speaker: 'server', ko: '조금만 맵게요?', target: 'Cay chút xíu thôi hả?', pron: '까이 쭛 씨우 토이 하?', start: 855.86, end: 869.505 },
  { ep: 'E09', line: 'L03', speaker: 'traveler', ko: '네, 그리고 얼음물 주세요.', target: 'Dạ, với lại cho tui xin nước đá.', pron: '야, 버이 라이 쩌 뚜이 씬 느억 다.', start: 869.505, end: 885.696 },
  { ep: 'E09', line: 'L04', speaker: 'server', ko: '알겠습니다.', target: 'Dạ, được.', pron: '야, 드억.', start: 885.696, end: 898.101 },

  // E10: 계산하기
  { ep: 'E10', line: 'L01', speaker: 'traveler', ko: '얼마예요?', target: 'Nhiêu nè?', pron: '니에우 네?', start: 935.411, end: 947.654 },
  { ep: 'E10', line: 'L02', speaker: 'cashier', ko: '십만 동이에요.', target: 'Một trăm ngàn.', pron: '못 짬 응안.', start: 947.654, end: 960.441 },
  { ep: 'E10', line: 'L03', speaker: 'traveler', ko: '카드 사용할 수 있어요?', target: 'Xài thẻ được hông?', pron: '싸이 테 드억 홈?', start: 960.441, end: 973.622 },
  { ep: 'E10', line: 'L04', speaker: 'cashier', ko: '네, 됩니다.', target: 'Dạ, được.', pron: '야, 드억.', start: 973.622, end: 985.978 },

  // E11: 길 묻기
  { ep: 'E11', line: 'L01', speaker: 'traveler', ko: '시장 어디예요?', target: 'Chợ ở đâu nè?', pron: '쩌 어 더우 네?', start: 1019.219, end: 1032.305 },
  { ep: 'E11', line: 'L02', speaker: 'local', ko: '여기서 곧장 가세요.', target: 'Từ đây đi thẳng.', pron: '뜨 데이 디 탕.', start: 1032.305, end: 1047.049 },
  { ep: 'E11', line: 'L03', speaker: 'traveler', ko: '멀어요?', target: 'Xa hông?', pron: '싸 홈?', start: 1047.049, end: 1058.264 },
  { ep: 'E11', line: 'L04', speaker: 'local', ko: '아니요, 아주 가까워요.', target: 'Hông, gần xịt hà.', pron: '홈, 건 씻 하.', start: 1058.264, end: 1072.599 },

  // E12: 대중교통 이용
  { ep: 'E12', line: 'L01', speaker: 'traveler', ko: '시내로 가는 버스가 있어요?', target: 'Có xe buýt đi vô thành phố hông?', pron: '꼬 쎄 부잇 디 보 타잉 포 홈?', start: 1109.889, end: 1125.539 },
  { ep: 'E12', line: 'L02', speaker: 'local', ko: '네, 저쪽에 있어요.', target: 'Dạ, ở đằng kia.', pron: '야, 어 당 기아.', start: 1125.539, end: 1139.941 },
  { ep: 'E12', line: 'L03', speaker: 'traveler', ko: '이 버스 맞아요?', target: 'Xe này đúng hông?', pron: '쎄 나이 둥 홈?', start: 1139.941, end: 1152.237 },
  { ep: 'E12', line: 'L04', speaker: 'local', ko: '네, 맞아요.', target: 'Dạ, đúng rồi.', pron: '야, 둥 로이.', start: 1152.237, end: 1165.557 },

  // E13: 표 사기
  { ep: 'E13', line: 'L01', speaker: 'traveler', ko: '여기까지 표 한 장 주세요.', target: 'Cho tui một vé tới đây nhen.', pron: '쩌 뚜이 못 베 떠이 데이 녠.', start: 1202.701, end: 1217.519 },
  { ep: 'E13', line: 'L02', speaker: 'clerk', ko: '오늘 가세요?', target: 'Bữa nay anh đi hả?', pron: '브아 나이 아잉 디 하?', start: 1217.519, end: 1231.287 },
  { ep: 'E13', line: 'L03', speaker: 'traveler', ko: '네, 지금 가요.', target: 'Dạ, tui đi bây giờ.', pron: '야, 뚜이 디 버이 저.', start: 1231.287, end: 1244.529 },
  { ep: 'E13', line: 'L04', speaker: 'clerk', ko: '여기 표입니다.', target: 'Vé của anh đây.', pron: '베 꾸아 아잉 데이.', start: 1244.529, end: 1257.681 },

  // E14: 길을 잃음
  { ep: 'E14', line: 'L01', speaker: 'traveler', ko: '죄송합니다. 길을 모르겠어요.', target: 'Xin lỗi nghen. Tui hông biết đường.', pron: '씬 로이 녠. 뚜이 홈 비엣 드엉.', start: 1296.482, end: 1311.916 },
  { ep: 'E14', line: 'L02', speaker: 'local', ko: '어디 가세요?', target: 'Anh đi đâu nè?', pron: '아잉 디 더우 네?', start: 1311.916, end: 1325.486 },
  { ep: 'E14', line: 'L03', speaker: 'traveler', ko: '이 호텔을 찾고 있어요.', target: 'Tui đang tìm khách sạn này.', pron: '뚜이 당 띰 칵 산 나이.', start: 1325.486, end: 1340.58 },
  { ep: 'E14', line: 'L04', speaker: 'local', ko: '제가 도와드릴게요.', target: 'Tui giúp anh nhen.', pron: '뚜이 쥽 아잉 녠.', start: 1340.58, end: 1354.099 },

  // E15: 가격 묻기
  { ep: 'E15', line: 'L01', speaker: 'traveler', ko: '이거 얼마예요?', target: 'Cái này nhiêu nè cô?', pron: '까이 나이 니에우 네 꼬?', start: 1393.223, end: 1408.073 },
  { ep: 'E15', line: 'L02', speaker: 'seller', ko: '오만 동이에요.', target: 'Năm mươi ngàn.', pron: '남 므어이 응안.', start: 1408.073, end: 1420.489 },
  { ep: 'E15', line: 'L03', speaker: 'traveler', ko: '조금 비싸네요.', target: 'Mắc chút xíu nhen.', pron: '막 쭛 씨우 녠.', start: 1420.489, end: 1433.337 },
  { ep: 'E15', line: 'L04', speaker: 'seller', ko: '이건 더 싸요.', target: 'Cái này rẻ hơn.', pron: '까이 나이 래 헌.', start: 1433.337, end: 1446.226 },

  // E16: 크기/색상 바꾸기
  { ep: 'E16', line: 'L01', speaker: 'traveler', ko: '이 옷 조금 커요.', target: 'Cái áo này bự chút xíu.', pron: '까이 아오 나이 브 쭛 씨우.', start: 1484.575, end: 1498.913 },
  { ep: 'E16', line: 'L02', speaker: 'clerk', ko: '작은 거 원하세요?', target: 'Anh muốn cái nhỏ hông?', pron: '아잉 무온 까이 뇨 홈?', start: 1498.913, end: 1512.78 },
  { ep: 'E16', line: 'L03', speaker: 'traveler', ko: '네, 이걸 작은 걸로 바꿔 주세요.', target: 'Dạ, cho tui đổi cái này nhỏ hơn.', pron: '야, 쩌 뚜이 도이 까이 나이 뇨 헌.', start: 1512.78, end: 1530.508 },
  { ep: 'E16', line: 'L04', speaker: 'clerk', ko: '네, 잠깐 기다리세요.', target: 'Dạ, đợi chút xíu.', pron: '야, 더이 쭛 씨우.', start: 1530.508, end: 1544.97 },

  // E17: 기념품 사기
  { ep: 'E17', line: 'L01', speaker: 'traveler', ko: '이거 좋아요. 두 개 살게요.', target: 'Tui khoái cái này. Tui mua hai cái.', pron: '뚜이 콰이 까이 나이. 뚜이 무어 하이 까이.', start: 1588.285, end: 1605.378 },
  { ep: 'E17', line: 'L02', speaker: 'seller', ko: '선물이에요?', target: 'Mua làm quà hả?', pron: '무어 람 꾸아 하?', start: 1605.378, end: 1618.394 },
  { ep: 'E17', line: 'L03', speaker: 'traveler', ko: '네, 한국에 가져갈 거예요.', target: 'Dạ, tui mang đi Hàn Quốc.', pron: '야, 뚜이 망 디 한 꾸옥.', start: 1618.394, end: 1635.427 },
  { ep: 'E17', line: 'L04', speaker: 'seller', ko: '감사합니다.', target: 'Cảm ơn nhen.', pron: '깜 언 녠.', start: 1635.427, end: 1648.607 },

  // E18: 현금/카드 결제
  { ep: 'E18', line: 'L01', speaker: 'traveler', ko: '현금이나 카드 돼요?', target: 'Tiền mặt hay là thẻ được hông?', pron: '띠엔 맛 하이 라 테 드억 홈?', start: 1691.212, end: 1705.938 },
  { ep: 'E18', line: 'L02', speaker: 'cashier', ko: '둘 다 됩니다.', target: 'Hai cái đều được.', pron: '하이 까이 데우 드억.', start: 1705.938, end: 1719.312 },
  { ep: 'E18', line: 'L03', speaker: 'traveler', ko: '그럼 카드로 할게요.', target: 'Vậy tui xài thẻ.', pron: '바이 뚜이 싸이 테.', start: 1719.312, end: 1732.644 },
  { ep: 'E18', line: 'L04', speaker: 'cashier', ko: '네, 감사합니다.', target: 'Dạ, cảm ơn nhen.', pron: '야, 깜 언 녠.', start: 1732.644, end: 1746.855 },

  // E19: 현지인과 인사
  { ep: 'E19', line: 'L01', speaker: 'local', ko: '안녕하세요. 이름이 뭐예요?', target: 'Chào anh nhen. Anh tên gì?', pron: '짜오 아잉 녠. 아잉 뗀 지?', start: 1787.525, end: 1802.709 },
  { ep: 'E19', line: 'L02', speaker: 'traveler', ko: '제 이름은 원호예요. 한국에서 왔어요.', target: 'Tên tui là Won Ho. Tui từ Hàn Quốc tới.', pron: '뗀 뚜이 라 원호. 뚜이 뜨 한 꾸옥 떠이.', start: 1802.709, end: 1821.146 },
  { ep: 'E19', line: 'L03', speaker: 'local', ko: '베트남 좋아해요?', target: 'Anh khoái Việt Nam hông?', pron: '아잉 콰이 비엣 남 홈?', start: 1821.146, end: 1836.38 },
  { ep: 'E19', line: 'L04', speaker: 'traveler', ko: '네, 정말 좋아해요.', target: 'Dạ, tui khoái lắm.', pron: '야, 뚜이 콰이 람.', start: 1836.38, end: 1850.477 },

  // E20: 여행 이야기
  { ep: 'E20', line: 'L01', speaker: 'local', ko: '오늘 어디 가요?', target: 'Bữa nay anh đi đâu?', pron: '브아 나이 아잉 디 더우?', start: 1892.685, end: 1905.787 },
  { ep: 'E20', line: 'L02', speaker: 'traveler', ko: '오늘 시장에 가요.', target: 'Bữa nay tui đi chợ.', pron: '브아 나이 뚜이 디 쩌.', start: 1905.787, end: 1918.947 },
  { ep: 'E20', line: 'L03', speaker: 'local', ko: '내일은요?', target: 'Mai thì sao?', pron: '마이 티 싸오?', start: 1918.947, end: 1931.212 },
  { ep: 'E20', line: 'L04', speaker: 'traveler', ko: '내일은 강을 보러 가고 싶어요.', target: 'Mai tui muốn đi coi sông.', pron: '마이 뚜이 무온 디 고이 쏭.', start: 1931.212, end: 1946.94 },

  // E21: 사진 부탁
  { ep: 'E21', line: 'L01', speaker: 'traveler', ko: '사진 하나 찍어 주세요.', target: 'Chụp hình giùm tui một cái nhen.', pron: '쭙 힌 쥽 뚜이 못 까이 녠.', start: 1984.168, end: 2001.301 },
  { ep: 'E21', line: 'L02', speaker: 'local', ko: '네, 여기 서세요.', target: 'Dạ, đứng ở đây nhen.', pron: '야, 등 어 데이 녠.', start: 2001.301, end: 2015.571 },
  { ep: 'E21', line: 'L03', speaker: 'traveler', ko: '감사합니다.', target: 'Cảm ơn nhen.', pron: '깜 언 녠.', start: 2015.571, end: 2028.716 },
  { ep: 'E21', line: 'L04', speaker: 'local', ko: '사진 잘 나왔어요.', target: 'Hình đẹp lắm.', pron: '힌 뎁 람.', start: 2028.716, end: 2041.563 },

  // E22: 관광지 입장
  { ep: 'E22', line: 'L01', speaker: 'traveler', ko: '여기 몇 시에 열어요?', target: 'Ở đây mấy giờ mở cửa?', pron: '어 데이 메이 지어 머 꾸어?', start: 2081.688, end: 2096.282 },
  { ep: 'E22', line: 'L02', speaker: 'staff', ko: '아침 여덟 시에 열어요.', target: 'Tám giờ sáng mở cửa.', pron: '땀 지어 쌍 머 꾸어.', start: 2096.282, end: 2111.845 },
  { ep: 'E22', line: 'L03', speaker: 'traveler', ko: '표 한 장 얼마예요?', target: 'Một vé nhiêu nè?', pron: '못 베 니에우 네?', start: 2111.845, end: 2125.032 },
  { ep: 'E22', line: 'L04', speaker: 'staff', ko: '오만 동이에요.', target: 'Năm mươi ngàn.', pron: '남 므어이 응안.', start: 2125.032, end: 2137.433 },

  // E23: 휴대폰/인터넷 문제
  { ep: 'E23', line: 'L01', speaker: 'traveler', ko: '제 전화가 안 돼요.', target: 'Điện thoại tui hông xài được.', pron: '디엔 토아이 뚜이 홈 싸이 드억.', start: 2177.171, end: 2191.598 },
  { ep: 'E23', line: 'L02', speaker: 'staff', ko: '인터넷이 안 돼요?', target: 'Internet hông có hả?', pron: '인터넷 홈 꼬 하?', start: 2191.598, end: 2205.757 },
  { ep: 'E23', line: 'L03', speaker: 'traveler', ko: '네, 좀 도와주세요.', target: 'Dạ, giúp tui chút xíu nhen.', pron: '야, 쥽 뚜이 쭛 씨우 녠.', start: 2205.757, end: 2220.908 },
  { ep: 'E23', line: 'L04', speaker: 'staff', ko: '제가 볼게요.', target: 'Để tui coi.', pron: '데 뚜이 고이.', start: 2220.908, end: 2233.561 },

  // E24: 약국 가기
  { ep: 'E24', line: 'L01', speaker: 'traveler', ko: '배가 아파요.', target: 'Tui bị đau bụng.', pron: '뚜이 비 다우 붕.', start: 2273.441, end: 2285.47 },
  { ep: 'E24', line: 'L02', speaker: 'pharmacist', ko: '많이 아파요?', target: 'Đau nhiều hông?', pron: '다우 니에우 홈?', start: 2285.47, end: 2299.099 },
  { ep: 'E24', line: 'L03', speaker: 'traveler', ko: '조금 아파요. 약이 필요해요.', target: 'Đau chút xíu. Tui cần thuốc.', pron: '다우 쭛 씨우. 뚜이 껀 툭.', start: 2299.099, end: 2315.25 },
  { ep: 'E24', line: 'L04', speaker: 'pharmacist', ko: '네, 이 약 드세요.', target: 'Dạ, uống thuốc này nhen.', pron: '야, 우옹 툭 나이 녠.', start: 2315.25, end: 2330.017 },

  // E25: 물건 분실
  { ep: 'E25', line: 'L01', speaker: 'traveler', ko: '가방을 잃어버렸어요.', target: 'Tui bị mất cái túi.', pron: '뚜이 비 맛 까이 뚜이.', start: 2371.216, end: 2387.868 },
  { ep: 'E25', line: 'L02', speaker: 'staff', ko: '어디에서 잃어버렸어요?', target: 'Anh mất ở đâu?', pron: '아잉 맛 어 더우?', start: 2387.868, end: 2401.421 },
  { ep: 'E25', line: 'L03', speaker: 'traveler', ko: '역에서요. 찾는 것 좀 도와주세요.', target: 'Ở bến. Giúp tui tìm nhen.', pron: '어 벤. 쥽 뚜이 띰 녠.', start: 2401.421, end: 2418.18 },
  { ep: 'E25', line: 'L04', speaker: 'staff', ko: '네, 같이 찾아봐요.', target: 'Dạ, tụi mình tìm nhen.', pron: '야, 뚜이 밍 띰 녠.', start: 2418.18, end: 2432.765 },

  // E26: 호텔 방 문제
  { ep: 'E26', line: 'L01', speaker: 'traveler', ko: '방에 문제가 있어요.', target: 'Phòng có chuyện.', pron: '퐁 꼬 쭈인.', start: 2474.555, end: 2487.315 },
  { ep: 'E26', line: 'L02', speaker: 'reception', ko: '무슨 문제예요?', target: 'Cái giống gì vậy anh?', pron: '까이 종 지 바이 아잉?', start: 2487.315, end: 2500.909 },
  { ep: 'E26', line: 'L03', speaker: 'traveler', ko: '에어컨이 안 돼요.', target: 'Máy lạnh hông xài được.', pron: '마이 란 홈 싸이 드억.', start: 2500.909, end: 2514.136 },
  { ep: 'E26', line: 'L04', speaker: 'reception', ko: '제가 사람을 보낼게요.', target: 'Tui cho người tới nhen.', pron: '뚜이 쩌 응으어이 떠이 녠.', start: 2514.136, end: 2530.018 },

  // E27: 마지막 날 추천 받기
  { ep: 'E27', line: 'L01', speaker: 'traveler', ko: '오늘 어디 가면 좋아요?', target: 'Bữa nay đi đâu thì tốt?', pron: '브아 나이 디 더우 티 똣?', start: 2568.293, end: 2583.605 },
  { ep: 'E27', line: 'L02', speaker: 'local', ko: '가까운 시장이 좋아요.', target: 'Chợ gần đây tốt lắm.', pron: '쩌 건 데이 똣 람.', start: 2583.605, end: 2597.361 },
  { ep: 'E27', line: 'L03', speaker: 'traveler', ko: '걸어갈 수 있어요?', target: 'Đi bộ được hông?', pron: '디 보 드억 홈?', start: 2597.361, end: 2609.932 },
  { ep: 'E27', line: 'L04', speaker: 'local', ko: '네, 아주 가까워요.', target: 'Dạ, gần xịt.', pron: '야, 건 씻.', start: 2609.932, end: 2623.517 },

  // E28: 마지막 현지 음식
  { ep: 'E28', line: 'L01', speaker: 'traveler', ko: '현지 음식 뭐가 맛있어요?', target: 'Đồ ăn ở đây cái gì ngon?', pron: '도 안 어 데이 까이 지 응온?', start: 2663.227, end: 2679.25 },
  { ep: 'E28', line: 'L02', speaker: 'server', ko: '후띠에우가 정말 맛있어요.', target: 'Hủ tiếu thiệt ngon.', pron: '후 띠에우 띠엑 응온.', start: 2679.25, end: 2693.218 },
  { ep: 'E28', line: 'L03', speaker: 'traveler', ko: '그럼 한 그릇 주세요.', target: 'Vậy cho tui một tô nhen.', pron: '바이 쩌 뚜이 못 또 녠.', start: 2693.218, end: 2708.715 },
  { ep: 'E28', line: 'L04', speaker: 'server', ko: '네, 맛있게 드세요.', target: 'Dạ, mời anh ăn nhen.', pron: '야, 머이 아잉 안 녠.', start: 2708.715, end: 2724.184 },

  // E29: 호텔 체크아웃
  { ep: 'E29', line: 'L01', speaker: 'traveler', ko: '저 지금 체크아웃할게요.', target: 'Bây giờ tui trả phòng.', pron: '버이 저 뚜이 짜 퐁.', start: 2767.545, end: 2782.676 },
  { ep: 'E29', line: 'L02', speaker: 'reception', ko: '네. 공항 가세요?', target: 'Dạ. Anh đi sân bay hả?', pron: '야. 아잉 디 썬 바이 하?', start: 2782.676, end: 2797.543 },
  { ep: 'E29', line: 'L03', speaker: 'traveler', ko: '네, 택시가 필요해요.', target: 'Dạ, tui cần taxi.', pron: '야, 뚜이 껀 택시.', start: 2797.543, end: 2812.52 },
  { ep: 'E29', line: 'L04', speaker: 'reception', ko: '제가 불러드릴게요.', target: 'Tui kêu taxi cho anh.', pron: '뚜이 께우 택시 쩌 아잉.', start: 2812.52, end: 2827.058 },

  // E30: 귀국
  { ep: 'E30', line: 'L01', speaker: 'traveler', ko: '출국장은 어디예요?', target: 'Chỗ đi ra sân bay ở đâu nè?', pron: '쪼 디 자 썬 바이 어 더우 네?', start: 2870.226, end: 2885.502 },
  { ep: 'E30', line: 'L02', speaker: 'staff', ko: '저쪽으로 가세요.', target: 'Anh đi đằng kia nhen.', pron: '아잉 디 당 기아 녠.', start: 2885.502, end: 2899.444 },
  { ep: 'E30', line: 'L03', speaker: 'traveler', ko: '감사합니다. 안녕히 계세요.', target: 'Cảm ơn nhen. Tui về nghen.', pron: '깜 언 녠. 뚜이 베 녠.', start: 2899.444, end: 2914.471 },
  { ep: 'E30', line: 'L04', speaker: 'staff', ko: '네, 좋은 여행 되세요.', target: 'Dạ, đi êm xuôi nhen.', pron: '야, 디 엠 스오이 녠.', start: 2914.471, end: 2932.054 }
];

export function buildViTravelUnits(): Unit[] {
  return (viTravelEpisodes as EpisodeInfo[]).map((ep, index) => {
    const epNum = parseInt(ep.episodeId.replace('E', ''), 10);
    const unitId = `vi_${ep.episodeId}`;

    // 1. 에피소드의 기본 대화 내용만 플레이 ("마지막으로 자연속도로..." 성우 멘트 ~2.7초 건너뛰고 순수 원어민 대화 자막 음성만)
    const rawAgainStart = ep.sections?.again?.allVideoStart ?? ep.sections?.listen?.allVideoStart ?? 0;
    const dialogueStart = Number((rawAgainStart + 2.7).toFixed(3));
    const dialogueEnd = ep.sections?.again?.allVideoEnd ?? ep.sections?.listen?.allVideoEnd ?? (dialogueStart + 10);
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
    const teachEnd = ep.sections?.teach?.allVideoEnd ?? (teachStart + 60);
    const teachDuration = Number((teachEnd - teachStart).toFixed(3));

    return {
      unitId,
      wordId: index + 1,
      unitNum: index + 1,
      courseId: 'vi_travel',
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
          ttsLang: 'vi',
          text: ep.titleKo,
          label: '한 문장씩 반복 듣기',
          allVideoStart: dialogueStart,
          allVideoEnd: dialogueEnd,
        },
        dialogue: {
          start: 0,
          end: dialogueDuration,
          duration: dialogueDuration,
          ttsLang: 'vi',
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

export { viTravelInfo, viTravelEpisodes, viTravelVocab };
