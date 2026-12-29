// Run only against an empty test database and the fake mailbox in fake-resend.mjs, never real ones.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import test from 'node:test';

const url = process.env.NYANG_TEST_URL, box = process.env.NYANG_TEST_MAIL;
const ask = changes => ({requestId:randomUUID(),message:'안녕하세요.\n궁금한 게 있어요.',email:'',...changes});
const post = (data,ip,headers = {}) => fetch(url+'/api/contact',{
  method:'POST',headers:{origin:url,'Content-Type':'application/json','x-real-ip':ip,...headers},body:JSON.stringify(data)
});
const mailbox = async () => (await fetch(box+'/mails')).json();
const mode = is => fetch(box+'/mode?is='+is);

test('문의 메일 주소가 저장소의 화면·서버 코드에 없다',() => {
  const root = new URL('../',import.meta.url), files = ['public/meadow/contact.js','app/api/contact/route.js','public/meadow/park.js'];
  for (const file of files) assert.doesNotMatch(fs.readFileSync(new URL(file,root),'utf8'),/@(?!resend\.dev)[\w-]+\.(?:com|net|kr)|mailto:/,file);
});

test('문의하기 서버',{skip:!url||!box},async () => {
  assert.match(url,/^http:\/\/127\.0\.0\.1:\d+$/);
  assert.match(box,/^http:\/\/127\.0\.0\.1:\d+$/);
  assert.deepEqual(await mailbox(),{mails:[],calls:0});
  // 잘못된 값과 다른 사이트는 메일을 부르지도, 횟수를 세지도 않는다
  for (const bad of [{requestId:'1'},{message:''},{message:' \n '},{message:'가'.repeat(1001)},{message:'가\u0000'},{message:3},{email:null},
    {email:'a'},{email:'a@b'},{email:'a@b.com\nBcc: c@d.com'},{email:'a@b.com, c@d.com'},{email:'이름 <a@b.com>'},{email:'a@'+'b'.repeat(260)+'.com'},{extra:1}]) {
    assert.equal((await post(ask(bad),'203.0.113.1')).status,400,JSON.stringify(bad).slice(0,60));
  }
  assert.equal((await post(ask(),'203.0.113.1',{origin:'https://example.org'})).status,403);
  assert.equal((await post(ask(),'203.0.113.1',{'sec-fetch-site':'cross-site'})).status,403);
  assert.equal((await post(ask({message:'가'.repeat(5000)}),'203.0.113.1')).status,413);
  assert.equal((await mailbox()).calls,0);

  // 1통: 두 번 겹쳐 눌러도, 다시 보내도 한 통만 간다
  const first = ask({message:'첫 줄\r\nBcc: x@example.org\n'+'가'.repeat(900),email:'cat+home@example.org'});
  const pair = await Promise.all([post(first,'203.0.113.1'),post(first,'203.0.113.1'),post(first,'203.0.113.1')]);
  assert.deepEqual(pair.map(r => r.status),[201,201,201]);
  assert.deepEqual(await pair[0].json(),{sent:true});
  let {mails} = await mailbox();
  assert.equal(mails.length,1);
  const [mail] = mails;
  assert.deepEqual(Object.keys(mail).sort(),['authorization','from','key','reply_to','subject','text','to']);
  assert.match(mail.from,/<onboarding@resend\.dev>$/);
  assert.deepEqual(mail.to,[process.env.NYANG_TEST_TO]);
  assert.equal(mail.reply_to,'cat+home@example.org');
  assert.ok(mail.subject.startsWith('[냥동산 문의] ')&&mail.subject.length<50);
  assert.doesNotMatch(mail.subject,/[\r\n]/);
  assert.ok(mail.text.startsWith('첫 줄\nBcc: x@example.org\n'));

  // 2통: 메일 서비스가 실패하면 자세한 이유를 내보내지 않는다. 같은 글을 다시 보내도 횟수는 한 번이다
  await mode('fail');
  const second = ask(), lost = await post(second,'203.0.113.1');
  assert.equal(lost.status,502);
  assert.deepEqual(await lost.json(),{error:'failed'});
  await mode('ok');
  assert.equal((await post(second,'203.0.113.1')).status,201);
  ({mails} = await mailbox());
  assert.equal(mails.length,2);
  assert.ok(!('reply_to' in mails[1]));

  // 3통까지 되고 4통째는 막힌다. 한꺼번에 와도 같다
  const rush = await Promise.all([1,2,3,4].map(() => post(ask(),'203.0.113.1')));
  assert.deepEqual(rush.map(r => r.status).sort(),[201,429,429,429]);
  assert.deepEqual(await rush.find(r => r.status === 429).json(),{error:'limited'});
  // 같은 집의 IPv6는 한 사람으로 센다
  for (const [n,status] of [[1,201],[2,201],[3,201],[4,429]]) assert.equal((await post(ask(),`2001:db8:0:7::${n}`)).status,status);
  assert.equal((await post(ask(),'2001:db8:0:8::1')).status,201);

  // 전체 하루 50통
  assert.equal((await mailbox()).mails.length,7);
  for (let n = 0; n < 43; n++) assert.equal((await post(ask(),`198.51.100.${n+1}`)).status,201);
  const over = await post(ask(),'198.51.100.200');
  assert.equal(over.status,429);
  assert.deepEqual(await over.json(),{error:'full'});
  assert.equal((await mailbox()).mails.length,50);
});
