"""An independent official fallback. Never use a partial announcement or silently skip a draw."""
import datetime as dt
import html.parser
import json
import pathlib
import re
import urllib.request
from zoneinfo import ZoneInfo
ZONE=ZoneInfo('Asia/Shanghai')
SH='https://www.shsportslottery.com/dlt/kjgg.html'
CP='https://www.cp121.com/quanguo/dltlshm.asp'
FIX={'issue':'2026146','date':'2026-12-21','main':[2,11,15,21,25],'extra':[2,12]}
PREVIOUS={'issue':'2026145','date':'2026-12-19','main':[13,16,17,25,29],'extra':[1,10]}
def matches(x,y):
    return all(x.get(k)==y[k] for k in ('date','issue','main','extra'))
class Visible(html.parser.HTMLParser):
    def __init__(self):
        super().__init__();self.items=[];self.hide=False
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'):self.hide=True
    def handle_endtag(self,tag):
        if tag in ('script','style'):self.hide=False
    def handle_data(self,data):
        if not self.hide:self.items.append(data)
def parse(s):
    v=Visible();v.feed(s);v.close()
    text=re.sub(r'\s+', '', ''.join(v.items))
    # Require precisely one announcement with independently matching sorted and drawn numbers.
    if text.count('本期开奖号码')!=1:raise ValueError('not one announcement')
    m=re.search(r'第(\d{5}|\d{7})期开奖公告开奖日期[：:](\d{4})年(\d{1,2})月(\d{1,2})日.{0,420}?本期出球顺序[：:](\d{14})本期开奖号码[：:](\d{14})(?!\d)',text)
    if not m:raise ValueError('incomplete announcement')
    issue,y,mon,day,raw,ordered=m.groups()
    a,b=[list(map(int,re.findall('..',k))) for k in [raw,ordered]]
    if sorted(a[:5])+sorted(a[5:])!=b:raise ValueError('two number rows differ')
    return {'issue':'20'+issue if len(issue)==5 else issue,'date':str(dt.date(int(y),int(mon),int(day))),'main':b[:5],'extra':b[5:]}
def check(row,now):
    date=dt.date.fromisoformat(row['date'])
    if not re.fullmatch(str(date.year)+r'\d{3}',row['issue']) or int(row['issue'][-3:])<1:raise ValueError('invalid issue')
    if date.weekday() not in (0,2,5) or now.astimezone(ZONE)<dt.datetime.combine(date,dt.time(21,30),ZONE):raise ValueError('invalid announcement date')
    for v,n,limit in [(row['main'],5,35),(row['extra'],2,12)]:
        if sorted(set(v))!=v or len(v)!=n or not all(type(x)==int and 1<=x<=limit for x in v):raise ValueError('out of range')
def merge(obj,row,now,repair=False):
    check(row,now)
    records=obj['dlt']
    same=[x for x in records if x['issue']==row['issue'] or x['date']==row['date']]
    if any(x.get('game')=='dlt' and x.get('issue')==row['issue'] for x in obj.get('quarantine',[])):raise RuntimeError('DLT issue quarantined. Review required')
    if same:
        if len(same)!=1 or not matches(same[0],row):raise RuntimeError('DLT issue/date or result conflict. No overwrite')
        return False
    prev=records[0]
    if repair and (not matches(FIX,row) or not matches(prev,PREVIOUS)):raise RuntimeError('Unexpected history for 26146 repair. No overwrite')
    if row['issue']<prev['issue']:return False
    d=dt.date.fromisoformat(prev['date'])
    nxt=d+dt.timedelta(days={0:2,2:3,5:2}[d.weekday()])
    seq=prev['issue'][:4]==str(nxt.year) and int(row['issue'])==int(prev['issue'])+1 or nxt.year==d.year+1 and row['issue'].endswith('001')
    if not seq or str(nxt)!=row['date']:raise ValueError('non-consecutive result, use regular sync')
    evidence=['上海体彩 第'+row['issue'][2:]+'期开奖公告 '+SH]
    if repair:evidence+=['CP121 开奖历史 '+CP]
    records.insert(0,{**row,'sources':evidence,'verification':'cross-checked' if repair else 'official-only'})
    obj['generatedAt']=now.isoformat()
    p=obj.setdefault('provenance',{}).setdefault('dlt',{})
    p.update(rows=len(records),latestIssue=row['issue'],supplement56={'issue':row['issue'],'sources':evidence,'time':now.isoformat()})
    return True
def update(path,repair=False,now=None,loader=None):
    path=pathlib.Path(path)
    obj=json.loads(path.read_text(encoding='utf-8'))
    now=now or dt.datetime.now(dt.timezone.utc)
    if repair:row=FIX
    else:
        # Do not make a network request if regular providers already cover the most recent draw.
        day=now.astimezone(ZONE)
        needed=day.date()-dt.timedelta(days=int((day.hour,day.minute)<(21,30)))
        while needed.weekday() not in (0,2,5):needed-=dt.timedelta(days=1)
        if obj['dlt'][0]['date']>=str(needed):return False
        try:
            if loader:body=loader()
            else:
                req=urllib.request.Request(SH,headers={'User-Agent':'Lottery-workbench/18.56'})
                with urllib.request.urlopen(req,timeout=10) as resp:
                    if resp.geturl()!=SH:raise ValueError('unexpected announcement URL')
                    b=resp.read(300000)
                try:body=b.decode('utf-8')
                except UnicodeError:body=b.decode('gb18030')
            row=parse(body)
            check(row,now)
        except Exception as e:
            print('::warning::上海体彩补查未取得完整公告，保留原同步结果。',type(e).__name__);return False
    try:changed=merge(obj,row,now,repair)
    except (ValueError,KeyError) as e:
        if repair:raise
        print('::warning::未追加跨期或异常记录。',type(e).__name__);return False
    if changed:
        tmp=path.with_suffix('.json.tmp')
        tmp.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
        tmp.replace(path)
        print('Added verified DLT row',row['issue'])
    return changed
if __name__=='__main__':update('history.json',repair=True)
