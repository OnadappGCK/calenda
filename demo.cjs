// Exécuter depuis la racine du projet après npm ci dans calenda-front.
const fs = require('node:fs')
const path = require('node:path')
const {spawnSync} = require('node:child_process')
const front = path.join(__dirname,'calenda-front')
const temp = fs.mkdtempSync(path.join(front,'.demo-'))
try {
  for (const name of ['angular.json','package.json','tsconfig.json','tsconfig.app.json','tsconfig.spec.json','public','src']) {
    fs.cpSync(path.join(front,name),path.join(temp,name),{recursive:true})
  }
  fs.cpSync(path.join(__dirname,'apercu'),path.join(temp,'src/app'),{recursive:true})
  fs.symlinkSync(path.join(front,'node_modules'),path.join(temp,'node_modules'),'junction')
  const result = spawnSync(process.execPath,[path.join(front,'node_modules/@angular/cli/bin/ng.js'),
    ...(process.argv.includes('--check') ? ['build'] : ['serve','--port','4300'])],
    {cwd:temp,stdio:'inherit',env:{...process.env,NG_CLI_ANALYTICS:'false'}})
  if (result.error) throw result.error
  process.exitCode = result.status ?? 1
} finally {
  fs.rmSync(temp,{recursive:true,force:true})
}
