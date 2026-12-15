async function submit(request,db) {
  if (request.method !== 'POST') return new Response(null,{status:405});
  if (request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length')) > 12000) return new Response(null,{status:400});
  const data = await request.json().catch(()=>null);
  const limits = {id:36,name:90,email:200,phone:22,message:1500};
  for (const [key,max] of Object.entries(limits)) {
    if (typeof data?.[key] !== 'string' || data[key].length > max) return new Response(null,{status:400});
    data[key] = data[key].trim();
  }
  const {id,name,email,phone,message} = data;
  if (!/^[a-f0-9-]{36}$/i.test(id) || !name || !message || !(email || phone) ||
      (email && !/^[^\s@]+@[^\s@]+$/.test(email)) ||
      (phone && (!/^[+0-9 ()-]+$/.test(phone) || phone.replace(/\D/g,'').length<7))) {
    return new Response(null,{status:400});
  }
  await db.prepare('INSERT INTO enquiries(id,name,email,phone,message) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
    .bind(id,name,email,phone,message).run();
  return Response.json({saved:true});
}
export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (path === '/api/enquiries') return submit(request,env.DB);
    const file = files[path === '/' ? '/index.html' : path];
    if (!file) return new Response('Page not found',{status:404});
    return new Response(Uint8Array.from(atob(file.data), c => c.charCodeAt(0)),{
      headers:{'Content-Type':file.type}
    });
  }
};
