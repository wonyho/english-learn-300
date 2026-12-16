import json
import os
import re

raw_episodes_data = [
  {
    "episodeId": "E01",
    "titleKo": "공항 도착",
    "locationKo": "중국 국제공항 도착층",
    "learningObjectiveKo": "출구와 수하물 찾기",
    "start": 0.0,
    "end": 117.458,
    "duration": 117.458,
    "label": "E01 · 공항 도착",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "실례합니다. 출구가 어디예요?", "target": "请问，出口在哪儿？", "pron": "칭원, 추커우 자이 날?", "start": 24.812, "end": 42.272 },
      { "line": "L02", "speaker": "local", "ko": "저쪽이에요. 곧장 가세요.", "target": "在那边。请一直走。", "pron": "자이 나비엔. 칭 이즈 저우.", "start": 42.272, "end": 59.832 },
      { "line": "L03", "speaker": "traveler", "ko": "수하물 찾는 곳도 저쪽인가요?", "target": "取行李的地方也在那边吗？", "pron": "취 싱리 더 디팡 예 자이 나비엔 마?", "start": 59.832, "end": 77.742 },
      { "line": "L04", "speaker": "local", "ko": "네, 맞아요.", "target": "对，是的。", "pron": "뚜이, 스 더.", "start": 77.742, "end": 91.751 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.891, "duration": 6.891, "allVideoStart": 0.0, "allVideoEnd": 6.891 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.891, "end": 20.634, "duration": 13.743, "allVideoStart": 6.891, "allVideoEnd": 20.634 },
      "teach": { "label": "한 줄씩 학습", "start": 20.634, "end": 91.751, "duration": 71.117, "allVideoStart": 20.634, "allVideoEnd": 91.751 },
      "challenge": { "label": "자막 없이 도전", "start": 91.751, "end": 103.878, "duration": 12.127, "allVideoStart": 91.751, "allVideoEnd": 103.878 },
      "again": { "label": "자연 속도 복습", "start": 103.878, "end": 117.458, "duration": 13.58, "allVideoStart": 103.878, "allVideoEnd": 117.458 }
    }
  },
  {
    "episodeId": "E02",
    "titleKo": "공항에서 유심/인터넷",
    "locationKo": "중국 공항 통신/SIM 카운터",
    "learningObjectiveKo": "SIM과 인터넷 구매",
    "start": 117.458,
    "end": 230.082,
    "duration": 112.624,
    "label": "E02 · 공항에서 유심/인터넷",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "인터넷을 사용하고 싶어요.", "target": "我想用网络。", "pron": "워 시앙 용 왕루오.", "start": 142.445, "end": 157.879 },
      { "line": "L02", "speaker": "clerk", "ko": "SIM 카드 하나 필요하세요?", "target": "您需要一张SIM卡吗？", "pron": "닌 쉬야오 이 장 심 카 마?", "start": 157.879, "end": 173.919 },
      { "line": "L03", "speaker": "traveler", "ko": "네. 이거 얼마예요?", "target": "需要。这个多少钱？", "pron": "쉬야오. 저거 두어샤오 치엔?", "start": 173.919, "end": 191.885 },
      { "line": "L04", "speaker": "clerk", "ko": "오십 위안이에요.", "target": "五十块钱。", "pron": "우스 쿠아이 치엔.", "start": 191.885, "end": 206.044 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.902, "duration": 7.902, "allVideoStart": 117.458, "allVideoEnd": 125.36 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.902, "end": 20.809, "duration": 12.907, "allVideoStart": 125.36, "allVideoEnd": 138.267 },
      "teach": { "label": "한 줄씩 학습", "start": 20.809, "end": 88.586, "duration": 67.777, "allVideoStart": 138.267, "allVideoEnd": 206.044 },
      "challenge": { "label": "자막 없이 도전", "start": 88.586, "end": 99.879, "duration": 11.293, "allVideoStart": 206.044, "allVideoEnd": 217.337 },
      "again": { "label": "자연 속도 복습", "start": 99.879, "end": 112.624, "duration": 12.745, "allVideoStart": 217.337, "allVideoEnd": 230.082 }
    }
  },
  {
    "episodeId": "E03",
    "titleKo": "택시 타기",
    "locationKo": "중국 공항 택시 승강장",
    "learningObjectiveKo": "호텔 목적지를 말하고 이동",
    "start": 230.082,
    "end": 335.956,
    "duration": 105.874,
    "label": "E03 · 택시 타기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "이 호텔까지 가 주세요.", "target": "请送我到这家酒店。", "pron": "칭 쏭 워 따오 저 지아 지우디엔.", "start": 253.451, "end": 269.746 },
      { "line": "L02", "speaker": "driver", "ko": "네, 타세요.", "target": "好的，请上车。", "pron": "하오 더, 칭 상 처.", "start": 269.746, "end": 284.466 },
      { "line": "L03", "speaker": "traveler", "ko": "여기서 멀어요?", "target": "离这儿远吗？", "pron": "리 절 위안 마?", "start": 284.466, "end": 299.153 },
      { "line": "L04", "speaker": "driver", "ko": "아니요, 가까워요.", "target": "不远，很近。", "pron": "부 위안, 헌 진.", "start": 299.153, "end": 313.756 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.202, "duration": 7.202, "allVideoStart": 230.082, "allVideoEnd": 237.284 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.202, "end": 19.191, "duration": 11.989, "allVideoStart": 237.284, "allVideoEnd": 249.273 },
      "teach": { "label": "한 줄씩 학습", "start": 19.191, "end": 83.674, "duration": 64.483, "allVideoStart": 249.273, "allVideoEnd": 313.756 },
      "challenge": { "label": "자막 없이 도전", "start": 83.674, "end": 94.048, "duration": 10.374, "allVideoStart": 313.756, "allVideoEnd": 324.13 },
      "again": { "label": "자연 속도 복습", "start": 94.048, "end": 105.874, "duration": 11.826, "allVideoStart": 324.13, "allVideoEnd": 335.956 }
    }
  },
  {
    "episodeId": "E04",
    "titleKo": "택시 기사와 대화",
    "locationKo": "중국 택시 내부",
    "learningObjectiveKo": "소요 시간과 하차 위치 확인",
    "start": 335.956,
    "end": 439.747,
    "duration": 103.791,
    "label": "E04 · 택시 기사와 대화",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "얼마나 걸려요?", "target": "要多长时间？", "pron": "야오 두어창 스지엔?", "start": 359.149, "end": 374.151 },
      { "line": "L02", "speaker": "driver", "ko": "조금만 더 가면 돼요.", "target": "快到了。", "pron": "쿠아이 따오 러.", "start": 374.151, "end": 388.653 },
      { "line": "L03", "speaker": "traveler", "ko": "여기서 내려 주세요.", "target": "请让我在这里下车。", "pron": "칭 랑 워 자이 저리 샤 처.", "start": 388.653, "end": 404.314 },
      { "line": "L04", "speaker": "driver", "ko": "네, 알겠습니다.", "target": "好的。", "pron": "하오 더.", "start": 404.314, "end": 418.541 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.522, "duration": 7.522, "allVideoStart": 335.956, "allVideoEnd": 343.478 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.522, "end": 19.014, "duration": 11.492, "allVideoStart": 343.478, "allVideoEnd": 354.97 },
      "teach": { "label": "한 줄씩 학습", "start": 19.014, "end": 82.585, "duration": 63.571, "allVideoStart": 354.97, "allVideoEnd": 418.541 },
      "challenge": { "label": "자막 없이 도전", "start": 82.585, "end": 92.462, "duration": 9.877, "allVideoStart": 418.541, "allVideoEnd": 428.418 },
      "again": { "label": "자연 속도 복습", "start": 92.462, "end": 103.791, "duration": 11.329, "allVideoStart": 428.418, "allVideoEnd": 439.747 }
    }
  },
  {
    "episodeId": "E05",
    "titleKo": "호텔 체크인",
    "locationKo": "중국 호텔 프런트",
    "learningObjectiveKo": "예약과 여권 확인",
    "start": 439.747,
    "end": 550.413,
    "duration": 110.666,
    "label": "E05 · 호텔 체크인",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "안녕하세요. 제 이름은 원호예요.", "target": "您好，我叫Won Ho。", "pron": "닌하오, 워 지아오 원호.", "start": 463.035, "end": 480.381 },
      { "line": "L02", "speaker": "reception", "ko": "예약하셨어요?", "target": "您有预订吗？", "pron": "닌 요우 위딩 마?", "start": 480.381, "end": 494.438 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 방 하나 예약했어요.", "target": "有，我订了一间房。", "pron": "요우, 워 딩 러 이 지엔 팡.", "start": 494.438, "end": 511.609 },
      { "line": "L04", "speaker": "reception", "ko": "여권을 보여 주세요.", "target": "请给我看一下护照。", "pron": "칭 게이 워 칸 이샤 후자오.", "start": 511.609, "end": 526.706 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.368, "duration": 6.368, "allVideoStart": 439.747, "allVideoEnd": 446.116 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.368, "end": 19.111, "duration": 12.743, "allVideoStart": 446.116, "allVideoEnd": 458.859 },
      "teach": { "label": "한 줄씩 학습", "start": 19.111, "end": 86.959, "duration": 67.848, "allVideoStart": 458.859, "allVideoEnd": 526.706 },
      "challenge": { "label": "자막 없이 도전", "start": 86.959, "end": 98.086, "duration": 11.127, "allVideoStart": 526.706, "allVideoEnd": 537.834 },
      "again": { "label": "자연 속도 복습", "start": 98.086, "end": 110.666, "duration": 12.58, "allVideoStart": 537.834, "allVideoEnd": 550.413 }
    }
  },
  {
    "episodeId": "E06",
    "titleKo": "호텔 방 문의",
    "locationKo": "중국 호텔 프런트",
    "learningObjectiveKo": "Wi-Fi와 조식 시간 문의",
    "start": 550.413,
    "end": 652.684,
    "duration": 102.27,
    "label": "E06 · 호텔 방 문의",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "와이파이 있어요?", "target": "有Wi-Fi吗？", "pron": "요우 와이파이 마?", "start": 572.851, "end": 587.471 },
      { "line": "L02", "speaker": "reception", "ko": "네, 있어요.", "target": "有。", "pron": "요우.", "start": 587.471, "end": 601.547 },
      { "line": "L03", "speaker": "traveler", "ko": "아침은 몇 시예요?", "target": "早餐几点开始？", "pron": "자오찬 지디엔 카이스?", "start": 601.547, "end": 617.302 },
      { "line": "L04", "speaker": "reception", "ko": "일곱 시부터예요.", "target": "七点开始。", "pron": "치디엔 카이스.", "start": 617.302, "end": 631.564 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.81, "duration": 6.81, "allVideoStart": 550.413, "allVideoEnd": 557.224 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.81, "end": 18.259, "duration": 11.449, "allVideoStart": 557.224, "allVideoEnd": 568.673 },
      "teach": { "label": "한 줄씩 학습", "start": 18.259, "end": 81.151, "duration": 62.892, "allVideoStart": 568.673, "allVideoEnd": 631.564 },
      "challenge": { "label": "자막 없이 도전", "start": 81.151, "end": 90.984, "duration": 9.833, "allVideoStart": 631.564, "allVideoEnd": 641.398 },
      "again": { "label": "자연 속도 복습", "start": 90.984, "end": 102.27, "duration": 11.286, "allVideoStart": 641.398, "allVideoEnd": 652.684 }
    }
  },
  {
    "episodeId": "E07",
    "titleKo": "아침식사 주문",
    "locationKo": "중국 카페/아침식당",
    "learningObjectiveKo": "간단한 아침과 커피 주문",
    "start": 652.684,
    "end": 762.016,
    "duration": 109.333,
    "label": "E07 · 아침식사 주문",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "이거 하나 주세요.", "target": "请给我一个这个。", "pron": "칭 게이 워 이 거 저거.", "start": 676.701, "end": 691.901 },
      { "line": "L02", "speaker": "server", "ko": "커피도 드실래요?", "target": "还要喝咖啡吗？", "pron": "하이 야오 허 카페이 마?", "start": 691.901, "end": 706.325 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 아이스커피 한 잔 주세요.", "target": "要，请给我一杯冰咖啡。", "pron": "야오, 칭 게이 워 이 베이 빙카페이.", "start": 706.325, "end": 724.46 },
      { "line": "L04", "speaker": "server", "ko": "잠시 기다려 주세요.", "target": "请稍等。", "pron": "칭 샤오 덩.", "start": 724.46, "end": 738.896 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.391, "duration": 7.391, "allVideoStart": 652.684, "allVideoEnd": 660.074 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.391, "end": 19.84, "duration": 12.449, "allVideoStart": 660.074, "allVideoEnd": 672.524 },
      "teach": { "label": "한 줄씩 학습", "start": 19.84, "end": 86.212, "duration": 66.372, "allVideoStart": 672.524, "allVideoEnd": 738.896 },
      "challenge": { "label": "자막 없이 도전", "start": 86.212, "end": 97.046, "duration": 10.834, "allVideoStart": 738.896, "allVideoEnd": 749.73 },
      "again": { "label": "자연 속도 복습", "start": 97.046, "end": 109.333, "duration": 12.287, "allVideoStart": 749.73, "allVideoEnd": 762.016 }
    }
  },
  {
    "episodeId": "E08",
    "titleKo": "현지 식당 주문",
    "locationKo": "중국 현지 식당",
    "learningObjectiveKo": "추천 메뉴를 묻고 주문",
    "start": 762.016,
    "end": 868.349,
    "duration": 106.333,
    "label": "E08 · 현지 식당 주문",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "여기 뭐가 맛있어요?", "target": "这里什么好吃？", "pron": "저리 션머 하오츠?", "start": 784.96, "end": 800.313 },
      { "line": "L02", "speaker": "server", "ko": "북경오리가 정말 맛있어요.", "target": "北京烤鸭很好吃。", "pron": "베이징 카오야 헌 하오츠.", "start": 800.313, "end": 815.524 },
      { "line": "L03", "speaker": "traveler", "ko": "좋아요. 하나 주세요.", "target": "好，来一份。", "pron": "하오, 라이 이 펀.", "start": 815.524, "end": 830.664 },
      { "line": "L04", "speaker": "server", "ko": "네, 잠시 기다려 주세요.", "target": "好的，请稍等。", "pron": "하오 더, 칭 샤오 덩.", "start": 830.664, "end": 846.142 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.773, "duration": 6.773, "allVideoStart": 762.016, "allVideoEnd": 768.789 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.773, "end": 18.765, "duration": 11.992, "allVideoStart": 768.789, "allVideoEnd": 780.782 },
      "teach": { "label": "한 줄씩 학습", "start": 18.765, "end": 84.126, "duration": 65.361, "allVideoStart": 780.782, "allVideoEnd": 846.142 },
      "challenge": { "label": "자막 없이 도전", "start": 84.126, "end": 94.503, "duration": 10.377, "allVideoStart": 846.142, "allVideoEnd": 856.519 },
      "again": { "label": "자연 속도 복습", "start": 94.503, "end": 106.333, "duration": 11.83, "allVideoStart": 856.519, "allVideoEnd": 868.349 }
    }
  },
  {
    "episodeId": "E09",
    "titleKo": "주문 변경",
    "locationKo": "중국 식당",
    "learningObjectiveKo": "맵기나 요청사항 전달",
    "start": 868.349,
    "end": 971.684,
    "duration": 103.335,
    "label": "E09 · 주문 변경",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "너무 맵지 않게 해 주세요.", "target": "请不要太辣。", "pron": "칭 부야오 타이 라.", "start": 890.415, "end": 905.635 },
      { "line": "L02", "speaker": "server", "ko": "조금만 맵게요?", "target": "只要一点儿辣吗？", "pron": "즈 야오 이디얼 라 마?", "start": 905.635, "end": 919.692 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 그리고 물도 주세요.", "target": "对，还要一杯水。", "pron": "뚜이, 하이 야오 이 베이 슈이.", "start": 919.692, "end": 936.418 },
      { "line": "L04", "speaker": "server", "ko": "알겠습니다.", "target": "好的。", "pron": "하오 더.", "start": 936.418, "end": 950.231 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.272, "duration": 6.272, "allVideoStart": 868.349, "allVideoEnd": 874.621 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.272, "end": 17.888, "duration": 11.616, "allVideoStart": 874.621, "allVideoEnd": 886.237 },
      "teach": { "label": "한 줄씩 학습", "start": 17.888, "end": 81.882, "duration": 63.994, "allVideoStart": 886.237, "allVideoEnd": 950.231 },
      "challenge": { "label": "자막 없이 도전", "start": 81.882, "end": 91.882, "duration": 10.0, "allVideoStart": 950.231, "allVideoEnd": 960.231 },
      "again": { "label": "자연 속도 복습", "start": 91.882, "end": 103.335, "duration": 11.453, "allVideoStart": 960.231, "allVideoEnd": 971.684 }
    }
  },
  {
    "episodeId": "E10",
    "titleKo": "계산하기",
    "locationKo": "중국 식당 계산대",
    "learningObjectiveKo": "가격과 결제수단 확인",
    "start": 971.684,
    "end": 1069.892,
    "duration": 98.208,
    "label": "E10 · 계산하기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "얼마예요?", "target": "多少钱？", "pron": "두어샤오 치엔?", "start": 993.27, "end": 1006.943 },
      { "line": "L02", "speaker": "cashier", "ko": "팔십 위안이에요.", "target": "八十块钱。", "pron": "바스 쿠아이 치엔.", "start": 1006.943, "end": 1021.146 },
      { "line": "L03", "speaker": "traveler", "ko": "카드 사용할 수 있어요?", "target": "可以用卡吗？", "pron": "커이 용 카 마?", "start": 1021.146, "end": 1036.067 },
      { "line": "L04", "speaker": "cashier", "ko": "네, 됩니다.", "target": "可以。", "pron": "커이.", "start": 1036.067, "end": 1050.019 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.581, "duration": 6.581, "allVideoStart": 971.684, "allVideoEnd": 978.266 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.581, "end": 17.407, "duration": 10.826, "allVideoStart": 978.266, "allVideoEnd": 989.091 },
      "teach": { "label": "한 줄씩 학습", "start": 17.407, "end": 78.335, "duration": 60.928, "allVideoStart": 989.091, "allVideoEnd": 1050.019 },
      "challenge": { "label": "자막 없이 도전", "start": 78.335, "end": 87.545, "duration": 9.21, "allVideoStart": 1050.019, "allVideoEnd": 1059.229 },
      "again": { "label": "자연 속도 복습", "start": 87.545, "end": 98.208, "duration": 10.663, "allVideoStart": 1059.229, "allVideoEnd": 1069.892 }
    }
  },
  {
    "episodeId": "E11",
    "titleKo": "길 묻기",
    "locationKo": "중국 도심 거리",
    "learningObjectiveKo": "시장/목적지 위치 문의",
    "start": 1069.892,
    "end": 1170.099,
    "duration": 100.208,
    "label": "E11 · 길 묻기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "시장은 어디예요?", "target": "市场在哪儿？", "pron": "스창 자이 날?", "start": 1091.399, "end": 1106.236 },
      { "line": "L02", "speaker": "local", "ko": "여기서 곧장 가세요.", "target": "从这里一直走。", "pron": "총 저리 이즈 저우.", "start": 1106.236, "end": 1121.103 },
      { "line": "L03", "speaker": "traveler", "ko": "멀어요?", "target": "远吗？", "pron": "위안 마?", "start": 1121.103, "end": 1134.609 },
      { "line": "L04", "speaker": "local", "ko": "아니요, 아주 가까워요.", "target": "不远，很近。", "pron": "부 위안, 헌 진.", "start": 1134.609, "end": 1149.566 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.174, "duration": 6.174, "allVideoStart": 1069.892, "allVideoEnd": 1076.065 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.174, "end": 17.33, "duration": 11.156, "allVideoStart": 1076.065, "allVideoEnd": 1087.221 },
      "teach": { "label": "한 줄씩 학습", "start": 17.33, "end": 79.674, "duration": 62.345, "allVideoStart": 1087.221, "allVideoEnd": 1149.566 },
      "challenge": { "label": "자막 없이 도전", "start": 79.674, "end": 89.215, "duration": 9.541, "allVideoStart": 1149.566, "allVideoEnd": 1159.107 },
      "again": { "label": "자연 속도 복습", "start": 89.215, "end": 100.208, "duration": 10.992, "allVideoStart": 1159.107, "allVideoEnd": 1170.099 }
    }
  },
  {
    "episodeId": "E12",
    "titleKo": "대중교통 이용",
    "locationKo": "중국 버스/지하철역",
    "learningObjectiveKo": "시내 교통편 확인",
    "start": 1170.099,
    "end": 1278.099,
    "duration": 107.999,
    "label": "E12 · 대중교통 이용",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "시내로 가는 버스가 있어요?", "target": "有去市中心的公交车吗？", "pron": "요우 취 스중신 더 궁자오처 마?", "start": 1193.562, "end": 1210.908 },
      { "line": "L02", "speaker": "local", "ko": "네, 저쪽에 있어요.", "target": "有，在那边。", "pron": "요우, 자이 나비엔.", "start": 1210.908, "end": 1225.665 },
      { "line": "L03", "speaker": "traveler", "ko": "이 버스 맞아요?", "target": "是这辆公交车吗？", "pron": "스 저 리앙 궁자오처 마?", "start": 1225.665, "end": 1241.053 },
      { "line": "L04", "speaker": "local", "ko": "네, 맞아요.", "target": "对。", "pron": "뚜이.", "start": 1241.053, "end": 1255.062 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.878, "duration": 6.878, "allVideoStart": 1170.099, "allVideoEnd": 1176.978 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.878, "end": 19.286, "duration": 12.408, "allVideoStart": 1176.978, "allVideoEnd": 1189.386 },
      "teach": { "label": "한 줄씩 학습", "start": 19.286, "end": 84.962, "duration": 65.676, "allVideoStart": 1189.386, "allVideoEnd": 1255.062 },
      "challenge": { "label": "자막 없이 도전", "start": 84.962, "end": 95.755, "duration": 10.793, "allVideoStart": 1255.062, "allVideoEnd": 1265.854 },
      "again": { "label": "자연 속도 복습", "start": 95.755, "end": 107.999, "duration": 12.245, "allVideoStart": 1265.854, "allVideoEnd": 1278.099 }
    }
  },
  {
    "episodeId": "E13",
    "titleKo": "표 사기",
    "locationKo": "중국 역 매표소",
    "learningObjectiveKo": "표 한 장 구매",
    "start": 1278.099,
    "end": 1381.64,
    "duration": 103.541,
    "label": "E13 · 표 사기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "여기까지 표 한 장 주세요.", "target": "请给我一张到这里的票。", "pron": "칭 게이 워 이 장 따오 저리 더 피아오.", "start": 1299.591, "end": 1316.318 },
      { "line": "L02", "speaker": "clerk", "ko": "오늘 가세요?", "target": "今天去吗？", "pron": "진티엔 취 마?", "start": 1316.318, "end": 1330.123 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 지금 가요.", "target": "对，现在去。", "pron": "뚜이, 시엔자이 취.", "start": 1330.123, "end": 1345.518 },
      { "line": "L04", "speaker": "clerk", "ko": "여기 표입니다.", "target": "这是您的票。", "pron": "저 스 닌 더 피아오.", "start": 1345.518, "end": 1359.517 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 5.363, "duration": 5.363, "allVideoStart": 1278.099, "allVideoEnd": 1283.462 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 5.363, "end": 17.314, "duration": 11.951, "allVideoStart": 1283.462, "allVideoEnd": 1295.413 },
      "teach": { "label": "한 줄씩 학습", "start": 17.314, "end": 81.418, "duration": 64.104, "allVideoStart": 1295.413, "allVideoEnd": 1359.517 },
      "challenge": { "label": "자막 없이 도전", "start": 81.418, "end": 91.753, "duration": 10.335, "allVideoStart": 1359.517, "allVideoEnd": 1369.852 },
      "again": { "label": "자연 속도 복습", "start": 91.753, "end": 103.541, "duration": 11.788, "allVideoStart": 1369.852, "allVideoEnd": 1381.64 }
    }
  },
  {
    "episodeId": "E14",
    "titleKo": "길을 잃음",
    "locationKo": "중국 거리/역",
    "learningObjectiveKo": "호텔 위치 도움 요청",
    "start": 1381.64,
    "end": 1490.109,
    "duration": 108.469,
    "label": "E14 · 길을 잃음",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "죄송합니다. 길을 모르겠어요.", "target": "对不起，我不知道路。", "pron": "뚜이부치, 워 부 즈다오 루.", "start": 1404.401, "end": 1422.925 },
      { "line": "L02", "speaker": "local", "ko": "어디 가세요?", "target": "您去哪儿？", "pron": "닌 취 날?", "start": 1422.925, "end": 1436.709 },
      { "line": "L03", "speaker": "traveler", "ko": "이 호텔을 찾고 있어요.", "target": "我在找这家酒店。", "pron": "워 자이 자오 저 지아 지우디엔.", "start": 1436.709, "end": 1452.449 },
      { "line": "L04", "speaker": "local", "ko": "제가 도와드릴게요.", "target": "我帮您。", "pron": "워 방 닌.", "start": 1452.449, "end": 1466.739 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.009, "duration": 6.009, "allVideoStart": 1381.64, "allVideoEnd": 1387.649 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.009, "end": 18.583, "duration": 12.574, "allVideoStart": 1387.649, "allVideoEnd": 1400.223 },
      "teach": { "label": "한 줄씩 학습", "start": 18.583, "end": 85.1, "duration": 66.516, "allVideoStart": 1400.223, "allVideoEnd": 1466.739 },
      "challenge": { "label": "자막 없이 도전", "start": 85.1, "end": 96.058, "duration": 10.958, "allVideoStart": 1466.739, "allVideoEnd": 1477.698 },
      "again": { "label": "자연 속도 복습", "start": 96.058, "end": 108.469, "duration": 12.411, "allVideoStart": 1477.698, "allVideoEnd": 1490.109 }
    }
  },
  {
    "episodeId": "E15",
    "titleKo": "가격 묻기",
    "locationKo": "중국 시장/상점",
    "learningObjectiveKo": "가격 비교",
    "start": 1490.109,
    "end": 1588.484,
    "duration": 98.374,
    "label": "E15 · 가격 묻기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "이거 얼마예요?", "target": "这个多少钱？", "pron": "저거 두어샤오 치엔?", "start": 1510.723, "end": 1525.594 },
      { "line": "L02", "speaker": "seller", "ko": "삼십 위안이에요.", "target": "三十块钱。", "pron": "산스 쿠아이 치엔.", "start": 1525.594, "end": 1539.82 },
      { "line": "L03", "speaker": "traveler", "ko": "조금 비싸네요.", "target": "有点儿贵。", "pron": "요우디얼 구이.", "start": 1539.82, "end": 1554.108 },
      { "line": "L04", "speaker": "seller", "ko": "이게 조금 더 싸요.", "target": "这个便宜一点儿。", "pron": "저거 피엔이 이디얼.", "start": 1554.108, "end": 1568.364 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 5.487, "duration": 5.487, "allVideoStart": 1490.109, "allVideoEnd": 1495.596 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 5.487, "end": 16.436, "duration": 10.949, "allVideoStart": 1495.596, "allVideoEnd": 1506.545 },
      "teach": { "label": "한 줄씩 학습", "start": 16.436, "end": 78.255, "duration": 61.819, "allVideoStart": 1506.545, "allVideoEnd": 1568.364 },
      "challenge": { "label": "자막 없이 도전", "start": 78.255, "end": 87.588, "duration": 9.333, "allVideoStart": 1568.364, "allVideoEnd": 1577.698 },
      "again": { "label": "자연 속도 복습", "start": 87.588, "end": 98.374, "duration": 10.786, "allVideoStart": 1577.698, "allVideoEnd": 1588.484 }
    }
  },
  {
    "episodeId": "E16",
    "titleKo": "크기/색상 바꾸기",
    "locationKo": "중국 의류점",
    "learningObjectiveKo": "다른 크기로 교환",
    "start": 1588.484,
    "end": 1699.316,
    "duration": 110.833,
    "label": "E16 · 크기/색상 바꾸기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "이 옷 조금 커요.", "target": "这件衣服有点儿大。", "pron": "저 지엔 이푸 요우디얼 따.", "start": 1611.901, "end": 1627.338 },
      { "line": "L02", "speaker": "clerk", "ko": "작은 사이즈 원하세요?", "target": "您想要小一点儿的吗？", "pron": "닌 시앙야오 샤오 이디얼 더 마?", "start": 1627.338, "end": 1642.556 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 작은 걸로 바꿔 주세요.", "target": "对，请换一个小一点儿的。", "pron": "뚜이, 칭 후안 이 거 샤오 이디얼 더.", "start": 1642.556, "end": 1660.051 },
      { "line": "L04", "speaker": "clerk", "ko": "네, 잠시 기다려 주세요.", "target": "好的，请稍等。", "pron": "하오 더, 칭 샤오 덩.", "start": 1660.051, "end": 1675.527 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.456, "duration": 6.456, "allVideoStart": 1588.484, "allVideoEnd": 1594.939 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.456, "end": 19.24, "duration": 12.784, "allVideoStart": 1594.939, "allVideoEnd": 1607.723 },
      "teach": { "label": "한 줄씩 학습", "start": 19.24, "end": 87.044, "duration": 67.804, "allVideoStart": 1607.723, "allVideoEnd": 1675.527 },
      "challenge": { "label": "자막 없이 도전", "start": 87.044, "end": 98.212, "duration": 11.168, "allVideoStart": 1675.527, "allVideoEnd": 1686.696 },
      "again": { "label": "자연 속도 복습", "start": 98.212, "end": 110.833, "duration": 12.621, "allVideoStart": 1686.696, "allVideoEnd": 1699.316 }
    }
  },
  {
    "episodeId": "E17",
    "titleKo": "기념품 사기",
    "locationKo": "중국 기념품점",
    "learningObjectiveKo": "선물용 물건 구매",
    "start": 1699.316,
    "end": 1812.066,
    "duration": 112.749,
    "label": "E17 · 기념품 사기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "이거 좋아요. 두 개 살게요.", "target": "我喜欢这个。我要买两个。", "pron": "워 시환 저거. 워 야오 마이 리앙 거.", "start": 1723.214, "end": 1742.281 },
      { "line": "L02", "speaker": "seller", "ko": "선물이에요?", "target": "是礼物吗？", "pron": "스 리우 마?", "start": 1742.281, "end": 1756.087 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 한국에 가져갈 거예요.", "target": "对，我要带回韩国。", "pron": "뚜이, 워 야오 다이 후이 한궈.", "start": 1756.087, "end": 1773.244 },
      { "line": "L04", "speaker": "seller", "ko": "감사합니다.", "target": "谢谢。", "pron": "시에시에.", "start": 1773.244, "end": 1787.11 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.353, "duration": 6.353, "allVideoStart": 1699.316, "allVideoEnd": 1705.669 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.353, "end": 19.72, "duration": 13.367, "allVideoStart": 1705.669, "allVideoEnd": 1719.036 },
      "teach": { "label": "한 줄씩 학습", "start": 19.72, "end": 87.794, "duration": 68.074, "allVideoStart": 1719.036, "allVideoEnd": 1787.11 },
      "challenge": { "label": "자막 없이 도전", "start": 87.794, "end": 99.545, "duration": 11.751, "allVideoStart": 1787.11, "allVideoEnd": 1798.862 },
      "again": { "label": "자연 속도 복습", "start": 99.545, "end": 112.749, "duration": 13.204, "allVideoStart": 1798.862, "allVideoEnd": 1812.066 }
    }
  },
  {
    "episodeId": "E18",
    "titleKo": "현금/카드 결제",
    "locationKo": "중국 상점 계산대",
    "learningObjectiveKo": "결제수단 확인",
    "start": 1812.066,
    "end": 1916.398,
    "duration": 104.333,
    "label": "E18 · 현금/카드 결제",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "현금이나 카드 돼요?", "target": "可以用现金或者卡吗？", "pron": "커이 용 시엔진 후어저 카 마?", "start": 1834.794, "end": 1851.402 },
      { "line": "L02", "speaker": "cashier", "ko": "둘 다 됩니다.", "target": "都可以。", "pron": "도우 커이.", "start": 1851.402, "end": 1865.25 },
      { "line": "L03", "speaker": "traveler", "ko": "그럼 카드로 할게요.", "target": "那我用卡。", "pron": "나 워 용 카.", "start": 1865.25, "end": 1879.807 },
      { "line": "L04", "speaker": "cashier", "ko": "네, 감사합니다.", "target": "好的，谢谢。", "pron": "하오 더, 시에시에.", "start": 1879.807, "end": 1894.447 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.687, "duration": 6.687, "allVideoStart": 1812.066, "allVideoEnd": 1818.752 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.687, "end": 18.552, "duration": 11.865, "allVideoStart": 1818.752, "allVideoEnd": 1830.617 },
      "teach": { "label": "한 줄씩 학습", "start": 18.552, "end": 82.381, "duration": 63.829, "allVideoStart": 1830.617, "allVideoEnd": 1894.447 },
      "challenge": { "label": "자막 없이 도전", "start": 82.381, "end": 92.631, "duration": 10.25, "allVideoStart": 1894.447, "allVideoEnd": 1904.696 },
      "again": { "label": "자연 속도 복습", "start": 92.631, "end": 104.333, "duration": 11.702, "allVideoStart": 1904.696, "allVideoEnd": 1916.398 }
    }
  },
  {
    "episodeId": "E19",
    "titleKo": "현지인과 인사",
    "locationKo": "중국 카페/광장",
    "learningObjectiveKo": "이름과 출신 소개",
    "start": 1916.398,
    "end": 2033.273,
    "duration": 116.874,
    "label": "E19 · 현지인과 인사",
    "lines": [
      { "line": "L01", "speaker": "local", "ko": "안녕하세요. 이름이 뭐예요?", "target": "您好，您叫什么名字？", "pron": "닌하오, 닌 지아오 션머 밍쯔?", "start": 1940.831, "end": 1957.196 },
      { "line": "L02", "speaker": "traveler", "ko": "제 이름은 원호예요. 한국에서 왔어요.", "target": "我叫Won Ho。我从韩国来。", "pron": "워 지아오 원호. 워 총 한궈 라이.", "start": 1957.196, "end": 1977.09 },
      { "line": "L03", "speaker": "local", "ko": "중국 좋아하세요?", "target": "您喜欢中国吗？", "pron": "닌 시환 중궈 마?", "start": 1977.09, "end": 1991.482 },
      { "line": "L04", "speaker": "traveler", "ko": "네, 정말 좋아해요.", "target": "喜欢，我很喜欢。", "pron": "시환, 워 헌 시환.", "start": 1991.482, "end": 2007.486 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.472, "duration": 6.472, "allVideoStart": 1916.398, "allVideoEnd": 1922.87 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.472, "end": 20.255, "duration": 13.783, "allVideoStart": 1922.87, "allVideoEnd": 1936.653 },
      "teach": { "label": "한 줄씩 학습", "start": 20.255, "end": 91.088, "duration": 70.833, "allVideoStart": 1936.653, "allVideoEnd": 2007.486 },
      "challenge": { "label": "자막 없이 도전", "start": 91.088, "end": 103.255, "duration": 12.167, "allVideoStart": 2007.486, "allVideoEnd": 2019.653 },
      "again": { "label": "자연 속도 복습", "start": 103.255, "end": 116.874, "duration": 13.619, "allVideoStart": 2019.653, "allVideoEnd": 2033.273 }
    }
  },
  {
    "episodeId": "E20",
    "titleKo": "여행 이야기",
    "locationKo": "중국 카페/공원",
    "learningObjectiveKo": "오늘과 내일 계획 이야기",
    "start": 2033.273,
    "end": 2136.147,
    "duration": 102.874,
    "label": "E20 · 여행 이야기",
    "lines": [
      { "line": "L01", "speaker": "local", "ko": "오늘 어디 가요?", "target": "今天去哪儿？", "pron": "진티엔 취 날?", "start": 2055.492, "end": 2069.576 },
      { "line": "L02", "speaker": "traveler", "ko": "오늘 시장에 가요.", "target": "今天我去市场。", "pron": "진티엔 워 취 스창.", "start": 2069.576, "end": 2084.772 },
      { "line": "L03", "speaker": "local", "ko": "내일은요?", "target": "明天呢？", "pron": "밍티엔 너?", "start": 2084.772, "end": 2098.489 },
      { "line": "L04", "speaker": "traveler", "ko": "내일은 강을 보러 가고 싶어요.", "target": "明天我想去看河。", "pron": "밍티엔 워 시앙 취 칸 허.", "start": 2098.489, "end": 2114.858 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.508, "duration": 6.508, "allVideoStart": 2033.273, "allVideoEnd": 2039.781 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.508, "end": 18.042, "duration": 11.534, "allVideoStart": 2039.781, "allVideoEnd": 2051.315 },
      "teach": { "label": "한 줄씩 학습", "start": 18.042, "end": 81.585, "duration": 63.543, "allVideoStart": 2051.315, "allVideoEnd": 2114.858 },
      "challenge": { "label": "자막 없이 도전", "start": 81.585, "end": 91.504, "duration": 9.919, "allVideoStart": 2114.858, "allVideoEnd": 2124.776 },
      "again": { "label": "자연 속도 복습", "start": 91.504, "end": 102.874, "duration": 11.37, "allVideoStart": 2124.776, "allVideoEnd": 2136.147 }
    }
  },
  {
    "episodeId": "E21",
    "titleKo": "사진 부탁",
    "locationKo": "중국 관광지",
    "learningObjectiveKo": "사진 촬영 부탁",
    "start": 2136.147,
    "end": 2241.605,
    "duration": 105.458,
    "label": "E21 · 사진 부탁",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "사진 하나 찍어 주세요.", "target": "请帮我拍一张照片。", "pron": "칭 방 워 파이 이 장 자오피엔.", "start": 2158.358, "end": 2174.343 },
      { "line": "L02", "speaker": "local", "ko": "네, 여기 서세요.", "target": "好的，请站在这里。", "pron": "하오 더, 칭 잔 자이 저리.", "start": 2174.343, "end": 2190.074 },
      { "line": "L03", "speaker": "traveler", "ko": "감사합니다.", "target": "谢谢。", "pron": "시에시에.", "start": 2190.074, "end": 2204.018 },
      { "line": "L04", "speaker": "local", "ko": "사진 잘 나왔어요.", "target": "照片拍得很好。", "pron": "자오피엔 파이 더 헌 하오.", "start": 2204.018, "end": 2219.154 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 5.92, "duration": 5.92, "allVideoStart": 2136.147, "allVideoEnd": 2142.066 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 5.92, "end": 18.034, "duration": 12.114, "allVideoStart": 2142.066, "allVideoEnd": 2154.181 },
      "teach": { "label": "한 줄씩 학습", "start": 18.034, "end": 83.007, "duration": 64.973, "allVideoStart": 2154.181, "allVideoEnd": 2219.154 },
      "challenge": { "label": "자막 없이 도전", "start": 83.007, "end": 93.506, "duration": 10.499, "allVideoStart": 2219.154, "allVideoEnd": 2229.653 },
      "again": { "label": "자연 속도 복습", "start": 93.506, "end": 105.458, "duration": 11.952, "allVideoStart": 2229.653, "allVideoEnd": 2241.605 }
    }
  },
  {
    "episodeId": "E22",
    "titleKo": "관광지 입장",
    "locationKo": "중국 관광지 매표소",
    "learningObjectiveKo": "운영시간과 입장료 확인",
    "start": 2241.605,
    "end": 2347.354,
    "duration": 105.749,
    "label": "E22 · 관광지 입장",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "여기 몇 시에 열어요?", "target": "这里几点开门？", "pron": "저리 지디엔 카이먼?", "start": 2264.999, "end": 2280.432 },
      { "line": "L02", "speaker": "staff", "ko": "아침 여덟 시에 열어요.", "target": "早上八点开门。", "pron": "자오상 바디엔 카이먼.", "start": 2280.432, "end": 2295.568 },
      { "line": "L03", "speaker": "traveler", "ko": "표 한 장 얼마예요?", "target": "一张票多少钱？", "pron": "이 장 피아오 두어샤오 치엔?", "start": 2295.568, "end": 2311.38 },
      { "line": "L04", "speaker": "staff", "ko": "사십 위안이에요.", "target": "四十块钱。", "pron": "쓰스 쿠아이 치엔.", "start": 2311.38, "end": 2325.564 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.432, "duration": 7.432, "allVideoStart": 2241.605, "allVideoEnd": 2249.036 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.432, "end": 19.216, "duration": 11.784, "allVideoStart": 2249.036, "allVideoEnd": 2260.82 },
      "teach": { "label": "한 줄씩 학습", "start": 19.216, "end": 83.96, "duration": 64.744, "allVideoStart": 2260.82, "allVideoEnd": 2325.564 },
      "challenge": { "label": "자막 없이 도전", "start": 83.96, "end": 94.128, "duration": 10.168, "allVideoStart": 2325.564, "allVideoEnd": 2335.733 },
      "again": { "label": "자연 속도 복습", "start": 94.128, "end": 105.749, "duration": 11.621, "allVideoStart": 2335.733, "allVideoEnd": 2347.354 }
    }
  },
  {
    "episodeId": "E23",
    "titleKo": "휴대폰/인터넷 문제",
    "locationKo": "중국 호텔/카페",
    "learningObjectiveKo": "스마트폰 연결 문제 도움 요청",
    "start": 2347.354,
    "end": 2451.853,
    "duration": 104.499,
    "label": "E23 · 휴대폰/인터넷 문제",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "제 전화가 안 돼요.", "target": "我的手机不能用了。", "pron": "워 더 쇼우지 부넝 용 러.", "start": 2370.97, "end": 2386.172 },
      { "line": "L02", "speaker": "staff", "ko": "인터넷이 안 돼요?", "target": "网络不能用吗？", "pron": "왕루오 부넝 용 마?", "start": 2386.172, "end": 2400.367 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 좀 도와주세요.", "target": "对，请帮帮我。", "pron": "뚜이, 칭 방방 워.", "start": 2400.367, "end": 2416.502 },
      { "line": "L04", "speaker": "staff", "ko": "제가 볼게요.", "target": "我看看。", "pron": "워 칸칸.", "start": 2416.502, "end": 2430.398 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.82, "duration": 7.82, "allVideoStart": 2347.354, "allVideoEnd": 2355.174 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.82, "end": 19.437, "duration": 11.617, "allVideoStart": 2355.174, "allVideoEnd": 2366.791 },
      "teach": { "label": "한 줄씩 학습", "start": 19.437, "end": 83.044, "duration": 63.607, "allVideoStart": 2366.791, "allVideoEnd": 2430.398 },
      "challenge": { "label": "자막 없이 도전", "start": 83.044, "end": 93.045, "duration": 10.001, "allVideoStart": 2430.398, "allVideoEnd": 2440.399 },
      "again": { "label": "자연 속도 복습", "start": 93.045, "end": 104.499, "duration": 11.454, "allVideoStart": 2440.399, "allVideoEnd": 2451.853 }
    }
  },
  {
    "episodeId": "E24",
    "titleKo": "약국 가기",
    "locationKo": "중국 약국",
    "learningObjectiveKo": "복통과 약 문의",
    "start": 2451.853,
    "end": 2559.355,
    "duration": 107.501,
    "label": "E24 · 약국 가기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "배가 아파요.", "target": "我肚子疼。", "pron": "워 두쯔 텅.", "start": 2474.222, "end": 2488.063 },
      { "line": "L02", "speaker": "pharmacist", "ko": "많이 아파요?", "target": "很疼吗？", "pron": "헌 텅 마?", "start": 2488.063, "end": 2501.982 },
      { "line": "L03", "speaker": "traveler", "ko": "조금 아파요. 약이 필요해요.", "target": "有点儿疼。我需要药。", "pron": "요우디얼 텅. 워 쉬야오 야오.", "start": 2501.982, "end": 2520.336 },
      { "line": "L04", "speaker": "pharmacist", "ko": "네, 이 약 드세요.", "target": "好的，请吃这个药。", "pron": "하오 더, 칭 치 저거 야오.", "start": 2520.336, "end": 2535.82 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 5.537, "duration": 5.537, "allVideoStart": 2451.853, "allVideoEnd": 2457.39 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 5.537, "end": 18.193, "duration": 12.656, "allVideoStart": 2457.39, "allVideoEnd": 2470.046 },
      "teach": { "label": "한 줄씩 학습", "start": 18.193, "end": 83.967, "duration": 65.774, "allVideoStart": 2470.046, "allVideoEnd": 2535.82 },
      "challenge": { "label": "자막 없이 도전", "start": 83.967, "end": 95.008, "duration": 11.041, "allVideoStart": 2535.82, "allVideoEnd": 2546.861 },
      "again": { "label": "자연 속도 복습", "start": 95.008, "end": 107.501, "duration": 12.493, "allVideoStart": 2546.861, "allVideoEnd": 2559.355 }
    }
  },
  {
    "episodeId": "E25",
    "titleKo": "물건 분실",
    "locationKo": "중국 역/안내소",
    "learningObjectiveKo": "분실물 도움 요청",
    "start": 2559.355,
    "end": 2671.062,
    "duration": 111.708,
    "label": "E25 · 물건 분실",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "가방을 잃어버렸어요.", "target": "我的包丢了。", "pron": "워 더 바오 디우 러.", "start": 2582.692, "end": 2597.732 },
      { "line": "L02", "speaker": "staff", "ko": "어디에서 잃어버렸어요?", "target": "在哪儿丢的？", "pron": "자이 날 디우 더?", "start": 2597.732, "end": 2612.349 },
      { "line": "L03", "speaker": "traveler", "ko": "역에서요. 찾는 것 좀 도와주세요.", "target": "在车站。请帮我找一下。", "pron": "자이 처잔. 칭 방 워 자오 이샤.", "start": 2612.349, "end": 2631.778 },
      { "line": "L04", "speaker": "staff", "ko": "네, 같이 찾아봐요.", "target": "好，我们一起找。", "pron": "하오, 워먼 이치 자오.", "start": 2631.778, "end": 2647.19 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.334, "duration": 6.334, "allVideoStart": 2559.355, "allVideoEnd": 2565.689 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.334, "end": 19.159, "duration": 12.825, "allVideoStart": 2565.689, "allVideoEnd": 2578.514 },
      "teach": { "label": "한 줄씩 학습", "start": 19.159, "end": 87.835, "duration": 68.676, "allVideoStart": 2578.514, "allVideoEnd": 2647.19 },
      "challenge": { "label": "자막 없이 도전", "start": 87.835, "end": 99.045, "duration": 11.21, "allVideoStart": 2647.19, "allVideoEnd": 2658.4 },
      "again": { "label": "자연 속도 복습", "start": 99.045, "end": 111.708, "duration": 12.663, "allVideoStart": 2658.4, "allVideoEnd": 2671.062 }
    }
  },
  {
    "episodeId": "E26",
    "titleKo": "호텔 방 문제",
    "locationKo": "중국 호텔",
    "learningObjectiveKo": "에어컨 고장 신고",
    "start": 2671.062,
    "end": 2773.187,
    "duration": 102.124,
    "label": "E26 · 호텔 방 문제",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "방에 문제가 있어요.", "target": "房间有问题。", "pron": "팡지엔 요우 원티.", "start": 2692.697, "end": 2707.699 },
      { "line": "L02", "speaker": "reception", "ko": "무슨 문제예요?", "target": "有什么问题？", "pron": "요우 션머 원티?", "start": 2707.699, "end": 2721.86 },
      { "line": "L03", "speaker": "traveler", "ko": "에어컨이 안 돼요.", "target": "空调不能用。", "pron": "콩티아오 부넝 용.", "start": 2721.86, "end": 2736.682 },
      { "line": "L04", "speaker": "reception", "ko": "직원을 보내겠습니다.", "target": "我叫工作人员过去。", "pron": "워 지아오 궁쭤런위안 궈취.", "start": 2736.682, "end": 2751.902 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 5.926, "duration": 5.926, "allVideoStart": 2671.062, "allVideoEnd": 2676.988 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 5.926, "end": 17.457, "duration": 11.531, "allVideoStart": 2676.988, "allVideoEnd": 2688.519 },
      "teach": { "label": "한 줄씩 학습", "start": 17.457, "end": 80.84, "duration": 63.383, "allVideoStart": 2688.519, "allVideoEnd": 2751.902 },
      "challenge": { "label": "자막 없이 도전", "start": 80.84, "end": 90.756, "duration": 9.916, "allVideoStart": 2751.902, "allVideoEnd": 2761.818 },
      "again": { "label": "자연 속도 복습", "start": 90.756, "end": 102.124, "duration": 11.368, "allVideoStart": 2761.818, "allVideoEnd": 2773.187 }
    }
  },
  {
    "episodeId": "E27",
    "titleKo": "마지막 날 추천 받기",
    "locationKo": "중국 호텔/카페",
    "learningObjectiveKo": "가까운 추천 장소 묻기",
    "start": 2773.187,
    "end": 2878.311,
    "duration": 105.125,
    "label": "E27 · 마지막 날 추천 받기",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "오늘 어디 가면 좋아요?", "target": "今天去哪儿比较好？", "pron": "진티엔 취 날 비지아오 하오?", "start": 2796.265, "end": 2811.753 },
      { "line": "L02", "speaker": "local", "ko": "가까운 시장이 좋아요.", "target": "附近的市场不错。", "pron": "푸진 더 스창 부추오.", "start": 2811.753, "end": 2827.072 },
      { "line": "L03", "speaker": "traveler", "ko": "걸어갈 수 있어요?", "target": "可以走路去吗？", "pron": "커이 저우루 취 마?", "start": 2827.072, "end": 2841.81 },
      { "line": "L04", "speaker": "local", "ko": "네, 아주 가까워요.", "target": "可以，很近。", "pron": "커이, 헌 진.", "start": 2841.81, "end": 2856.612 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.162, "duration": 7.162, "allVideoStart": 2773.187, "allVideoEnd": 2780.349 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.162, "end": 18.901, "duration": 11.739, "allVideoStart": 2780.349, "allVideoEnd": 2792.088 },
      "teach": { "label": "한 줄씩 학습", "start": 18.901, "end": 83.425, "duration": 64.524, "allVideoStart": 2792.088, "allVideoEnd": 2856.612 },
      "challenge": { "label": "자막 없이 도전", "start": 83.425, "end": 93.549, "duration": 10.124, "allVideoStart": 2856.612, "allVideoEnd": 2866.736 },
      "again": { "label": "자연 속도 복습", "start": 93.549, "end": 105.125, "duration": 11.576, "allVideoStart": 2866.736, "allVideoEnd": 2878.311 }
    }
  },
  {
    "episodeId": "E28",
    "titleKo": "마지막 현지 음식",
    "locationKo": "중국 대표 음식점",
    "learningObjectiveKo": "추천 음식 주문",
    "start": 2878.311,
    "end": 2987.352,
    "duration": 109.041,
    "label": "E28 · 마지막 현지 음식",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "현지 음식 뭐가 맛있어요?", "target": "当地什么菜好吃？", "pron": "당디 션머 차이 하오츠?", "start": 2901.463, "end": 2917.781 },
      { "line": "L02", "speaker": "server", "ko": "북경오리가 정말 맛있어요.", "target": "北京烤鸭真的很好吃。", "pron": "베이징 카오야 전더 헌 하오츠.", "start": 2917.781, "end": 2934.652 },
      { "line": "L03", "speaker": "traveler", "ko": "그럼 하나 주세요.", "target": "那来一份吧。", "pron": "나 라이 이 펀 바.", "start": 2934.652, "end": 2949.31 },
      { "line": "L04", "speaker": "server", "ko": "네, 맛있게 드세요.", "target": "好的，请慢用。", "pron": "하오 더, 칭 만용.", "start": 2949.31, "end": 2964.317 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.567, "duration": 6.567, "allVideoStart": 2878.311, "allVideoEnd": 2884.878 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.567, "end": 18.974, "duration": 12.407, "allVideoStart": 2884.878, "allVideoEnd": 2897.285 },
      "teach": { "label": "한 줄씩 학습", "start": 18.974, "end": 86.005, "duration": 67.031, "allVideoStart": 2897.285, "allVideoEnd": 2964.317 },
      "challenge": { "label": "자막 없이 도전", "start": 86.005, "end": 96.797, "duration": 10.792, "allVideoStart": 2964.317, "allVideoEnd": 2975.108 },
      "again": { "label": "자연 속도 복습", "start": 96.797, "end": 109.041, "duration": 12.244, "allVideoStart": 2975.108, "allVideoEnd": 2987.352 }
    }
  },
  {
    "episodeId": "E29",
    "titleKo": "호텔 체크아웃",
    "locationKo": "중국 호텔 프런트",
    "learningObjectiveKo": "체크아웃과 공항 택시 요청",
    "start": 2987.352,
    "end": 3098.393,
    "duration": 111.041,
    "label": "E29 · 호텔 체크아웃",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "저 지금 체크아웃할게요.", "target": "我现在要退房。", "pron": "워 시엔자이 야오 투이팡.", "start": 3011.61, "end": 3027.417 },
      { "line": "L02", "speaker": "reception", "ko": "네. 공항 가세요?", "target": "好的。您去机场吗？", "pron": "하오 더. 닌 취 지창 마?", "start": 3027.417, "end": 3043.699 },
      { "line": "L03", "speaker": "traveler", "ko": "네, 택시가 필요해요.", "target": "对，我需要出租车。", "pron": "뚜이, 워 쉬야오 추주처.", "start": 3043.699, "end": 3060.254 },
      { "line": "L04", "speaker": "reception", "ko": "제가 불러드릴게요.", "target": "我帮您叫车。", "pron": "워 방 닌 지아오 처.", "start": 3060.254, "end": 3074.521 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 7.254, "duration": 7.254, "allVideoStart": 2987.352, "allVideoEnd": 2994.606 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 7.254, "end": 20.08, "duration": 12.826, "allVideoStart": 2994.606, "allVideoEnd": 3007.432 },
      "teach": { "label": "한 줄씩 학습", "start": 20.08, "end": 87.169, "duration": 67.089, "allVideoStart": 3007.432, "allVideoEnd": 3074.521 },
      "challenge": { "label": "자막 없이 도전", "start": 87.169, "end": 98.379, "duration": 11.21, "allVideoStart": 3074.521, "allVideoEnd": 3085.731 },
      "again": { "label": "자연 속도 복습", "start": 98.379, "end": 111.041, "duration": 12.662, "allVideoStart": 3085.731, "allVideoEnd": 3098.393 }
    }
  },
  {
    "episodeId": "E30",
    "titleKo": "귀국",
    "locationKo": "중국 공항 출국층",
    "learningObjectiveKo": "출국장 확인과 작별",
    "start": 3098.393,
    "end": 3205.861,
    "duration": 107.468,
    "label": "E30 · 귀국",
    "lines": [
      { "line": "L01", "speaker": "traveler", "ko": "출국장은 어디예요?", "target": "国际出发在哪儿？", "pron": "궈지 추파 자이 날?", "start": 3121.028, "end": 3136.41 },
      { "line": "L02", "speaker": "staff", "ko": "저쪽으로 가세요.", "target": "请往那边走。", "pron": "칭 왕 나비엔 저우.", "start": 3136.41, "end": 3150.557 },
      { "line": "L03", "speaker": "traveler", "ko": "감사합니다. 안녕히 계세요.", "target": "谢谢，再见。", "pron": "시에시에, 자이지엔.", "start": 3150.557, "end": 3166.791 },
      { "line": "L04", "speaker": "staff", "ko": "네, 좋은 여행 되세요.", "target": "好的，祝您一路平安。", "pron": "하오 더, 주 닌 이루 핑안.", "start": 3166.791, "end": 3183.159 }
    ],
    "sections": {
      "intro": { "label": "에피소드 소개", "start": 0.0, "end": 6.217, "duration": 6.217, "allVideoStart": 3098.393, "allVideoEnd": 3104.61 },
      "listen": { "label": "전체 대화 · 자연 속도", "start": 6.217, "end": 22.635, "duration": 16.418, "allVideoStart": 3104.61, "allVideoEnd": 3121.028 },
      "teach": { "label": "한 줄씩 학습", "start": 22.635, "end": 84.766, "duration": 62.131, "allVideoStart": 3121.028, "allVideoEnd": 3183.159 },
      "challenge": { "label": "자막 없이 도전", "start": 84.766, "end": 95.39, "duration": 10.624, "allVideoStart": 3183.159, "allVideoEnd": 3193.784 },
      "again": { "label": "자연 속도 복습", "start": 95.39, "end": 107.468, "duration": 12.078, "allVideoStart": 3193.784, "allVideoEnd": 3205.861 }
    }
  }
]

# 1. Write zh_travel_info.json
zh_info = {
  "courseId": "zh_travel",
  "name": "중국어 여행회화 300",
  "lang": "zh",
  "youtubeId": "JP3GTpbigr0",
  "episodeCount": 30,
  "unitCount": 120,
  "allVideoFile": "Travel300_zh_16x9.mp4",
  "allVideoDuration": 3205.861,
  "segmentKeys": [
    "teachKo",
    "teachTarget",
    "words",
    "slow",
    "repeat"
  ],
  "segmentGuide": {
    "teachKo": "한국어 대사 (의미 파악)",
    "teachTarget": "중국어 원어민 발음",
    "words": "핵심 단어 분석 & 뜻",
    "slow": "천천히 따라하기 (발음/성조)",
    "repeat": "실전 속도 쉐도잉 반복"
  },
  "sectionKeys": [
    "intro",
    "listen",
    "teach",
    "challenge",
    "again"
  ],
  "sectionGuide": {
    "intro": "에피소드 소개",
    "listen": "전체 대화 · 자연 속도",
    "teach": "한 줄씩 학습",
    "challenge": "자막 없이 도전",
    "again": "자연 속도 복습"
  }
}

os.makedirs("src/data", exist_ok=True)

with open("src/data/zh_travel_info.json", "w", encoding="utf-8") as f:
    json.dump(zh_info, f, ensure_ascii=False, indent=2)

# 2. Write zh_travel_episodes.json
episodes_clean = []
for ep in raw_episodes_data:
    ep_copy = {
        "episodeId": ep["episodeId"],
        "titleKo": ep["titleKo"],
        "locationKo": ep["locationKo"],
        "learningObjectiveKo": ep["learningObjectiveKo"],
        "label": ep["label"],
        "duration": ep["duration"],
        "allVideoStart": ep["start"],
        "allVideoEnd": ep["end"],
        "sections": ep["sections"]
    }
    episodes_clean.append(ep_copy)

with open("src/data/zh_travel_episodes.json", "w", encoding="utf-8") as f:
    json.dump(episodes_clean, f, ensure_ascii=False, indent=2)

# 3. Read raw_zh.ts to build zh_travel_vocab.json
with open("src/data/raw_zh.ts", "r", encoding="utf-8") as f:
    raw_content = f.read()

# Extract items from raw_zh.ts
# It contains items like {"word_id": 1, "korean": "...", "chinese": "...", "pronunciation": "...", "examples": [{"zh": "...", "kr": "..."}]}
matches = re.findall(r'\{\s*"word_id":\s*(\d+),\s*"korean":\s*"(.*?)",\s*"chinese":\s*"(.*?)",\s*"pronunciation":\s*"(.*?)",\s*"examples":\s*\[\{"zh":\s*"(.*?)",\s*"kr":\s*"(.*?)"\}\]\s*\}', raw_content)

vocab_list = []
for m in matches:
    wid = int(m[0])
    ko = m[1]
    zh = m[2]
    pron = m[3]
    ex_zh = m[4]
    ex_kr = m[5]
    ep_num = ((wid - 1) // 10) + 1
    ep_id = f"E{ep_num:02d}"
    vocab_list.append({
        "word_id": wid,
        "korean": ko,
        "target": zh,
        "chinese": zh,
        "pronunciation": pron,
        "category_id": ((wid - 1) // 30) + 1,
        "episodeId": ep_id,
        "ex": {
            "target": ex_zh,
            "zh": ex_zh,
            "kr": ex_kr
        }
    })

with open("src/data/zh_travel_vocab.json", "w", encoding="utf-8") as f:
    json.dump(vocab_list, f, ensure_ascii=False, indent=2)

# 4. Generate src/data/zhTravel300Builder.ts
raw_lines_all = []
for ep in raw_episodes_data:
    for line in ep["lines"]:
        raw_lines_all.append({
            "ep": ep["episodeId"],
            "line": line["line"],
            "speaker": line["speaker"],
            "ko": line["ko"],
            "target": line["target"],
            "pron": line["pron"],
            "start": line["start"],
            "end": line["end"]
        })

ts_builder_code = '''import { Unit, EpisodeInfo } from '../types';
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
const RAW_LINES: RawLineSpec[] = ''' + json.dumps(raw_lines_all, ensure_ascii=False, indent=2) + ''';

export function buildZhTravelUnits(): Unit[] {
  const episodesMap = new Map((zhTravelEpisodes as EpisodeInfo[]).map(e => [e.episodeId, e]));

  return RAW_LINES.map((spec, index) => {
    const ep = episodesMap.get(spec.ep);
    const unitId = `zh_${spec.ep}_${spec.line}`;
    const duration = Number((spec.end - spec.start).toFixed(3));
    const teachKoDur = Number((duration * 0.18).toFixed(3));
    const teachTargetDur = Number((duration * 0.15).toFixed(3));
    const wordsDur = Number((duration * 0.15).toFixed(3));
    const slowDur = Number((duration * 0.28).toFixed(3));
    const repeatDur = Number((duration - teachKoDur - teachTargetDur - wordsDur - slowDur).toFixed(3));

    const s1End = teachKoDur;
    const s2End = Number((s1End + teachTargetDur).toFixed(3));
    const s3End = Number((s2End + wordsDur).toFixed(3));
    const s4End = Number((s3End + slowDur).toFixed(3));

    return {
      unitId,
      wordId: index + 1,
      lineId: `${spec.ep}_${spec.line}`,
      episodeId: spec.ep,
      episodeTitle: ep?.titleKo || '',
      episodeLocation: ep?.locationKo || '',
      learningObjective: ep?.learningObjectiveKo || '',
      lineIndex: (index % 4) + 1,
      speaker: spec.speaker,
      target: spec.target,
      korean: spec.ko,
      pronunciation: spec.pron,
      videoFile: `${spec.ep}_16x9.mp4`,
      duration,
      allVideoStart: spec.start,
      allVideoEnd: spec.end,
      episodeStart: spec.start,
      episodeEnd: spec.end,
      segments: {
        teachKo: {
          start: 0,
          end: s1End,
          duration: teachKoDur,
          ttsLang: 'ko',
          text: spec.ko,
          label: '한국어 대사',
          allVideoStart: spec.start,
          allVideoEnd: Number((spec.start + s1End).toFixed(3))
        },
        teachTarget: {
          start: s1End,
          end: s2End,
          duration: teachTargetDur,
          ttsLang: 'zh',
          text: spec.target,
          label: '중국어 원어민 발음',
          allVideoStart: Number((spec.start + s1End).toFixed(3)),
          allVideoEnd: Number((spec.start + s2End).toFixed(3))
        },
        words: {
          start: s2End,
          end: s3End,
          duration: wordsDur,
          ttsLang: 'ko',
          text: `${spec.ko} (${spec.pron})`,
          label: '핵심 단어',
          allVideoStart: Number((spec.start + s2End).toFixed(3)),
          allVideoEnd: Number((spec.start + s3End).toFixed(3))
        },
        slow: {
          start: s3End,
          end: s4End,
          duration: slowDur,
          ttsLang: 'zh',
          text: spec.target,
          label: '천천히 따라하기',
          allVideoStart: Number((spec.start + s3End).toFixed(3)),
          allVideoEnd: Number((spec.start + s4End).toFixed(3))
        },
        repeat: {
          start: s4End,
          end: duration,
          duration: repeatDur,
          ttsLang: 'zh',
          text: spec.target,
          label: '실전 쉐도잉 반복',
          allVideoStart: Number((spec.start + s4End).toFixed(3)),
          allVideoEnd: spec.end
        }
      }
    };
  });
}

export { zhTravelInfo, zhTravelEpisodes, zhTravelVocab };
''';

with open("src/data/zhTravel300Builder.ts", "w", encoding="utf-8") as f:
    f.write(ts_builder_code)

print("All Chinese Travel 300 data generated successfully!")
