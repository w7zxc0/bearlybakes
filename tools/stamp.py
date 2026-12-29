# Stamp a new version so browsers pick up the latest files on a normal refresh.
import re,time,sys,os
os.chdir(sys.argv[1]); v=str(int(time.time()))
s=open('index.html').read()
head='<script id="bbVer">window.BB_V=\'%s\';(function(){try{window.bbVerP=fetch(\'version.json\',{cache:\'no-store\'}).then(function(r){return r.json()}).then(function(j){if(j&&j.v&&j.v!==window.BB_V&&!sessionStorage.getItem(\'bbv\'+j.v)){sessionStorage.setItem(\'bbv\'+j.v,\'1\');location.replace(location.pathname+\'?v=\'+j.v+location.hash);return new Promise(function(){})}}).catch(function(){})}catch(e){}})();</script>'%v
s=re.sub(r'<script id="bbVer">.*?</script>','',s)
s=s.replace('<head>','<head>'+head,1)
s=re.sub(r'src="(config|api|bear2)\.js(\?v=\d+)?"',lambda m:'src="%s.js?v=%s"'%(m.group(1),v),s)
open('index.html','w').write(s); open('version.json','w').write('{"v":"%s"}\n'%v); print(v)
