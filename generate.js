// Run from any directory with Node.js. The browser uses the same generator.
const fs=require('node:fs'),path=require('node:path');
const model=require('./model.js');
const scenario=model.makeCase();
const destination=path.join(__dirname,'data');
fs.mkdirSync(destination,{recursive:true});
fs.writeFileSync(path.join(destination,'base-case.json'),JSON.stringify(scenario,null,2)+'\n');
