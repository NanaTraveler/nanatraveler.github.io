"""아이폰용 캘린더 알림 파일 만들기 → www/reminders/daily-HHMM.ics
캘린더에 추가하면 매일 정해진 시각 + 일요일 19:00 에 알림이 온다. 콘텐츠 기간이 늘면 UNTIL 을 바꾼다.
실행: python3 scripts/make-ics.py
"""
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'www/reminders'
OUT.mkdir(parents=True, exist_ok=True)
URL = 'https://nanatraveler.github.io/edu/apps/hayun-quest/www/'
UNTIL = '20270228T235959Z'
TZ = 'BEGIN:VTIMEZONE\r\nTZID:Asia/Seoul\r\nBEGIN:STANDARD\r\nDTSTART:19700101T000000\r\nTZOFFSETFROM:+0900\r\nTZOFFSETTO:+0900\r\nTZNAME:KST\r\nEND:STANDARD\r\nEND:VTIMEZONE\r\n'
def ev(uid, start, rule, title, desc):
    return ('BEGIN:VEVENT\r\nUID:' + uid + '@nanatraveler.github.io\r\nDTSTAMP:20261202T000000Z\r\nDTSTART;TZID=Asia/Seoul:' + start +
            '\r\nDURATION:PT10M\r\nRRULE:' + rule + ';UNTIL=' + UNTIL + '\r\nSUMMARY:' + title + '\r\nDESCRIPTION:' + desc + '\\n' + URL +
            '\r\nURL:' + URL + '\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:' + title + '\r\nEND:VALARM\r\nEND:VEVENT\r\n')
for hm in ['1930', '2000', '2030', '2100', '2130']:
    body = ('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//hayun-quest//KO\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\nX-WR-CALNAME:하윤 영어\r\n' + TZ +
            ev('hayun-daily-' + hm, '20261203T' + hm + '00', 'FREQ=DAILY', '하윤 영어 10분', '오늘 노래 한 곡과 단어 카드 3장 하고 도장 받기') +
            ev('hayun-sunday', '20261206T190000', 'FREQ=WEEKLY;BYDAY=SU', '하윤 영어 이번 주 마무리', '이번 주 안 한 날이 있으면 오늘 채워 주세요') +
            'END:VCALENDAR\r\n')
    (OUT / f'daily-{hm}.ics').write_text(body, encoding='utf-8')
print('캘린더 알림 파일 생성:', sorted(p.name for p in OUT.glob('*.ics')))
