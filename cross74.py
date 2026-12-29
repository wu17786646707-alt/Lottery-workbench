"""Check the latest single-source DLT mirror against a complete Shanghai announcement."""
import json
import pathlib
import datetime as dt
from urllib.request import Request,urlopen
from recovery56 import SH,ZONE,parse,check,matches
def update74(path,loader=None,now=None):
    path=pathlib.Path(path)
    db=json.loads(path.read_text(encoding='utf-8'))
    if not db.get('dlt'):return False
    tip=db['dlt'][0]
    if tip.get('verification')!='single-source' or not any(s.startswith('yangxb919/lottery-data') for s in tip.get('sources',[])):return False
    now=now or dt.datetime.now(dt.timezone.utc)
    if any(t.get('game')=='dlt' and t.get('issue')==tip['issue'] for t in db.get('quarantine',[])):return False
    try:
        check(tip,now)
        if loader:body=loader()
        else:
            with urlopen(Request(SH,headers={'User-Agent':'Lottery-workbench/18.74'}),timeout=10) as r:
                if r.geturl()!=SH:raise ValueError('unexpected response URL')
                raw=r.read(300001)
                if len(raw)>300000:raise ValueError('response too long')
                try:body=raw.decode()
                except UnicodeError:body=raw.decode('gb18030')
        result=parse(body)
        check(result,now)
    except Exception as ex:
        print('::warning::上海公告未完成交叉核对，保留原始验证状态。',type(ex).__name__)
        return False
    if result['issue']!=tip['issue'] and result['date']!=tip['date']:return False
    if not matches(tip,result):raise RuntimeError('DLT Shanghai announcement conflicts with mirror. Cannot publish.')
    tip['verification']='cross-checked'
    tip['sources']=[*tip['sources'],'上海体彩 '+tip['issue'][2:]+' 期 '+SH]
    p=db.setdefault('provenance',{}).setdefault('dlt',{})
    p.update(check74={'issue':tip['issue'],'source':SH,'time':now.isoformat()},status='最新一期镜像与上海体彩交叉核验通过',checked=sum(x.get('verification')=='cross-checked' for x in db['dlt']))
    db['generatedAt']=now.isoformat()
    tmp=path.with_suffix('.json.tmp')
    tmp.write_text(json.dumps(db,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
    tmp.replace(path)
    return True
