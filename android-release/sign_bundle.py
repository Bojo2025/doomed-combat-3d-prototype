#!/usr/bin/env python3
"""Sign an already-built AAB with a private, separately stored JSON credential file.
No password arguments, output or credential copies in source.
Required JSON keys: keystore (absolute path), alias, store_password, key_password.
"""
import argparse,json,os,subprocess
from pathlib import Path
here=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('--credentials',type=Path,required=True)
p.add_argument('--input',type=Path,default=here/'android/app/build/outputs/bundle/release/app-release.aab')
p.add_argument('--output',type=Path,required=True)
a=p.parse_args(); cfg=json.loads(a.credentials.read_text())
assert a.input.resolve()!=a.output.resolve(),'Choose separate output, preserve unsigned AAB'
assert Path(cfg['keystore']).is_absolute(),'Keystore path must be absolute'
jdk=Path(os.environ['JAVA_HOME'])/'bin'
env=dict(os.environ,BOJO_STORE_PASSWORD=cfg['store_password'],BOJO_KEY_PASSWORD=cfg['key_password'])
a.output.parent.mkdir(parents=True,exist_ok=True)
subprocess.run([str(jdk/'jarsigner'),'-keystore',cfg['keystore'],'-storepass:env','BOJO_STORE_PASSWORD','-keypass:env','BOJO_KEY_PASSWORD','-signedjar',str(a.output),str(a.input),cfg['alias']],env=env,check=True)
subprocess.run([str(jdk/'jarsigner'),'-verify',str(a.output)],check=True)
subprocess.run([str(jdk/'keytool'),'-printcert','-jarfile',str(a.output)],check=True)
