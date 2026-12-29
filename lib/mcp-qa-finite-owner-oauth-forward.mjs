import {readFiniteOwnerRequestContext,readFiniteOwnerRequestBoundary} from './mcp-qa-finite-owner-preparation.mjs';
import {observeFiniteOwnerRequestWork} from './mcp-qa-finite-stage-work.mjs';
import {finiteNativeFailure as fail,finiteNativeUuid} from './mcp-qa-finite-owner-native-wire.mjs';
import {finiteOwnerOAuthTarget,qualifyFiniteOwnerOAuthRequest,readFiniteOwnerOAuthMetadata,finiteNativeActor,finiteNativePreservedHeaders,finiteNativeOperation,finiteNativeBytes,finiteNativePending as pending} from './mcp-qa-finite-owner-oauth-wire.mjs';
// Fixed browser guidance only. Never reflect a query, provider error, cookie or account.
function stopped(status,missing=false,reference=null){
 const hint=status===503&&['R1','R2','R3','R4','R5','R6','R7'].includes(reference)?'<p>Referencia para AFW · '+reference+'</p>':'';
 const title=missing?'Falta la preparación de lectura':status===403?'La autorización no está disponible':'No pudimos comprobar la lectura';
 const note=missing?'Usá el mismo perfil del navegador en el que preparaste la lectura.':'AFW necesita comprobar el cierre de este intento antes de continuar.';
 return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><main><h1>'+title+'</h1><p>'+note+'</p>'+hint+'<p>Cerrá esta pestaña. No recargues la página ni vuelvas a usar este enlace.</p></main></html>',{status,headers:{
     'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
     'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
     'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'
 }});
}
/** Unmounted forwarding only. Transport metadata never asserts SDK results. */
export async function forwardPrivateFiniteOwnerOAuth({request,env,ctx},originalLease){
 let pageDeadline=null,readingPage=false;
 try{
  if(readFiniteOwnerRequestContext(originalLease).root!==originalLease)fail();
  const namespace=env?.AFW_FINITE_TRIAL_CONTROL,idFromName=namespace?.idFromName,get=namespace?.get,metadata=env?.AFW_FINITE_TRIAL_VERSION,version=metadata?.id;
  if([idFromName,get].some(v=>typeof v!=='function')||!finiteNativeUuid(version))fail();
  const id=Reflect.apply(idFromName,namespace,[finiteNativeActor]),actor=id.toString(),stub=Reflect.apply(get,namespace,[id]),fetcher=stub?.fetch;
  if(!/^[a-f0-9]{64}$/.test(actor)||typeof fetcher!=='function')fail();
  const check=()=>{originalLease.assertCurrent();if(env.AFW_FINITE_TRIAL_CONTROL!==namespace||namespace.idFromName!==idFromName||namespace.get!==get||Reflect.apply(idFromName,namespace,[finiteNativeActor]).toString()!==actor||stub.fetch!==fetcher||env.AFW_FINITE_TRIAL_VERSION!==metadata||metadata.id!==version)fail();};
  check();
  return await observeFiniteOwnerRequestWork({ctx,env,originalLease},()=>finiteNativeOperation(originalLease,ctx,async first=>{
   const bytes=await finiteNativeBytes(request,check,first);check();const qualified=qualifyFiniteOwnerOAuthRequest(request,bytes);
   // Cross-site navigation can omit the Strict preparation cookie. Offer a
   // manual same-origin navigation, with no issuer call, form or reflected URL.
   // The next GET must still pass Access, cookie, ticket and owner checks.
   if(request.method==='GET'&&request.headers.get('Sec-Fetch-Site')==='cross-site'&&
      request.headers.get('Sec-Fetch-Mode')==='navigate'&&request.headers.get('Sec-Fetch-Dest')==='document'&&
      request.headers.get('Cf-Access-Jwt-Assertion')&&
      !/(?:^|;)\s*__Host-afw-finite-prepare=/.test(request.headers.get('Cookie')??'')){
    return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Continuar en AFW</title><main><h1>Revisá tu conexión</h1><p>Continuá en AFW para comprobar tu sesión y ver qué puede leer tu asistente. Todavía no le diste permiso.</p><a href="">Continuar en AFW</a></main></html>',{headers:{
     'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer',
     'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
     'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'
    }});
   }
   // A same-origin navigation must present the Strict cookie to QA. An
   // invalid shape can only deny. The private handler still verifies its hash.
   const page=request.method==='GET'&&request.headers.get('Sec-Fetch-Site')==='same-origin'&&
    request.headers.get('Sec-Fetch-Mode')==='navigate'&&request.headers.get('Sec-Fetch-Dest')==='document'&&
    request.headers.get('Cf-Access-Jwt-Assertion')&&/^text\/html(?:,|;|$)/i.test(request.headers.get('Accept')??'');
   if(page&&!/(?:^|;)\s*__Host-afw-finite-prepare=[a-f0-9]{64}\s*(?:;|$)/.test(request.headers.get('Cookie')??''))return stopped(403,true);
   if(page)pageDeadline=readFiniteOwnerRequestContext(originalLease).deadline;
   const headers=new Headers();for(const name of finiteNativePreservedHeaders){const value=request.headers.get(name);if(value!==null)headers.set(name,value);}
   headers.set('x-afw-finite-boundary',JSON.stringify(readFiniteOwnerRequestBoundary(originalLease)));
   headers.set('x-afw-finite-original-method',request.method);headers.set('x-afw-finite-original-url',qualified.url);
   headers.set('x-afw-finite-version',version);headers.set('x-afw-finite-request-id',crypto.randomUUID());
   readFiniteOwnerOAuthMetadata(headers);check();
   const response=await Reflect.apply(fetcher,stub,[new Request(finiteOwnerOAuthTarget,{method:'POST',redirect:'manual',headers,body:bytes.length?bytes:undefined,signal:originalLease.signal})]);check();
   readingPage=page&&response.status===200;
   const body=await finiteNativeBytes(response,check,first,503);check();
   if(page&&(response.status===403||response.status===503))return stopped(response.status,false,response.headers.get('x-afw-read-check'));
   if(![200,302].includes(response.status))return pending([400,401,403,404,405,413,429].includes(response.status)?response.status:503);
   const output=new Headers({'Cache-Control':'no-store'});
   for(const [key,value]of response.headers){if(!['content-type','content-security-policy','referrer-policy','location','set-cookie','cache-control','x-frame-options'].includes(key)||value.length>8192)fail();output.append(key,value);}
   check();return new Response(body,{status:response.status,headers:output});
  }));
 }catch{
  // Only a prepared browser navigation gets a fixed reference. Never relay
  // a partial form, a header value or a redirect after the request expires.
  if(pageDeadline!==null&&Date.now()>=pageDeadline)return stopped(503,false,'R6');
  if(readingPage)return stopped(503,false,'R7');
  return pending();
 }
}
