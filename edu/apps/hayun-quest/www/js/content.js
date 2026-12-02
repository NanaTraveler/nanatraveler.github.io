/* 하윤 공주 영어 퀘스트 · 커리큘럼 데이터
 * 업데이트 방법: README.md의 "콘텐츠 업데이트" 참고
 * - 주(week)를 추가하면 end 날짜도 함께 늘린다.
 * - 하루 형식: "노래키|단어;뜻,단어;뜻,단어;뜻|단어+1;뜻|문장;뜻|놀이 설명|알파벳(선택)"
 * - 단어는 그날 노래 영상에 나오는 말로 고른다.
 * - 수정 후 `node scripts/check-content.mjs` 로 검사한다.
 */
window.CONTENT = {
  version: '2026.12.1',
  start: '2026-11-30', // 1주차 월요일
  end: '2027-02-28',
  songs: {
    hskt: ['Head Shoulders Knees & Toes', 'https://www.youtube.com/watch?v=ZanHgPprl-0'],
    teddy: ['My Teddy Bear', 'https://www.youtube.com/watch?v=666UZRBO5q8'],
    thisway: ['This Is The Way', 'https://www.youtube.com/watch?v=pEx5entLOFQ'],
    bath: ['The Bath Song', 'https://www.youtube.com/watch?v=Pn9Eba87z2U'],
    shoes: ['Put On Your Shoes', 'https://www.youtube.com/watch?v=YaFSwBg1qvg'],
    broccoli: ['Do You Like Broccoli Ice Cream?', 'https://www.youtube.com/watch?v=frN3nvhIHUk'],
    cookie: ['Who Took The Cookie?', 'https://www.youtube.com/watch?v=mj6l_5vDEAY'],
    cookiefarm: ['Who Took The Cookie? (농장 동물)', 'https://www.youtube.com/watch?v=Vu0-98fgnRo'],
    hello: ['Hello!', 'https://www.youtube.com/watch?v=tVlcKp3bWH8'],
    jingle: ['Jingle Bells', 'https://www.youtube.com/watch?v=4YBGRGBj7_w'],
    merry: ['We Wish You A Merry Christmas', 'https://www.youtube.com/watch?v=hNkvV4PR-q0'],
    snow: ['Little Snowflake', 'https://www.youtube.com/watch?v=tbbKjDjMDok'],
    family: ['The People In My Family', 'https://www.youtube.com/watch?v=U5HiLhCG4T8'],
    rain: ['Rain Rain Go Away', 'https://www.youtube.com/watch?v=tfteCPMkKJE'],
    happy: ["If You're Happy And You Know It", 'https://www.youtube.com/watch?v=i14agob4uYU'],
    oldmac: ['Old MacDonald Had A Farm', 'https://www.youtube.com/watch?v=5oYKonYBujg'],
    ducks: ['Five Little Ducks', 'https://www.youtube.com/results?search_query=Five+Little+Ducks+Super+Simple+Songs'],
    jungle: ['Walking In The Jungle', 'https://www.youtube.com/watch?v=HRWduGnuH-4'],
    zoo: ["Let's Go To The Zoo", 'https://www.youtube.com/watch?v=OwRmivbNgQk'],
    blue: ['I See Something Blue', 'https://www.youtube.com/watch?v=Ya3HXUrvEjE'],
    seven: ['Seven Steps', 'https://www.youtube.com/watch?v=kz_EQSfFx0g'],
    monkeys: ['Five Little Monkeys', 'https://www.youtube.com/watch?v=VTmmoaO2M_U'],
    weather: ["How's The Weather?", 'https://www.youtube.com/watch?v=KBL5aXSJTlE'],
    cleanup: ['Clean Up!', 'https://www.youtube.com/watch?v=nsumE3hdj1I'],
    twinkle: ['Twinkle Twinkle Little Star', 'https://www.youtube.com/watch?v=yCjJyiqpAuU']
  },
  months: [
    ['2026-12', '12월', '단어를 듣고 따라 말하기, 생활 문장에 익숙해지기'],
    ['2027-01', '1월', '두 단어 붙여 말하기, 질문에 한 단어로 대답하기'],
    ['2027-02', '2월', 'I want / I like 문장, 대문자 A~M']
  ],
  weeks: [
    ['몸', 'From Head to Toe', [
      'hskt|head;머리,shoulders;어깨,knees;무릎|head and shoulders;머리랑 어깨|Touch your head.;머리를 만져 봐.|노래 틀고 나오는 부위를 같이 짚어요. 점점 빠르게 하면 엄청 좋아해요.',
      'hskt|eyes;눈,ears;귀,mouth;입|two eyes;눈 두 개|Where are your eyes?;눈 어디 있어?|엄마가 Where are your ~? 하고 물으면 하윤이가 가리켜요.',
      'teddy|arms;팔,legs;다리,nose;코|two arms;팔 두 개|I love my teddy bear.;내 곰인형 좋아.|곰인형을 들고 팔, 다리, 코를 같이 짚어 봐요.',
      'teddy|teddy bear;곰인형,eyes;눈,ears;귀|my teddy bear;내 곰인형|My teddy bear has two ears.;내 곰인형은 귀가 두 개야.|인형마다 눈, 귀 개수를 세어 봐요.',
      'hskt|toes;발가락,knees;무릎,nose;코|ten toes;발가락 열 개|Touch your toes.;발가락을 만져 봐.|이번엔 하윤이가 엄마·아빠한테 Touch your ~ 를 시켜 보게 해요.'
    ]],
    ['옷과 아침', 'Brown Bear, Brown Bear', [
      'thisway|face;얼굴,wash;씻다,morning;아침|wash your face;세수하자|This is the way we wash our face.;이렇게 세수해요.|아침 세수할 때 노래 한 소절 불러 줘요.',
      'thisway|hair;머리카락,comb;빗다,teeth;이|comb your hair;머리 빗자|Brush your teeth.;이 닦자.|머리 빗고 양치할 때마다 같은 말을 해 줘요.',
      'bath|bath;목욕,wash;씻다,hair;머리카락|bath time;목욕 시간|Wash your hair.;머리 감자.|목욕하면서 씻는 곳을 영어로 말해 줘요.',
      'shoes|shoes;신발,jacket;재킷,hat;모자|my shoes;내 신발|Put on your shoes.;신발 신자.|외출 준비할 때 하나씩 이름 말하며 입혀요.',
      'shoes|jacket;재킷,outside;밖,hurry;서둘러|warm jacket;따뜻한 재킷|Let\'s go outside!;밖에 나가자!|나가기 전에 Let\'s go outside! 하고 같이 외쳐요.'
    ]],
    ['음식', 'The Very Hungry Caterpillar', [
      'broccoli|broccoli;브로콜리,ice cream;아이스크림,donut;도넛|yummy ice cream;맛있는 아이스크림|Do you like broccoli?;브로콜리 좋아해?|냉장고 음식 들고 Do you like ~? 하고 물어봐요.',
      'broccoli|yes;응,no;아니,yucky;우웩|Yes, I do.;응, 좋아.|No, I don\'t.;아니, 싫어.|브로콜리 아이스크림처럼 이상한 조합을 말하고 Yucky! 표정 짓기.',
      'cookie|cookie;쿠키,jar;병,who;누구|cookie jar;쿠키 병|Who took the cookie?;누가 쿠키 가져갔어?|통에 쿠키 하나 숨기고 Who took the cookie? 놀이.',
      'hello|hungry;배고픈,tired;피곤한,happy;기쁜|I\'m hungry.;배고파.|How are you?;기분 어때?|밥 먹기 전에 How are you? 묻고 I\'m hungry! 대답 연습.',
      'cookie|cookie;쿠키,me;나,you;너|not me;나 아니야|Can I have a cookie?;쿠키 먹어도 돼?|간식 줄 때 Can I have a cookie? 따라 하면 주기.'
    ]],
    ['크리스마스', '집에 있는 크리스마스 그림책', [
      'jingle|bells;종,jingle;딸랑딸랑,Christmas;크리스마스|jingle bells;징글벨|Merry Christmas!;메리 크리스마스!|방울이나 숟가락 흔들면서 같이 불러요.',
      'merry|clap;박수,jump;점프,stomp;쿵쿵|clap your hands;박수 쳐|We wish you a Merry Christmas.;즐거운 크리스마스 보내.|노래에 나오는 동작 clap, jump, stomp 를 따라 해요.',
      'snow|snowflake;눈송이,snow;눈,sky;하늘|little snowflake;작은 눈송이|Look at the snow!;눈 좀 봐!|휴지를 찢어 눈송이처럼 날려 봐요.',
      'snow|snowflake;눈송이,nose;코,head;머리|on my nose;내 코 위에|It\'s snowing!;눈 온다!|휴지 눈송이를 코, 머리 위에 올리며 on my nose!',
      'merry|Christmas;크리스마스,gift;선물,happy;행복한|thank you;고마워|Merry Christmas to you!;메리 크리스마스!|선물 열 때 Thank you! 도 같이 말해요.'
    ]],
    ['가족과 새해', 'Goodnight Moon', [
      'family|father;아빠,mother;엄마,sister;언니·누나|my mother;우리 엄마|This is my father.;이 사람은 우리 아빠야.|가족 사진 보면서 This is my ~ 로 소개해요.',
      'family|brother;오빠·형,baby;아기,family;가족|my family;우리 가족|This is my family.;우리 가족이야.|영상통화 하며 할머니, 할아버지께 가족 소개.',
      'rain|rain;비,daddy;아빠,mommy;엄마|go away;저리 가|Rain, rain, go away.;비야 비야 그쳐라.|창밖 보며 노래하고 가족 이름을 바꿔 넣어 불러요.',
      'hello|hello;안녕,good;좋은,great;아주 좋은|I\'m great!;아주 좋아!|Hello! How are you?;안녕! 기분 어때?|아침에 서로 Hello! How are you? 인사해요.',
      'happy|happy;기쁜,clap;박수,hands;손|happy new year;새해 복 많이|Happy New Year!;새해 복 많이 받아!|새해 인사를 영어로 하고 박수 세 번.'
    ]],
    ['농장 동물', 'Dear Zoo', [
      'oldmac|farm;농장,pig;돼지,cow;소|big pig;큰 돼지|The pig says oink.;돼지는 꿀꿀.|동물 소리 내면 하윤이가 이름 맞히기.',
      'oldmac|duck;오리,quack;꽥꽥,moo;음매|quack quack;꽥꽥|The duck says quack.;오리는 꽥꽥.|엄마가 이름, 하윤이가 소리. 반대로도 해 봐요.',
      'cookiefarm|cow;소,pig;돼지,cookie;쿠키|not me;나 아니야|Who took the cookie?;누가 쿠키 가져갔어?|인형들 앞에 쿠키 놓고 누가 가져갔는지 놀이.',
      'ducks|five;다섯,ducks;오리들,mother;엄마|five little ducks;작은 오리 다섯 마리|Quack, quack, quack!;꽥꽥꽥!|손가락 다섯 개를 오리로 하고 하나씩 접어요.',
      'oldmac|farm;농장,animals;동물들,sound;소리|on the farm;농장에서|What does the cow say?;소는 뭐라고 해?|그림책 속 동물마다 What does ~ say? 물어봐요.'
    ]],
    ['정글과 동물원', 'Five Little Monkeys', [
      'jungle|jungle;정글,walk;걷다,animals;동물들|in the jungle;정글에서|Let\'s walk in the jungle.;정글을 걸어 보자.|거실을 정글처럼 살금살금 걸어 다녀요.',
      'zoo|zoo;동물원,elephant;코끼리,stomp;쿵쿵 걷다|big elephant;큰 코끼리|Let\'s go to the zoo!;동물원 가자!|코끼리처럼 쿵쿵 걸어요.',
      'zoo|monkey;원숭이,swing;흔들다,jump;뛰다|swing like a monkey;원숭이처럼 흔들흔들|Jump, jump, jump!;뛰어, 뛰어!|원숭이처럼 팔 흔들고 제자리 점프.',
      'zoo|penguin;펭귄,waddle;뒤뚱뒤뚱,snake;뱀|little penguin;작은 펭귄|Waddle like a penguin!;펭귄처럼 뒤뚱뒤뚱!|펭귄 걸음, 뱀처럼 기어가기 해 봐요.',
      'zoo|fish;물고기,swim;헤엄치다,slither;스르륵 기다|swim like a fish;물고기처럼 헤엄|Swim like a fish!;물고기처럼 헤엄쳐!|목욕할 때 손으로 물고기 헤엄.'
    ]],
    ['색깔', 'Brown Bear, Brown Bear', [
      'blue|blue;파랑,see;보다,something;무언가|something blue;파란 거|I see something blue.;파란 게 보여.|집에서 파란 물건 찾아오기.',
      'blue|yellow;노랑,red;빨강,purple;보라|something red;빨간 거|I see something red.;빨간 게 보여.|빨간 것, 노란 것 찾기 경주.',
      'blue|purple;보라,yellow;노랑,color;색깔|purple crayon;보라색 크레용|What color is it?;무슨 색이야?|크레용 하나씩 꺼내며 What color? 물어봐요.',
      'blue|red;빨강,blue;파랑,car;자동차|blue car;파란 자동차|It\'s blue!;파란색이야!|장난감 자동차 색깔 맞히기.',
      'blue|rainbow;무지개,colors;색깔들,pretty;예쁜|pretty colors;예쁜 색깔|I like purple.;나는 보라색이 좋아.|좋아하는 색으로 공주 드레스 색칠.'
    ]],
    ['숫자', 'Five Little Monkeys', [
      'seven|one;하나,two;둘,three;셋|three steps;세 걸음|One, two, three!;하나, 둘, 셋!|노래 따라 한 걸음씩 걸으며 세요.',
      'seven|four;넷,five;다섯,six;여섯|six steps;여섯 걸음|Let\'s count!;세어 보자!|계단 오르며 세기.',
      'seven|seven;일곱,steps;걸음,walk;걷다|seven steps;일곱 걸음|How many steps?;몇 걸음이야?|방에서 문까지 몇 걸음인지 세 봐요.',
      'monkeys|five;다섯,monkeys;원숭이들,bed;침대|five little monkeys;작은 원숭이 다섯|No jumping on the bed!;침대에서 뛰면 안 돼!|침대에서 한 번씩 뛰고 손가락 하나씩 접기.',
      'ducks|five;다섯,four;넷,ducks;오리들|four little ducks;작은 오리 네 마리|How many ducks?;오리 몇 마리야?|인형 줄 세워 놓고 하나씩 빼며 세기.'
    ]],
    ['장난감', 'Where\'s Spot?', [
      'teddy|teddy bear;곰인형,toy;장난감,love;사랑하다|my teddy bear;내 곰인형|I love my teddy bear.;내 곰인형 좋아.|제일 좋아하는 인형을 영어로 소개해요.|A',
      'cleanup|clean up;치우다,toys;장난감들,everybody;모두|clean up time;정리 시간|Clean up, everybody!;다 같이 정리하자!|노래 틀어 놓고 노래 끝나기 전에 정리 끝내기.|B',
      'teddy|hug;안아 주다,soft;부드러운,bear;곰|soft bear;부드러운 곰|I want my teddy bear.;내 곰인형 줘.|원하는 장난감을 I want ~ 로 말하면 건네줘요.|C',
      'cleanup|box;상자,toys;장난감들,put;넣다|in the box;상자 안에|Put it in the box.;상자에 넣어.|장난감 하나씩 상자에 넣으며 말해요.|D',
      'cleanup|help;돕다,clean;깨끗한,room;방|help me;도와줘|Let\'s clean up!;치우자!|정리하고 나서 방 깨끗해졌다고 크게 칭찬.|E'
    ]],
    ['날씨와 겨울', 'The Snowy Day', [
      'weather|sunny;맑은,rainy;비 오는,cloudy;흐린|sunny day;맑은 날|How\'s the weather?;날씨 어때?|아침마다 창밖 보고 날씨 말하기.|F',
      'weather|snowy;눈 오는,weather;날씨,today;오늘|snowy day;눈 오는 날|It\'s snowy today.;오늘 눈 와.|날씨 그림 카드 만들어 오늘 날씨에 붙여요.|G',
      'rain|rain;비,play;놀다,umbrella;우산|rainy day;비 오는 날|Rain, rain, go away.;비야 비야 그쳐라.|우산 펴는 흉내 내며 노래해요.|H',
      'snow|snowflake;눈송이,cold;추운,sky;하늘|little snowflake;작은 눈송이|It\'s cold!;추워!|밖에 나갈 때 It\'s cold! 하며 몸 떨기.|I',
      'twinkle|star;별,sky;하늘,little;작은|little star;작은 별|Look at the sky!;하늘 좀 봐!|밤에 창밖으로 별이나 달 찾아보기.|J'
    ]],
    ['감정', 'Go Away, Big Green Monster!', [
      'happy|happy;기쁜,clap;박수,hands;손|happy face;웃는 얼굴|I\'m happy!;나 기뻐!|표정 짓기 놀이. Show me your happy face!|K',
      'hello|tired;피곤한,hungry;배고픈,good;좋은|so tired;너무 피곤해|How are you?;기분 어때?|하루 끝에 How are you? 물어보기.|L',
      'happy|stomp;쿵쿵,feet;발,shout;소리치다|stomp your feet;발 굴러|Stomp your feet!;발 굴러!|화날 때 발 구르기로 표현해 보기.|M',
      'hello|hello;안녕,great;아주 좋은,fine;괜찮은|I\'m fine.;괜찮아.|I\'m good, thank you.;좋아, 고마워.|인형끼리 인사 시키는 역할놀이.|A~M',
      'teddy|love;사랑,hug;안아 주기,friend;친구|big hug;꼭 안아 줘|I love you.;사랑해.|자기 전에 I love you! 하고 꼭 안아 줘요.|A~M'
    ]],
    ['우리 집', 'Goodnight Moon', [
      'thisway|dressed;옷 입은,morning;아침,school;학교|get dressed;옷 입자|This is the way we get dressed.;이렇게 옷을 입어요.|어린이집 갈 준비하며 노래 불러요.|A~M',
      'bath|bath;목욕,wash;씻다,towel;수건|bath time;목욕 시간|Time for a bath.;목욕하자.|목욕 전에 Time for a bath! 를 신호처럼 써요.|A~M',
      'twinkle|star;별,night;밤,bed;침대|good night;잘 자|Good night, little star.;잘 자, 작은 별.|불 끄기 전 별에게 인사하고 자요.|A~M',
      'family|mother;엄마,father;아빠,home;집|my home;우리 집|This is my mother.;이 사람은 우리 엄마야.|집 안을 돌며 우리 집 소개 투어.|A~M',
      'cleanup|room;방,toys;장난감,clean;깨끗한|my room;내 방|This is my room.;여기는 내 방이야.|방 정리하고 This is my room! 소개하기.|A~M'
    ]]
  ]
};
