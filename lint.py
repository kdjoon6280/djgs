# 빌드할 때 자동 검사: 문법 오류, 클래스 이름 충돌(서로 다른 화면이 같은 이름에 크기를 정하는 경우)
import re,glob,os,subprocess,json,sys
r=os.path.dirname(os.path.abspath(__file__))
SHARED=set(json.load(open(r+'/lint_shared.json'))) if os.path.exists(r+'/lint_shared.json') else set()
def run():
    warn=[]
    # 1) 문법
    js='\n'.join(open(p,encoding='utf8').read() for p in sorted(glob.glob(r+'/src/*.js')))
    try:
        open('/tmp/_lint.js','w',encoding='utf8').write('{\n'+js+'\n}')
        out=subprocess.run(['node','--check','/tmp/_lint.js'],capture_output=True,text=True)
        if out.returncode: warn.append('문법 오류: '+out.stderr.strip().splitlines()[-1])
    except FileNotFoundError: pass
    # 2) 클래스 이름: 어떤 파일이 만드는지
    emit={}
    for p in sorted(glob.glob(r+'/src/*.js')):
        f=os.path.basename(p);s=open(p,encoding='utf8').read()
        for m in re.finditer(r'class="([^"]*)"',s):
            for c in re.sub(r'\$\{[^}]*\}',' ',m.group(1)).split():
                if re.fullmatch(r'[a-z][\w-]*',c): emit.setdefault(c,set()).add(f)
    css=open(r+'/src/style.css',encoding='utf8').read()
    size={}
    for sel,body in re.findall(r'([^{}]+)\{([^{}]*)\}',css):
        for one in sel.split(','):
            one=one.strip()
            m=re.fullmatch(r'\.([a-z][\w-]*)',one)   # 다른 것에 매이지 않은 .이름{ }
            if m and re.search(r'(^|;)\s*(width|height|grid-template-columns|position)\s*:',body):
                size.setdefault(m.group(1),[]).append(body[:60])
    for c,fs in sorted(emit.items()):
        if len(fs)>1 and c in size and c not in SHARED:
            warn.append(f'클래스 .{c} 를 여러 파일({", ".join(sorted(fs))})이 쓰는데 크기가 하나로 정해져 있어요 → 화면마다 다른 이름을 쓰거나 lint_shared.json에 공용으로 등록')
    return warn
if __name__=='__main__':
    w=run();print('\n'.join('⚠ '+x for x in w) or '검사 통과');sys.exit(1 if any(x.startswith('문법') for x in w) else 0)
