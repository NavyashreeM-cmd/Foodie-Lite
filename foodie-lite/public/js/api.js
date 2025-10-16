export async function api(url, { method='GET', body=null }={}){
  const opts = { method, headers:{ 'Content-Type':'application/json' }, credentials:'include' };
  if(body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  try { return await res.json(); } catch(e) { return {}; }
}
