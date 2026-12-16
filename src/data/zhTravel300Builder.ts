import { Unit, EpisodeInfo } from '../types';
import zhTravelInfo from './zh_travel_info.json';
import zhTravelEpisodes from './zh_travel_episodes.json';
import zhTravelVocab from './zh_travel_vocab.json';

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

// 120 Dialogues specifications with full Chinese script & Korean phonetic pronunciations
const RAW_LINES: RawLineSpec[] = [
  {
    "ep": "E01",
    "line": "L01",
    "speaker": "traveler",
    "ko": "실례합니다. 출구가 어디예요?",
    "target": "请问，出口在哪儿？",
    "pron": "칭원, 추커우 자이 날?",
    "start": 24.812,
    "end": 42.272
  },
  {
    "ep": "E01",
    "line": "L02",
    "speaker": "local",
    "ko": "저쪽이에요. 곧장 가세요.",
    "target": "在那边。请一直走。",
    "pron": "자이 나비엔. 칭 이즈 저우.",
    "start": 42.272,
    "end": 59.832
  },
  {
    "ep": "E01",
    "line": "L03",
    "speaker": "traveler",
    "ko": "수하물 찾는 곳도 저쪽인가요?",
    "target": "取行李的地方也在那边吗？",
    "pron": "취 싱리 더 디팡 예 자이 나비엔 마?",
    "start": 59.832,
    "end": 77.742
  },
  {
    "ep": "E01",
    "line": "L04",
    "speaker": "local",
    "ko": "네, 맞아요.",
    "target": "对，是的。",
    "pron": "뚜이, 스 더.",
    "start": 77.742,
    "end": 91.751
  },
  {
    "ep": "E02",
    "line": "L01",
    "speaker": "traveler",
    "ko": "인터넷을 사용하고 싶어요.",
    "target": "我想用网络。",
    "pron": "워 시앙 용 왕루오.",
    "start": 142.445,
    "end": 157.879
  },
  {
    "ep": "E02",
    "line": "L02",
    "speaker": "clerk",
    "ko": "SIM 카드 하나 필요하세요?",
    "target": "您需要一张SIM卡吗？",
    "pron": "닌 쉬야오 이 장 심 카 마?",
    "start": 157.879,
    "end": 173.919
  },
  {
    "ep": "E02",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네. 이거 얼마예요?",
    "target": "需要。这个多少钱？",
    "pron": "쉬야오. 저거 두어샤오 치엔?",
    "start": 173.919,
    "end": 191.885
  },
  {
    "ep": "E02",
    "line": "L04",
    "speaker": "clerk",
    "ko": "오십 위안이에요.",
    "target": "五十块钱。",
    "pron": "우스 쿠아이 치엔.",
    "start": 191.885,
    "end": 206.044
  },
  {
    "ep": "E03",
    "line": "L01",
    "speaker": "traveler",
    "ko": "이 호텔까지 가 주세요.",
    "target": "请送我到这家酒店。",
    "pron": "칭 쏭 워 따오 저 지아 지우디엔.",
    "start": 253.451,
    "end": 269.746
  },
  {
    "ep": "E03",
    "line": "L02",
    "speaker": "driver",
    "ko": "네, 타세요.",
    "target": "好的，请上车。",
    "pron": "하오 더, 칭 상 처.",
    "start": 269.746,
    "end": 284.466
  },
  {
    "ep": "E03",
    "line": "L03",
    "speaker": "traveler",
    "ko": "여기서 멀어요?",
    "target": "离这儿远吗？",
    "pron": "리 절 위안 마?",
    "start": 284.466,
    "end": 299.153
  },
  {
    "ep": "E03",
    "line": "L04",
    "speaker": "driver",
    "ko": "아니요, 가까워요.",
    "target": "不远，很近。",
    "pron": "부 위안, 헌 진.",
    "start": 299.153,
    "end": 313.756
  },
  {
    "ep": "E04",
    "line": "L01",
    "speaker": "traveler",
    "ko": "얼마나 걸려요?",
    "target": "要多长时间？",
    "pron": "야오 두어창 스지엔?",
    "start": 359.149,
    "end": 374.151
  },
  {
    "ep": "E04",
    "line": "L02",
    "speaker": "driver",
    "ko": "조금만 더 가면 돼요.",
    "target": "快到了。",
    "pron": "쿠아이 따오 러.",
    "start": 374.151,
    "end": 388.653
  },
  {
    "ep": "E04",
    "line": "L03",
    "speaker": "traveler",
    "ko": "여기서 내려 주세요.",
    "target": "请让我在这里下车。",
    "pron": "칭 랑 워 자이 저리 샤 처.",
    "start": 388.653,
    "end": 404.314
  },
  {
    "ep": "E04",
    "line": "L04",
    "speaker": "driver",
    "ko": "네, 알겠습니다.",
    "target": "好的。",
    "pron": "하오 더.",
    "start": 404.314,
    "end": 418.541
  },
  {
    "ep": "E05",
    "line": "L01",
    "speaker": "traveler",
    "ko": "안녕하세요. 제 이름은 원호예요.",
    "target": "您好，我叫Won Ho。",
    "pron": "닌하오, 워 지아오 원호.",
    "start": 463.035,
    "end": 480.381
  },
  {
    "ep": "E05",
    "line": "L02",
    "speaker": "reception",
    "ko": "예약하셨어요?",
    "target": "您有预订吗？",
    "pron": "닌 요우 위딩 마?",
    "start": 480.381,
    "end": 494.438
  },
  {
    "ep": "E05",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 방 하나 예약했어요.",
    "target": "有，我订了一间房。",
    "pron": "요우, 워 딩 러 이 지엔 팡.",
    "start": 494.438,
    "end": 511.609
  },
  {
    "ep": "E05",
    "line": "L04",
    "speaker": "reception",
    "ko": "여권을 보여 주세요.",
    "target": "请给我看一下护照。",
    "pron": "칭 게이 워 칸 이샤 후자오.",
    "start": 511.609,
    "end": 526.706
  },
  {
    "ep": "E06",
    "line": "L01",
    "speaker": "traveler",
    "ko": "와이파이 있어요?",
    "target": "有Wi-Fi吗？",
    "pron": "요우 와이파이 마?",
    "start": 572.851,
    "end": 587.471
  },
  {
    "ep": "E06",
    "line": "L02",
    "speaker": "reception",
    "ko": "네, 있어요.",
    "target": "有。",
    "pron": "요우.",
    "start": 587.471,
    "end": 601.547
  },
  {
    "ep": "E06",
    "line": "L03",
    "speaker": "traveler",
    "ko": "아침은 몇 시예요?",
    "target": "早餐几点开始？",
    "pron": "자오찬 지디엔 카이스?",
    "start": 601.547,
    "end": 617.302
  },
  {
    "ep": "E06",
    "line": "L04",
    "speaker": "reception",
    "ko": "일곱 시부터예요.",
    "target": "七点开始。",
    "pron": "치디엔 카이스.",
    "start": 617.302,
    "end": 631.564
  },
  {
    "ep": "E07",
    "line": "L01",
    "speaker": "traveler",
    "ko": "이거 하나 주세요.",
    "target": "请给我一个这个。",
    "pron": "칭 게이 워 이 거 저거.",
    "start": 676.701,
    "end": 691.901
  },
  {
    "ep": "E07",
    "line": "L02",
    "speaker": "server",
    "ko": "커피도 드실래요?",
    "target": "还要喝咖啡吗？",
    "pron": "하이 야오 허 카페이 마?",
    "start": 691.901,
    "end": 706.325
  },
  {
    "ep": "E07",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 아이스커피 한 잔 주세요.",
    "target": "要，请给我一杯冰咖啡。",
    "pron": "야오, 칭 게이 워 이 베이 빙카페이.",
    "start": 706.325,
    "end": 724.46
  },
  {
    "ep": "E07",
    "line": "L04",
    "speaker": "server",
    "ko": "잠시 기다려 주세요.",
    "target": "请稍等。",
    "pron": "칭 샤오 덩.",
    "start": 724.46,
    "end": 738.896
  },
  {
    "ep": "E08",
    "line": "L01",
    "speaker": "traveler",
    "ko": "여기 뭐가 맛있어요?",
    "target": "这里什么好吃？",
    "pron": "저리 션머 하오츠?",
    "start": 784.96,
    "end": 800.313
  },
  {
    "ep": "E08",
    "line": "L02",
    "speaker": "server",
    "ko": "북경오리가 정말 맛있어요.",
    "target": "北京烤鸭很好吃。",
    "pron": "베이징 카오야 헌 하오츠.",
    "start": 800.313,
    "end": 815.524
  },
  {
    "ep": "E08",
    "line": "L03",
    "speaker": "traveler",
    "ko": "좋아요. 하나 주세요.",
    "target": "好，来一份。",
    "pron": "하오, 라이 이 펀.",
    "start": 815.524,
    "end": 830.664
  },
  {
    "ep": "E08",
    "line": "L04",
    "speaker": "server",
    "ko": "네, 잠시 기다려 주세요.",
    "target": "好的，请稍等。",
    "pron": "하오 더, 칭 샤오 덩.",
    "start": 830.664,
    "end": 846.142
  },
  {
    "ep": "E09",
    "line": "L01",
    "speaker": "traveler",
    "ko": "너무 맵지 않게 해 주세요.",
    "target": "请不要太辣。",
    "pron": "칭 부야오 타이 라.",
    "start": 890.415,
    "end": 905.635
  },
  {
    "ep": "E09",
    "line": "L02",
    "speaker": "server",
    "ko": "조금만 맵게요?",
    "target": "只要一点儿辣吗？",
    "pron": "즈 야오 이디얼 라 마?",
    "start": 905.635,
    "end": 919.692
  },
  {
    "ep": "E09",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 그리고 물도 주세요.",
    "target": "对，还要一杯水。",
    "pron": "뚜이, 하이 야오 이 베이 슈이.",
    "start": 919.692,
    "end": 936.418
  },
  {
    "ep": "E09",
    "line": "L04",
    "speaker": "server",
    "ko": "알겠습니다.",
    "target": "好的。",
    "pron": "하오 더.",
    "start": 936.418,
    "end": 950.231
  },
  {
    "ep": "E10",
    "line": "L01",
    "speaker": "traveler",
    "ko": "얼마예요?",
    "target": "多少钱？",
    "pron": "두어샤오 치엔?",
    "start": 993.27,
    "end": 1006.943
  },
  {
    "ep": "E10",
    "line": "L02",
    "speaker": "cashier",
    "ko": "팔십 위안이에요.",
    "target": "八十块钱。",
    "pron": "바스 쿠아이 치엔.",
    "start": 1006.943,
    "end": 1021.146
  },
  {
    "ep": "E10",
    "line": "L03",
    "speaker": "traveler",
    "ko": "카드 사용할 수 있어요?",
    "target": "可以用卡吗？",
    "pron": "커이 용 카 마?",
    "start": 1021.146,
    "end": 1036.067
  },
  {
    "ep": "E10",
    "line": "L04",
    "speaker": "cashier",
    "ko": "네, 됩니다.",
    "target": "可以。",
    "pron": "커이.",
    "start": 1036.067,
    "end": 1050.019
  },
  {
    "ep": "E11",
    "line": "L01",
    "speaker": "traveler",
    "ko": "시장은 어디예요?",
    "target": "市场在哪儿？",
    "pron": "스창 자이 날?",
    "start": 1091.399,
    "end": 1106.236
  },
  {
    "ep": "E11",
    "line": "L02",
    "speaker": "local",
    "ko": "여기서 곧장 가세요.",
    "target": "从这里一直走。",
    "pron": "총 저리 이즈 저우.",
    "start": 1106.236,
    "end": 1121.103
  },
  {
    "ep": "E11",
    "line": "L03",
    "speaker": "traveler",
    "ko": "멀어요?",
    "target": "远吗？",
    "pron": "위안 마?",
    "start": 1121.103,
    "end": 1134.609
  },
  {
    "ep": "E11",
    "line": "L04",
    "speaker": "local",
    "ko": "아니요, 아주 가까워요.",
    "target": "不远，很近。",
    "pron": "부 위안, 헌 진.",
    "start": 1134.609,
    "end": 1149.566
  },
  {
    "ep": "E12",
    "line": "L01",
    "speaker": "traveler",
    "ko": "시내로 가는 버스가 있어요?",
    "target": "有去市中心的公交车吗？",
    "pron": "요우 취 스중신 더 궁자오처 마?",
    "start": 1193.562,
    "end": 1210.908
  },
  {
    "ep": "E12",
    "line": "L02",
    "speaker": "local",
    "ko": "네, 저쪽에 있어요.",
    "target": "有，在那边。",
    "pron": "요우, 자이 나비엔.",
    "start": 1210.908,
    "end": 1225.665
  },
  {
    "ep": "E12",
    "line": "L03",
    "speaker": "traveler",
    "ko": "이 버스 맞아요?",
    "target": "是这辆公交车吗？",
    "pron": "스 저 리앙 궁자오처 마?",
    "start": 1225.665,
    "end": 1241.053
  },
  {
    "ep": "E12",
    "line": "L04",
    "speaker": "local",
    "ko": "네, 맞아요.",
    "target": "对。",
    "pron": "뚜이.",
    "start": 1241.053,
    "end": 1255.062
  },
  {
    "ep": "E13",
    "line": "L01",
    "speaker": "traveler",
    "ko": "여기까지 표 한 장 주세요.",
    "target": "请给我一张到这里的票。",
    "pron": "칭 게이 워 이 장 따오 저리 더 피아오.",
    "start": 1299.591,
    "end": 1316.318
  },
  {
    "ep": "E13",
    "line": "L02",
    "speaker": "clerk",
    "ko": "오늘 가세요?",
    "target": "今天去吗？",
    "pron": "진티엔 취 마?",
    "start": 1316.318,
    "end": 1330.123
  },
  {
    "ep": "E13",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 지금 가요.",
    "target": "对，现在去。",
    "pron": "뚜이, 시엔자이 취.",
    "start": 1330.123,
    "end": 1345.518
  },
  {
    "ep": "E13",
    "line": "L04",
    "speaker": "clerk",
    "ko": "여기 표입니다.",
    "target": "这是您的票。",
    "pron": "저 스 닌 더 피아오.",
    "start": 1345.518,
    "end": 1359.517
  },
  {
    "ep": "E14",
    "line": "L01",
    "speaker": "traveler",
    "ko": "죄송합니다. 길을 모르겠어요.",
    "target": "对不起，我不知道路。",
    "pron": "뚜이부치, 워 부 즈다오 루.",
    "start": 1404.401,
    "end": 1422.925
  },
  {
    "ep": "E14",
    "line": "L02",
    "speaker": "local",
    "ko": "어디 가세요?",
    "target": "您去哪儿？",
    "pron": "닌 취 날?",
    "start": 1422.925,
    "end": 1436.709
  },
  {
    "ep": "E14",
    "line": "L03",
    "speaker": "traveler",
    "ko": "이 호텔을 찾고 있어요.",
    "target": "我在找这家酒店。",
    "pron": "워 자이 자오 저 지아 지우디엔.",
    "start": 1436.709,
    "end": 1452.449
  },
  {
    "ep": "E14",
    "line": "L04",
    "speaker": "local",
    "ko": "제가 도와드릴게요.",
    "target": "我帮您。",
    "pron": "워 방 닌.",
    "start": 1452.449,
    "end": 1466.739
  },
  {
    "ep": "E15",
    "line": "L01",
    "speaker": "traveler",
    "ko": "이거 얼마예요?",
    "target": "这个多少钱？",
    "pron": "저거 두어샤오 치엔?",
    "start": 1510.723,
    "end": 1525.594
  },
  {
    "ep": "E15",
    "line": "L02",
    "speaker": "seller",
    "ko": "삼십 위안이에요.",
    "target": "三十块钱。",
    "pron": "산스 쿠아이 치엔.",
    "start": 1525.594,
    "end": 1539.82
  },
  {
    "ep": "E15",
    "line": "L03",
    "speaker": "traveler",
    "ko": "조금 비싸네요.",
    "target": "有点儿贵。",
    "pron": "요우디얼 구이.",
    "start": 1539.82,
    "end": 1554.108
  },
  {
    "ep": "E15",
    "line": "L04",
    "speaker": "seller",
    "ko": "이게 조금 더 싸요.",
    "target": "这个便宜一点儿。",
    "pron": "저거 피엔이 이디얼.",
    "start": 1554.108,
    "end": 1568.364
  },
  {
    "ep": "E16",
    "line": "L01",
    "speaker": "traveler",
    "ko": "이 옷 조금 커요.",
    "target": "这件衣服有点儿大。",
    "pron": "저 지엔 이푸 요우디얼 따.",
    "start": 1611.901,
    "end": 1627.338
  },
  {
    "ep": "E16",
    "line": "L02",
    "speaker": "clerk",
    "ko": "작은 사이즈 원하세요?",
    "target": "您想要小一点儿的吗？",
    "pron": "닌 시앙야오 샤오 이디얼 더 마?",
    "start": 1627.338,
    "end": 1642.556
  },
  {
    "ep": "E16",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 작은 걸로 바꿔 주세요.",
    "target": "对，请换一个小一点儿的。",
    "pron": "뚜이, 칭 후안 이 거 샤오 이디얼 더.",
    "start": 1642.556,
    "end": 1660.051
  },
  {
    "ep": "E16",
    "line": "L04",
    "speaker": "clerk",
    "ko": "네, 잠시 기다려 주세요.",
    "target": "好的，请稍等。",
    "pron": "하오 더, 칭 샤오 덩.",
    "start": 1660.051,
    "end": 1675.527
  },
  {
    "ep": "E17",
    "line": "L01",
    "speaker": "traveler",
    "ko": "이거 좋아요. 두 개 살게요.",
    "target": "我喜欢这个。我要买两个。",
    "pron": "워 시환 저거. 워 야오 마이 리앙 거.",
    "start": 1723.214,
    "end": 1742.281
  },
  {
    "ep": "E17",
    "line": "L02",
    "speaker": "seller",
    "ko": "선물이에요?",
    "target": "是礼物吗？",
    "pron": "스 리우 마?",
    "start": 1742.281,
    "end": 1756.087
  },
  {
    "ep": "E17",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 한국에 가져갈 거예요.",
    "target": "对，我要带回韩国。",
    "pron": "뚜이, 워 야오 다이 후이 한궈.",
    "start": 1756.087,
    "end": 1773.244
  },
  {
    "ep": "E17",
    "line": "L04",
    "speaker": "seller",
    "ko": "감사합니다.",
    "target": "谢谢。",
    "pron": "시에시에.",
    "start": 1773.244,
    "end": 1787.11
  },
  {
    "ep": "E18",
    "line": "L01",
    "speaker": "traveler",
    "ko": "현금이나 카드 돼요?",
    "target": "可以用现金或者卡吗？",
    "pron": "커이 용 시엔진 후어저 카 마?",
    "start": 1834.794,
    "end": 1851.402
  },
  {
    "ep": "E18",
    "line": "L02",
    "speaker": "cashier",
    "ko": "둘 다 됩니다.",
    "target": "都可以。",
    "pron": "도우 커이.",
    "start": 1851.402,
    "end": 1865.25
  },
  {
    "ep": "E18",
    "line": "L03",
    "speaker": "traveler",
    "ko": "그럼 카드로 할게요.",
    "target": "那我用卡。",
    "pron": "나 워 용 카.",
    "start": 1865.25,
    "end": 1879.807
  },
  {
    "ep": "E18",
    "line": "L04",
    "speaker": "cashier",
    "ko": "네, 감사합니다.",
    "target": "好的，谢谢。",
    "pron": "하오 더, 시에시에.",
    "start": 1879.807,
    "end": 1894.447
  },
  {
    "ep": "E19",
    "line": "L01",
    "speaker": "local",
    "ko": "안녕하세요. 이름이 뭐예요?",
    "target": "您好，您叫什么名字？",
    "pron": "닌하오, 닌 지아오 션머 밍쯔?",
    "start": 1940.831,
    "end": 1957.196
  },
  {
    "ep": "E19",
    "line": "L02",
    "speaker": "traveler",
    "ko": "제 이름은 원호예요. 한국에서 왔어요.",
    "target": "我叫Won Ho。我从韩国来。",
    "pron": "워 지아오 원호. 워 총 한궈 라이.",
    "start": 1957.196,
    "end": 1977.09
  },
  {
    "ep": "E19",
    "line": "L03",
    "speaker": "local",
    "ko": "중국 좋아하세요?",
    "target": "您喜欢中国吗？",
    "pron": "닌 시환 중궈 마?",
    "start": 1977.09,
    "end": 1991.482
  },
  {
    "ep": "E19",
    "line": "L04",
    "speaker": "traveler",
    "ko": "네, 정말 좋아해요.",
    "target": "喜欢，我很喜欢。",
    "pron": "시환, 워 헌 시환.",
    "start": 1991.482,
    "end": 2007.486
  },
  {
    "ep": "E20",
    "line": "L01",
    "speaker": "local",
    "ko": "오늘 어디 가요?",
    "target": "今天去哪儿？",
    "pron": "진티엔 취 날?",
    "start": 2055.492,
    "end": 2069.576
  },
  {
    "ep": "E20",
    "line": "L02",
    "speaker": "traveler",
    "ko": "오늘 시장에 가요.",
    "target": "今天我去市场。",
    "pron": "진티엔 워 취 스창.",
    "start": 2069.576,
    "end": 2084.772
  },
  {
    "ep": "E20",
    "line": "L03",
    "speaker": "local",
    "ko": "내일은요?",
    "target": "明天呢？",
    "pron": "밍티엔 너?",
    "start": 2084.772,
    "end": 2098.489
  },
  {
    "ep": "E20",
    "line": "L04",
    "speaker": "traveler",
    "ko": "내일은 강을 보러 가고 싶어요.",
    "target": "明天我想去看河。",
    "pron": "밍티엔 워 시앙 취 칸 허.",
    "start": 2098.489,
    "end": 2114.858
  },
  {
    "ep": "E21",
    "line": "L01",
    "speaker": "traveler",
    "ko": "사진 하나 찍어 주세요.",
    "target": "请帮我拍一张照片。",
    "pron": "칭 방 워 파이 이 장 자오피엔.",
    "start": 2158.358,
    "end": 2174.343
  },
  {
    "ep": "E21",
    "line": "L02",
    "speaker": "local",
    "ko": "네, 여기 서세요.",
    "target": "好的，请站在这里。",
    "pron": "하오 더, 칭 잔 자이 저리.",
    "start": 2174.343,
    "end": 2190.074
  },
  {
    "ep": "E21",
    "line": "L03",
    "speaker": "traveler",
    "ko": "감사합니다.",
    "target": "谢谢。",
    "pron": "시에시에.",
    "start": 2190.074,
    "end": 2204.018
  },
  {
    "ep": "E21",
    "line": "L04",
    "speaker": "local",
    "ko": "사진 잘 나왔어요.",
    "target": "照片拍得很好。",
    "pron": "자오피엔 파이 더 헌 하오.",
    "start": 2204.018,
    "end": 2219.154
  },
  {
    "ep": "E22",
    "line": "L01",
    "speaker": "traveler",
    "ko": "여기 몇 시에 열어요?",
    "target": "这里几点开门？",
    "pron": "저리 지디엔 카이먼?",
    "start": 2264.999,
    "end": 2280.432
  },
  {
    "ep": "E22",
    "line": "L02",
    "speaker": "staff",
    "ko": "아침 여덟 시에 열어요.",
    "target": "早上八点开门。",
    "pron": "자오상 바디엔 카이먼.",
    "start": 2280.432,
    "end": 2295.568
  },
  {
    "ep": "E22",
    "line": "L03",
    "speaker": "traveler",
    "ko": "표 한 장 얼마예요?",
    "target": "一张票多少钱？",
    "pron": "이 장 피아오 두어샤오 치엔?",
    "start": 2295.568,
    "end": 2311.38
  },
  {
    "ep": "E22",
    "line": "L04",
    "speaker": "staff",
    "ko": "사십 위안이에요.",
    "target": "四十块钱。",
    "pron": "쓰스 쿠아이 치엔.",
    "start": 2311.38,
    "end": 2325.564
  },
  {
    "ep": "E23",
    "line": "L01",
    "speaker": "traveler",
    "ko": "제 전화가 안 돼요.",
    "target": "我的手机不能用了。",
    "pron": "워 더 쇼우지 부넝 용 러.",
    "start": 2370.97,
    "end": 2386.172
  },
  {
    "ep": "E23",
    "line": "L02",
    "speaker": "staff",
    "ko": "인터넷이 안 돼요?",
    "target": "网络不能用吗？",
    "pron": "왕루오 부넝 용 마?",
    "start": 2386.172,
    "end": 2400.367
  },
  {
    "ep": "E23",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 좀 도와주세요.",
    "target": "对，请帮帮我。",
    "pron": "뚜이, 칭 방방 워.",
    "start": 2400.367,
    "end": 2416.502
  },
  {
    "ep": "E23",
    "line": "L04",
    "speaker": "staff",
    "ko": "제가 볼게요.",
    "target": "我看看。",
    "pron": "워 칸칸.",
    "start": 2416.502,
    "end": 2430.398
  },
  {
    "ep": "E24",
    "line": "L01",
    "speaker": "traveler",
    "ko": "배가 아파요.",
    "target": "我肚子疼。",
    "pron": "워 두쯔 텅.",
    "start": 2474.222,
    "end": 2488.063
  },
  {
    "ep": "E24",
    "line": "L02",
    "speaker": "pharmacist",
    "ko": "많이 아파요?",
    "target": "很疼吗？",
    "pron": "헌 텅 마?",
    "start": 2488.063,
    "end": 2501.982
  },
  {
    "ep": "E24",
    "line": "L03",
    "speaker": "traveler",
    "ko": "조금 아파요. 약이 필요해요.",
    "target": "有点儿疼。我需要药。",
    "pron": "요우디얼 텅. 워 쉬야오 야오.",
    "start": 2501.982,
    "end": 2520.336
  },
  {
    "ep": "E24",
    "line": "L04",
    "speaker": "pharmacist",
    "ko": "네, 이 약 드세요.",
    "target": "好的，请吃这个药。",
    "pron": "하오 더, 칭 치 저거 야오.",
    "start": 2520.336,
    "end": 2535.82
  },
  {
    "ep": "E25",
    "line": "L01",
    "speaker": "traveler",
    "ko": "가방을 잃어버렸어요.",
    "target": "我的包丢了。",
    "pron": "워 더 바오 디우 러.",
    "start": 2582.692,
    "end": 2597.732
  },
  {
    "ep": "E25",
    "line": "L02",
    "speaker": "staff",
    "ko": "어디에서 잃어버렸어요?",
    "target": "在哪儿丢的？",
    "pron": "자이 날 디우 더?",
    "start": 2597.732,
    "end": 2612.349
  },
  {
    "ep": "E25",
    "line": "L03",
    "speaker": "traveler",
    "ko": "역에서요. 찾는 것 좀 도와주세요.",
    "target": "在车站。请帮我找一下。",
    "pron": "자이 처잔. 칭 방 워 자오 이샤.",
    "start": 2612.349,
    "end": 2631.778
  },
  {
    "ep": "E25",
    "line": "L04",
    "speaker": "staff",
    "ko": "네, 같이 찾아봐요.",
    "target": "好，我们一起找。",
    "pron": "하오, 워먼 이치 자오.",
    "start": 2631.778,
    "end": 2647.19
  },
  {
    "ep": "E26",
    "line": "L01",
    "speaker": "traveler",
    "ko": "방에 문제가 있어요.",
    "target": "房间有问题。",
    "pron": "팡지엔 요우 원티.",
    "start": 2692.697,
    "end": 2707.699
  },
  {
    "ep": "E26",
    "line": "L02",
    "speaker": "reception",
    "ko": "무슨 문제예요?",
    "target": "有什么问题？",
    "pron": "요우 션머 원티?",
    "start": 2707.699,
    "end": 2721.86
  },
  {
    "ep": "E26",
    "line": "L03",
    "speaker": "traveler",
    "ko": "에어컨이 안 돼요.",
    "target": "空调不能用。",
    "pron": "콩티아오 부넝 용.",
    "start": 2721.86,
    "end": 2736.682
  },
  {
    "ep": "E26",
    "line": "L04",
    "speaker": "reception",
    "ko": "직원을 보내겠습니다.",
    "target": "我叫工作人员过去。",
    "pron": "워 지아오 궁쭤런위안 궈취.",
    "start": 2736.682,
    "end": 2751.902
  },
  {
    "ep": "E27",
    "line": "L01",
    "speaker": "traveler",
    "ko": "오늘 어디 가면 좋아요?",
    "target": "今天去哪儿比较好？",
    "pron": "진티엔 취 날 비지아오 하오?",
    "start": 2796.265,
    "end": 2811.753
  },
  {
    "ep": "E27",
    "line": "L02",
    "speaker": "local",
    "ko": "가까운 시장이 좋아요.",
    "target": "附近的市场不错。",
    "pron": "푸진 더 스창 부추오.",
    "start": 2811.753,
    "end": 2827.072
  },
  {
    "ep": "E27",
    "line": "L03",
    "speaker": "traveler",
    "ko": "걸어갈 수 있어요?",
    "target": "可以走路去吗？",
    "pron": "커이 저우루 취 마?",
    "start": 2827.072,
    "end": 2841.81
  },
  {
    "ep": "E27",
    "line": "L04",
    "speaker": "local",
    "ko": "네, 아주 가까워요.",
    "target": "可以，很近。",
    "pron": "커이, 헌 진.",
    "start": 2841.81,
    "end": 2856.612
  },
  {
    "ep": "E28",
    "line": "L01",
    "speaker": "traveler",
    "ko": "현지 음식 뭐가 맛있어요?",
    "target": "当地什么菜好吃？",
    "pron": "당디 션머 차이 하오츠?",
    "start": 2901.463,
    "end": 2917.781
  },
  {
    "ep": "E28",
    "line": "L02",
    "speaker": "server",
    "ko": "북경오리가 정말 맛있어요.",
    "target": "北京烤鸭真的很好吃。",
    "pron": "베이징 카오야 전더 헌 하오츠.",
    "start": 2917.781,
    "end": 2934.652
  },
  {
    "ep": "E28",
    "line": "L03",
    "speaker": "traveler",
    "ko": "그럼 하나 주세요.",
    "target": "那来一份吧。",
    "pron": "나 라이 이 펀 바.",
    "start": 2934.652,
    "end": 2949.31
  },
  {
    "ep": "E28",
    "line": "L04",
    "speaker": "server",
    "ko": "네, 맛있게 드세요.",
    "target": "好的，请慢用。",
    "pron": "하오 더, 칭 만용.",
    "start": 2949.31,
    "end": 2964.317
  },
  {
    "ep": "E29",
    "line": "L01",
    "speaker": "traveler",
    "ko": "저 지금 체크아웃할게요.",
    "target": "我现在要退房。",
    "pron": "워 시엔자이 야오 투이팡.",
    "start": 3011.61,
    "end": 3027.417
  },
  {
    "ep": "E29",
    "line": "L02",
    "speaker": "reception",
    "ko": "네. 공항 가세요?",
    "target": "好的。您去机场吗？",
    "pron": "하오 더. 닌 취 지창 마?",
    "start": 3027.417,
    "end": 3043.699
  },
  {
    "ep": "E29",
    "line": "L03",
    "speaker": "traveler",
    "ko": "네, 택시가 필요해요.",
    "target": "对，我需要出租车。",
    "pron": "뚜이, 워 쉬야오 추주처.",
    "start": 3043.699,
    "end": 3060.254
  },
  {
    "ep": "E29",
    "line": "L04",
    "speaker": "reception",
    "ko": "제가 불러드릴게요.",
    "target": "我帮您叫车。",
    "pron": "워 방 닌 지아오 처.",
    "start": 3060.254,
    "end": 3074.521
  },
  {
    "ep": "E30",
    "line": "L01",
    "speaker": "traveler",
    "ko": "출국장은 어디예요?",
    "target": "国际出发在哪儿？",
    "pron": "궈지 추파 자이 날?",
    "start": 3121.028,
    "end": 3136.41
  },
  {
    "ep": "E30",
    "line": "L02",
    "speaker": "staff",
    "ko": "저쪽으로 가세요.",
    "target": "请往那边走。",
    "pron": "칭 왕 나비엔 저우.",
    "start": 3136.41,
    "end": 3150.557
  },
  {
    "ep": "E30",
    "line": "L03",
    "speaker": "traveler",
    "ko": "감사합니다. 안녕히 계세요.",
    "target": "谢谢，再见。",
    "pron": "시에시에, 자이지엔.",
    "start": 3150.557,
    "end": 3166.791
  },
  {
    "ep": "E30",
    "line": "L04",
    "speaker": "staff",
    "ko": "네, 좋은 여행 되세요.",
    "target": "好的，祝您一路平安。",
    "pron": "하오 더, 주 닌 이루 핑안.",
    "start": 3166.791,
    "end": 3183.159
  }
];

export function buildZhTravelUnits(): Unit[] {
  return (zhTravelEpisodes as EpisodeInfo[]).map((ep, index) => {
    const epNum = parseInt(ep.episodeId.replace('E', ''), 10);
    const unitId = `zh_${ep.episodeId}`;

    // 1. 에피소드의 기본 대화 내용만 플레이 ("마지막으로 자연속도로..." 성우 멘트 ~2.7초 건너뛰고 순수 원어민 대화 자막 음성만)
    const rawAgainStart = ep.sections?.again?.allVideoStart ?? ep.sections?.listen?.allVideoStart ?? 0;
    const dialogueStart = Number((rawAgainStart + 2.7).toFixed(3));
    const dialogueEnd = ep.sections?.again?.allVideoEnd ?? ep.sections?.listen?.allVideoEnd ?? (dialogueStart + 10);
    const dialogueDuration = Number((dialogueEnd - dialogueStart).toFixed(3));

    // 원어민 대화 구간(dialogueStart ~ dialogueEnd) 내에서 각 문장(L01~L04)의 재생 구간을 정밀 분할
    const matchedLines = RAW_LINES.filter((l) => l.ep === ep.episodeId);
    const weights = matchedLines.map((l) => Math.max(4, (l.target || '').length));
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
      courseId: 'zh_travel',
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
          ttsLang: 'zh',
          text: ep.titleKo,
          label: '한 문장씩 반복 듣기',
          allVideoStart: dialogueStart,
          allVideoEnd: dialogueEnd,
        },
        dialogue: {
          start: 0,
          end: dialogueDuration,
          duration: dialogueDuration,
          ttsLang: 'zh',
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

export { zhTravelInfo, zhTravelEpisodes, zhTravelVocab };
