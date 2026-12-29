// 시험용 가짜 Resend. 서버를 켤 때 NODE_OPTIONS='--import <이 파일>'로 끼우면 api.resend.com으로 가는 요청이 모두 FAKE_RESEND로 간다.
// 직접 실행하면(node tests/fake-resend.mjs 번호) 받은 메일을 기억하는 서버가 된다. 실제 메일은 보내지 않는다.
import http from 'node:http';
if (process.env.FAKE_RESEND) {
  const real = globalThis.fetch;
  globalThis.fetch = (input,init) => String(input?.url ?? input).startsWith('https://api.resend.com/') ?
    real(process.env.FAKE_RESEND + new URL(String(input?.url ?? input)).pathname,init) : real(input,init);
} else if (process.argv[1]?.endsWith('fake-resend.mjs')) {
  let mails = [], calls = 0;
  const keys = new Map(), modes = new Map();   // 글에 든 말마다 따로 실패하게 할 수 있다
  http.createServer(async (request,response) => {
    let body = '';
    for await (const part of request) body += part;
    const send = (value,status = 200) => { response.writeHead(status,{'Content-Type':'application/json'}); response.end(JSON.stringify(value)); };
    const path = new URL(request.url,'http://x');
    if (path.pathname === '/mails') return send({mails,calls});
    if (path.pathname === '/mode') { modes.set(path.searchParams.get('for') ?? '',path.searchParams.get('is')); return send({}); }
    if (path.pathname !== '/emails' || request.method !== 'POST') return send({},404);
    calls++;
    const mode = [...modes].findLast(([word]) => body.includes(word))?.[1];
    if (mode === 'fail') return send({name:'application_error',message:'secret detail'},500);
    if (mode === 'slow') await new Promise(done => setTimeout(done,1500));
    const key = request.headers['idempotency-key'], before = keys.get(key);
    if (before) return before === body ? send({id:key}) : send({name:'invalid_idempotent_request'},409);
    keys.set(key,body);
    mails.push({...JSON.parse(body),key,authorization:request.headers.authorization});
    send({id:key});
  }).listen(Number(process.argv[2]),'127.0.0.1',() => console.log('Ready'));
}
