#!/bin/sh
# Recolle les morceaux en ../index.html  (usage : sh build.sh)
cd "$(dirname "$0")" && python3 - <<'P'
s=open('base.html',encoding='utf-8').read()
o=open('overlay.html',encoding='utf-8').read();s=s.replace('<body>','<body>'+o,1)
k='/* v136 : hauteur des murs réglable dans Salle';s=s.replace(k,open('ins_block.js',encoding='utf-8').read()+k,1)
i=s.find('<script id="main"');j=s.find('</script>',i)
s=s[:j]+'\n'+'\n'.join(open(f,encoding='utf-8').read() for f in ['real5.js','real6.js','real7.js','real8.js','real9.js'])+'\n'+s[j:]
s=s.replace('<title>Galerie 3D v145 (test Babylon)</title>','<title>Galerie 3D v190 (test Babylon)</title>')
open('../index.html','w',encoding='utf-8').write(s)
P
