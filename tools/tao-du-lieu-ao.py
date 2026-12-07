"""Tạo data.json với dữ liệu ẢO (tên học sinh giả) để thử ứng dụng học phí.
Chạy: python3 tools/tao-du-lieu-ao.py   (từ thư mục gốc kho)"""
import json, random, datetime as dt
random.seed(2026)
CUTOFF = dt.date(2026, 12, 7)
HO = ['Nguyễn','Trần','Lê','Phạm','Hoàng','Vũ','Đặng','Bùi','Đỗ','Ngô','Dương','Lý']
DEM = ['Minh','Thu','Gia','Bảo','Khánh','Ngọc','Hà','Tuấn','Phương','Thanh','Hoàng','Đức','Mai','Quỳnh']
TEN = ['An','Anh','Châu','Dương','Giang','Hân','Huy','Khoa','Linh','Long','My','Nam','Ngân','Nhi','Phong','Quân','Tâm','Trang','Vy','Yến']
CLASSES = [
  dict(id='V9A', name='Văn 9 – Ôn thi vào 10', fee=150000, sched=[dict(d=2,s='18:00',e='19:30'),dict(d=5,s='18:00',e='19:30')], n=12),
  dict(id='V11', name='Văn 11 – Nâng cao', fee=180000, sched=[dict(d=6,s='14:00',e='16:00')], n=10),
  dict(id='V12', name='Văn 12 – Luyện thi tốt nghiệp', fee=200000, sched=[dict(d=0,s='08:00',e='10:00'),dict(d=3,s='19:00',e='20:30')], n=11),
  dict(id='THU', name='Lớp thử chuyển khoản', fee=2000, sched=[dict(d=1,s='19:00',e='20:30'),dict(d=4,s='19:00',e='20:30')], n=0, hide=True),
]
used=set(); students=[]; sessions=[]; payments=[]; code=1
def ten():
    while True:
        t=f'{random.choice(HO)} {random.choice(DEM)} {random.choice(TEN)}'
        if t not in used: used.add(t); return t
def sid(): return 's'+''.join(random.choice('abcdefghijkmnpqrstuvwxyz23456789') for _ in range(6))
for c in CLASSES:
    names=[ten() for _ in range(c['n'])] if c['n'] else ['Học sinh Thử']
    for nm in names:
        students.append(dict(id=sid(),code=f'TM{code:03d}',name=nm,cls=[c['id']],parent='',phone='',**{'from':''},active=True)); code+=1
    d=dt.date(2026,11,1); first=True
    while d<=CUTOFF:
        wd=(d.weekday()+1)%7  # 0 = Chủ nhật
        for sc in c['sched']:
            if sc['d']==wd:
                sessions.append(dict(id=sid(),cls=c['id'],date=d.isoformat(),s=sc['s'],e=sc['e'],off=False,absent=[],fee=None))
        d+=dt.timedelta(days=1)
    mine=[x for x in sessions if x['cls']==c['id']]
    if c['id']!='THU':
        nov=[x for x in mine if x['date'].startswith('2026-11')]; nov[len(nov)//2]['off']=True; nov[len(nov)//2]['offNote']='Cô bận'
    cs=[s for s in students if c['id'] in s['cls']]
    for x in mine:
        for s in cs:
            if not x['off'] and random.random()<(0.25 if c['id']=='THU' else 0.1): x['absent'].append(s['id'])
    # thanh toán tháng 11: ~60% đóng đủ, ~10% đóng một phần, còn lại chưa đóng
    for s in cs:
        if c['id']=='THU': continue
        amt=sum(c['fee'] for x in mine if x['date'].startswith('2026-11') and not x['off'] and s['id'] not in x['absent'])
        r=random.random()
        if r<0.6: payments.append(dict(id=sid(),sid=s['id'],date='2026-11-2'+str(random.randint(5,9)),amount=amt,note='Học phí tháng 11',src='ảo'))
        elif r<0.7: payments.append(dict(id=sid(),sid=s['id'],date='2026-11-28',amount=amt//2//1000*1000,note='Đóng một phần',src='ảo'))
for c in CLASSES: c.pop('n')
data=dict(settings=dict(center='Trường Minh Academy',teacher='cô Thảo',bankName='Techcombank',bankBin='970407',bankCode='tcb',acc='2412198900',accName='NGUYEN DOAN TRUONG GIANG',prefix='TM',parentLink='',cutoff=CUTOFF.isoformat()),
          classes=CLASSES,students=students,sessions=sessions,payments=payments,demo=True)
json.dump(data,open('data.json','w'),ensure_ascii=False,indent=0)
print(len(students),'học sinh ảo,',len(sessions),'buổi,',len(payments),'khoản đóng')
