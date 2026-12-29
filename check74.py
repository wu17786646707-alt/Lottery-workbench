from cross74 import update74
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import datetime,timezone
import json
now=datetime(2026,12,28,16,tzinfo=timezone.utc)
raw='第26149期开奖公告 开奖日期：2026年12月28日 本期出球顺序：33 01 15 18 23 07 06 本期开奖号码：01 15 18 23 33 06 07'
tip=dict(issue='2026149',date='2026-12-28',main=[1,15,18,23,33],extra=[6,7],verification='single-source',sources=['yangxb919/lottery-data (来源声明500.com)'])
with TemporaryDirectory() as d:
 f=Path(d)/'history.json'
 f.write_text(json.dumps({'dlt':[tip]}))
 original=f.read_bytes()
 for x in ['blank',raw.replace('33 01','33 02'),raw.replace('26149','26148').replace('28日','26日')]:
  assert not update74(f,lambda:x,now)
 assert not update74(f,lambda:raw,now.replace(hour=9))
 try:update74(f,lambda:raw.replace('01','02'),now)
 except RuntimeError: pass
 else:raise AssertionError('must reject a conflicting number')
 assert f.read_bytes()==original
 assert update74(f,lambda:raw,now)
 assert json.loads(f.read_text())['dlt'][0]['verification']=='cross-checked'
 assert not update74(f,lambda:raw,now)
print('Independent verification checks passed')
