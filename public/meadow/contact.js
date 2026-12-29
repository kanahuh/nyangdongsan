// 문의하기: 오른쪽 위 버튼과 문의를 적는 창. 받는 메일 주소는 서버만 안다.
const failures = {
  limited:'한 시간에 세 번까지 보낼 수 있어요. 조금 뒤에 다시 보내 주세요.',
  full:'오늘은 문의가 많아 더 받지 못해요. 내일 다시 보내 주세요.',
  unavailable:'지금은 보낼 수 없어요. 나중에 다시 보내 주세요.'
};

export function bindContact() {
  const button = Object.assign(document.createElement('button'),{id:'contactBtn',type:'button',textContent:'문의하기'});
  button.setAttribute('aria-haspopup','dialog');
  document.getElementById('top').append(button);
  const panel = Object.assign(document.createElement('dialog'),{id:'contact'});
  panel.setAttribute('aria-labelledby','contactTitle');
  panel.innerHTML = `<button class="close" type="button" aria-label="닫기">×</button>
    <h2 id="contactTitle" tabindex="-1"></h2>
    <form novalidate>
      <label for="contactMessage">문의 내용</label>
      <textarea id="contactMessage" maxlength="1000" rows="5" required aria-describedby="contactCount contactNote"></textarea>
      <span id="contactCount"></span>
      <label for="contactEmail">답장받을 메일 주소 <small>(선택)</small></label>
      <input id="contactEmail" type="email" maxlength="254" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="답장을 받고 싶으면 적어 주세요" aria-describedby="contactUse contactNote">
      <p id="contactUse">적어 주신 메일은 답장에만 써요.</p>
      <p id="contactNote" role="alert"></p>
      <button class="send">보내기</button>
    </form>
    <div class="done" hidden><p></p><button class="send" type="button">닫기</button></div>`;
  document.body.append(panel);
  const byId = id => document.getElementById(id), form = panel.querySelector('form'), done = panel.querySelector('.done');
  const title = byId('contactTitle'), message = byId('contactMessage'), email = byId('contactEmail'), note = byId('contactNote'), send = form.querySelector('.send');
  let sending = false, last = null;   // last: 마지막으로 보내 본 글과 요청 번호
  const count = () => { byId('contactCount').textContent = message.value.length.toLocaleString('ko-KR') + ' / 1,000'; };
  function write() {
    title.textContent = '궁금한 게 있으세요?';
    form.hidden = false;
    done.hidden = true;
    note.textContent = '';
    count();
  }
  function wrong(field,text) {
    note.textContent = text;
    field.setAttribute('aria-invalid','true');
    field.focus();
  }
  button.onclick = () => {
    if (document.querySelector('dialog[open]')) return;
    if (!done.hidden) write();
    panel.showModal();
    title.focus({preventScroll:true});
  };
  message.oninput = email.oninput = event => {
    event.target.removeAttribute('aria-invalid');
    if (!sending) note.textContent = '';
    count();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    if (sending) return;
    const text = message.value.trim(), back = email.value.trim();
    if (!text) return wrong(message,'문의 내용을 적어 주세요.');
    if (back && !(email.validity.valid && /\.[a-z]{2,}$/i.test(back))) return wrong(email,'메일 주소를 다시 확인해 주세요.');
    // 같은 글을 다시 보낼 때는 같은 번호를 써서 두 통이 가지 않게 한다
    const words = JSON.stringify([text,back]);
    if (last?.words !== words) last = {words,requestId:crypto.randomUUID()};
    sending = true;
    send.setAttribute('aria-disabled','true');
    send.textContent = '보내는 중…';
    message.readOnly = email.readOnly = true;
    note.textContent = '';
    let error = 'failed';
    try {
      const response = await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({requestId:last.requestId,message:text,email:back}),signal:AbortSignal.timeout(25000)});
      error = response.ok ? '' : (await response.json().catch(() => ({}))).error || 'failed';
    } catch { /* 연결이 끊기면 못 보낸 것으로 알린다. */ }
    sending = false;
    send.removeAttribute('aria-disabled');
    send.textContent = '보내기';
    message.readOnly = email.readOnly = false;
    if (error) { note.textContent = failures[error] ?? '못 보냈어요. 쓴 글은 그대로 있으니 다시 보내 주세요.'; return; }
    last = null;
    form.reset();
    title.textContent = '보냈어요';
    done.querySelector('p').textContent = back ? '읽어 보고 적어 주신 메일로 답할게요.' : '보내 주신 글은 잘 읽어 볼게요.';
    form.hidden = true;
    done.hidden = false;
    if (panel.open) title.focus({preventScroll:true});
  };
  panel.querySelector('.close').onclick = done.querySelector('.send').onclick = () => panel.close();
  // 바깥을 눌러 닫기. 글을 끌어 고르다 창 밖에서 손을 뗀 것은 닫지 않는다
  const outside = event => {
    const {left,top,right,bottom} = panel.getBoundingClientRect();
    return event.target === panel && (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom);
  };
  let pressed = false;
  panel.onpointerdown = event => { pressed = outside(event); };
  panel.onclick = event => { if (pressed && outside(event)) panel.close(); };
  write();
}
