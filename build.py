import glob,os
r=os.path.dirname(os.path.abspath(__file__));R=lambda p:open(p,encoding='utf8').read()
js='\n'.join(R(p) for p in sorted(glob.glob(r+'/src/*.js')))
open(r+'/index.html','w',encoding='utf8').write(f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>대기업총무팀</title>
<meta name="claude:search" content="세로형 모바일 자동전투 로그라이크 RPG 게임 대기업총무팀. 검사 김과장, 궁수 김대리, 마법사 조주임, 기술자 박사원 중 한 명을 골라 웨이브를 싸우고 스킬 카드, 장비, 용병, 유물, 보스전, PvP로 강해진다. 굵은 외곽선의 만화풍 그림.">
<meta name="color-scheme" content="only light">
<meta name="supported-color-schemes" content="light only">
<meta name="darkreader-lock">
<meta name="theme-color" content="#2a2238">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-192.png">
<link rel="icon" type="image/png" href="icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="대기업총무팀">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&display=swap">
<style>{R(r+'/src/style.css')}</style></head><body>
<div id="app"><canvas id="c-bg"></canvas><canvas id="c-act"></canvas><canvas id="c-fx"></canvas><div id="ui"><div id="stat"></div><div id="dyn"></div><div id="gate"><div class="load"><div class="logo"><small>오늘도 출근!</small><h1>대기업총무팀</h1></div><div class="ldw"><i id="ldb"></i></div></div></div></div></div>
<script>{{
{js}
window.__g={{App,Save,Meta,CFG,SKILLS,RELICS,RELIC,HERO,MERCS,GROW,Rank,Tax,Spin,SPIN,TAX,Gate,CLASSES,setHero,Mail,Foes,Fr,Guild,GUILD,Net,Rank,Job,drawKnight,Atlas,Q,Col,Idle,Tut,Bk,Pwa,UI_ICONS,Mkt:typeof Mkt!=="undefined"?Mkt:null,Pet:typeof Pet!=="undefined"?Pet:null,Coll:typeof Coll!=="undefined"?Coll:null,Unl:typeof Unl!=="undefined"?Unl:null,Link:typeof Link!=="undefined"?Link:null,MKT,PET,COLL,UNLOCK,DUN:typeof DUN!=="undefined"?DUN:null,Adm:typeof Adm!=="undefined"?Adm:null}};
}}</script></body></html>''')
# 자동 검사
import importlib.util as _u
_s=_u.spec_from_file_location('lint',r+'/lint.py');_m=_u.module_from_spec(_s);_s.loader.exec_module(_m)
_w=_m.run();print('\n'.join('⚠ '+x for x in _w) or '✓ 검사 통과')
# 운영자 페이지: 게임 설정값(1_config.js)을 넣어 admin.html 생성
open(r+'/admin.html','w',encoding='utf8').write(R(r+'/admin/admin.src.html').replace('/*CONFIG*/',R(r+'/src/1_config.js')).replace('/*BALANCE*/','const BAL='+R(r+'/admin/balance.json')+';'))
# 버전 파일 (게임이 새 버전을 알아채는 데 씀) + 서비스워커 캐시 이름 맞추기
import re as _re
_v=_re.search(r"BUILD_VER='([^']+)'",R(r+'/src/1_config.js')).group(1)
open(r+'/version.txt','w').write(_v)
_sw=R(r+'/sw.js');open(r+'/sw.js','w',encoding='utf8').write(_re.sub(r"const C='djgs-[^']*'",f"const C='djgs-{_v}'",_sw))
