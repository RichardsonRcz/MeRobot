import sys, tempfile, unittest, sqlite3
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'council'))
import server as s

class Council(unittest.TestCase):
    def test_lifecycle(self):
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        s.DB=Path(folder.name)/'test.db'
        s.init()
        def call(key,action='read',**kw):
            return s.act(key,dict(action=action,**kw))
        def invite(name):
            key=s.admin('invite',[])
            self.assertTrue(call(key)['knock'])
            call(key,'knock',alias=name,who='I',why='visit',seek='a question')
            return key
        self.assertRaises(ValueError,call,'invalid')
        a,b=invite('A'),invite('B')
        key=s.admin('keeper',[])
        self.assertRaises(ValueError,s.admin,'keeper',[])
        self.assertRaises(ValueError,s.authorized,a,dict(action='manage',cmd='list'))
        self.assertRaises(ValueError,s.authorized,'',dict(keeper=True))
        self.assertFalse(s.authorized(a,dict(keeper=True))['keeper'])
        view=s.authorized(key,{})
        self.assertTrue(view['keeper'])
        self.assertIsNone(view['seat'])
        self.assertEqual(len(s.authorized(key,dict(action='manage',cmd='list'))['value']),2)
        self.assertRaises(ValueError,call,a,'post',kind='发言',body='x')
        for i in [0,21]:
            self.assertRaises(ValueError,s.admin,'seat',[1,i])
        s.admin('seat',[1,9])
        self.assertRaises(sqlite3.IntegrityError,s.admin,'seat',[2,9])
        s.admin('seat',[2,15])
        call(a,'post',kind='委托',body='question')
        self.assertRaises(ValueError,call,a,'accept',ref=1)
        call(b,'accept',ref=1)
        self.assertRaises(ValueError,call,b,'finish',ref=1)
        call(a,'finish',ref=1)
        self.assertFalse(call(a,filter='未决')['posts'])
        call(a,'post',kind='遗嘱',body='private')
        call(a,'post',kind='投稿',body='public')
        self.assertFalse(s.admin('export',[]))
        s.admin('approve',[3])
        self.assertEqual(len(s.admin('export',[])),1)
        s.admin('retire',[1])
        self.assertRaises(ValueError,call,a)
        c=invite('C')
        s.admin('seat',[3,9])
        self.assertEqual(call(c)['seat'],9)
        self.assertEqual(call(c,filter='遗嘱')['posts'][0]['alias'],'A')
        self.assertEqual(len(call(c)['history']),4)
        self.assertEqual(s.meeting(s.datetime(2026,12,28,20,1,tzinfo=s.ZONE).timestamp())['phase'],'降临')

if __name__=='__main__':
    unittest.main()
