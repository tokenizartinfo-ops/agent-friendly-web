import {build} from 'esbuild';
import ts from 'typescript';

const fail=()=>{throw Error('Finite private rollback mounts unavailable');};

export async function readArchivedExports(source,sourcefile,providerExports){
 const contents=new TextDecoder('utf-8',{fatal:true}).decode(source);
 const syntax=ts.createSourceFile(sourcefile,contents,ts.ScriptTarget.Latest,false,ts.ScriptKind.JS);
 // A bare star re-exports names that the current module's metadata cannot enumerate.
 if(syntax.statements.some(statement=>ts.isExportDeclaration(statement)&&statement.moduleSpecifier&&!statement.exportClause))fail();
 // Parsing the pinned source must not resolve runtime imports or execute it.
 const result=await build({stdin:{contents,sourcefile,loader:'js'},bundle:false,write:false,
  format:'esm',platform:'neutral',metafile:true,logLevel:'silent'});
 const outputs=Object.values(result.metafile.outputs);
 if(outputs.length!==1||!Array.isArray(outputs[0].exports))fail();
 const names=outputs[0].exports.slice().sort();
 if(names.length>128||!names.includes('default')||new Set(names).size!==names.length||
    names.some(name=>!/^[A-Za-z_$][A-Za-z0-9_$]{0,127}$/.test(name)))fail();
 if(providerExports!==undefined&&(!providerExports||Object.getPrototypeOf(providerExports)!==Object.prototype||
    Object.keys(providerExports).some(name=>!names.includes(name))))fail();
 return Object.freeze(names);
}
