import unittest,datetime,json,tempfile
from pathlib import Path
import recovery56 as r
DAY=datetime.datetime(2026,12,22,0,1,tzinfo=r.ZONE)
ANNOUNCEMENT='<h1>第26146期开奖公告</h1>开奖日期：2026年12月21日<div>本期其他信息</div>本期出球顺序： 21 02 11 25 15 | 02 12 本期开奖号码：02 11 15 21 25 | 02 12 本期中奖情况'.replace('|','</td><td>')
class Recovery(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
  self.file=Path(self.tmp.name)/'test.json'
  self.reset()
 def reset(self):
  self.obj={'dlt':[r.PREVIOUS.copy()],'ssq':[{'untouched':1}],'quarantine':[]}
  self.file.write_text(json.dumps(self.obj))
 def invoke(self,repair=False,doc=ANNOUNCEMENT,now=DAY):
  return r.update(self.file,repair,now,lambda:doc)
 def value(self):return json.loads(self.file.read_text())
 def test_repair_once(self):
  self.assertTrue(self.invoke(True))
  self.assertEqual(self.value()['dlt'][0]['verification'],'cross-checked')
  a=self.file.read_bytes()
  self.assertFalse(self.invoke(True));self.assertEqual(a,self.file.read_bytes())
  self.assertEqual(self.value()['ssq'],self.obj['ssq'])
 def test_one_source_is_not_cross_checked(self):
  self.assertTrue(self.invoke())
  self.assertEqual(self.value()['dlt'][0]['verification'],'official-only')
  self.assertTrue(r.matches(self.value()['dlt'][0],r.FIX))
  self.assertFalse(self.invoke())
 def test_no_early_or_invalid(self):
  a=self.file.read_bytes()
  for doc in [ANNOUNCEMENT+' '+ANNOUNCEMENT,'',ANNOUNCEMENT.replace(' 11',' 00'),ANNOUNCEMENT.replace('26146','26147'),ANNOUNCEMENT.replace('25','36'),ANNOUNCEMENT.replace(' 02 12',' 02 02')]:
   self.assertFalse(self.invoke(doc=doc));self.assertEqual(a,self.file.read_bytes())
  self.assertFalse(self.invoke(now=DAY-datetime.timedelta(hours=4)))
  self.assertEqual(a,self.file.read_bytes())
 def test_conflicts_blocked(self):
  for q in [dict(dlt=[dict(r.FIX,extra=[1,2])]),dict(dlt=[r.FIX,r.FIX]),dict(dlt=[dict(r.PREVIOUS,main=[2,4,6,8,10])]),dict(quarantine=[dict(game='dlt',issue='2026146')])]:
   self.file.write_text(json.dumps({**self.obj,**q}));before=self.file.read_bytes()
   with self.assertRaises(RuntimeError):self.invoke(True)
   self.assertEqual(before,self.file.read_bytes())
 def test_newer_history_is_not_replaced(self):
  o={**self.obj,'dlt':[dict(r.FIX,issue='2026147',date='2026-12-23'),r.FIX,r.PREVIOUS]}
  self.file.write_text(json.dumps(o));self.assertFalse(self.invoke(True));self.assertEqual(o,self.value())
if __name__=='__main__':unittest.main()
