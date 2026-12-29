import {claimLocalLock} from './guests.js';
import {breeds} from './breeds.js';
import {originalAppearance,drawPortrait} from './portrait.js';

const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const photoLimit = 8;
const chooseAppearance = '비슷한 생김새 선택하기';
const reselectAppearance = '생김새 다시 선택하기';
function submissionId() {
  if(crypto.randomUUID)return crypto.randomUUID();
  const bytes=crypto.getRandomValues(new Uint8Array(16));
  bytes[6]=(bytes[6]&15)|64;
  bytes[8]=(bytes[8]&63)|128;
  return Array.from(bytes,(b,i)=>([4,6,8,10].includes(i)?'-':'')+b.toString(16).padStart(2,'0')).join('');
}

// Decode one at a time. Only the resized, metadata-free preview stays in this dialog.
async function photoPreview(file) {
  const image = new Image();
  image.src = URL.createObjectURL(file);
  try {
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const encode = type => new Promise(resolve => canvas.toBlob(resolve, type, .8));
    const webp = await encode('image/webp');
    const preview = webp?.type === 'image/webp' ? webp : await encode('image/jpeg');
    if (!preview) throw new Error('사진 변환 실패');
    return preview;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

// One cat at a time (Q5), across tabs too.
function claimGeneration() {
  if(!navigator.locks)return claimLocalLock('current');
  return new Promise(resolve=>{
    navigator.locks.request('nyang-generate',{ifAvailable:true},lock=>
      lock ? new Promise(release=>resolve(release)) : resolve(null)
    ).catch(()=>resolve(claimLocalLock('current')));
  });
}

export function bindArrival({onArrive, starDay, previewOnly}) {
  const local=!previewOnly && ['localhost','127.0.0.1'].includes(location.hostname)
    ? import('./local-portrait.js').then(m=>m.localPortrait()).catch(()=>null) : null;
  const track=name=>{
    if(!previewOnly)try{window.count?.(name);}catch{ /* Analytics must not block registration. */ }
  };
  document.getElementById('bring').onclick = async () => {
    const generator=local && await local;
    if(document.querySelector('#arrival[open]'))return;
    const draft=generator?.draft;
    if(!draft)track('adopt_click');
    const dialog = document.createElement('dialog');
    dialog.id = 'arrival';
    dialog.setAttribute('aria-labelledby', 'arrival-title');
    document.body.append(dialog);

    const photos = [];
    const profile = {name:document.getElementById('bring').dataset.name||'', age:'', date:'',...draft?.profile};   // 첫 인사에서 적은 이름
    delete document.getElementById('bring').dataset.name;
    const find = selector => dialog.querySelector(selector);
    const portrait = look => '/meadow/' + look + '.webp';
    const coats=breeds.flatMap(b=>b.coats);
    // One open dialog is one registration. Even after a lost response,
    // returning to the form must not create another cat on the next submit.
    const requestId=draft?.requestId||submissionId();
    let chosen=null, draftDate=profile.date.replaceAll('-','.'), confirmedLook=null;
    const session=generator?.attach({
      dialog,find,show,photos,profile,requestId,introduce,browse,
      reset(){chosen=confirmedLook=null;},
      ready(id){
        draftDate=profile.date.replaceAll('-','.');
        const look='generated/'+id;
        chosen={look,label:'그린 모습'};
        confirmedLook={look,appearance:originalAppearance(),src:'/api/portraits?image='+id};
        if(profile.name)chooseLook();
        else introduce();
      }
    });
    const tiles=items=>items.map(({look,label})=>
      `<button type="button" data-look="${look}" aria-pressed="${chosen?.look===look}"><img src="${portrait(look)}" alt="">${label}</button>`).join('');
    const choices=()=>`
      <div class="looks">${tiles(breeds[0].coats)}</div>
      <div class="looks breeds">${tiles(breeds.slice(1).flatMap(b=>b.coats))}</div>`;
    let submitting=false;
    dialog.oncancel = e => { if(submitting)e.preventDefault(); };
    dialog.onclose = () => {
      photos.forEach(url => URL.revokeObjectURL(url));
      dialog.remove();
    };
    dialog.onclick = event => {
      if (submitting || event.target !== dialog) return;
      const {left, top, right, bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    };

    function show(title, content, back) {
      dialog.innerHTML = `
        <div class="arrival-heading">
          <button class="back" aria-label="이전으로" ${back ? '' : 'hidden'}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>
          <h2 id="arrival-title" tabindex="-1">${title}</h2>
          <button class="close" aria-label="닫기">×</button>
        </div>${content}`;
      find('.back').onclick = back || null;
      find('.close').onclick = () => dialog.close();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      find('h2').focus({preventScroll:true});
    }

    function browse() {
      show(chooseAppearance,`<div class="look-list">${choices()}</div>`,introduce);
      find('[aria-pressed="true"]')?.scrollIntoView({block:'nearest'});
      for(const button of dialog.querySelectorAll('[data-look]'))button.onclick=()=>{
        if(confirmedLook?.look!==button.dataset.look)confirmedLook=null;
        chosen=coats.find(c=>c.look===button.dataset.look);
        photos.splice(0).forEach(url=>URL.revokeObjectURL(url));
        introduce();
      };
    }

    function introduce() {
      const now = new Date();
      const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      show('우리 아이를 소개해 주세요', `
        <form novalidate autocomplete="off">
          <p class="label" id="photo-label"><span>아이의 모습</span> <small class="required">필수</small></p>
          <div id="photos"></div>
          <div class="picked" aria-live="polite"></div>
          <div class="appearance-options" role="group" aria-labelledby="photo-label">
            <button type="button" id="upload" aria-describedby="photo-note">
              <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 3 2 5-6 6 6"/></svg>
              <span aria-live="polite"></span>
              <small>사진 1~8장</small>
            </button>
            <button type="button" class="manual">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3.6 10 3 3.5q0-1.4 1.3-.6L9 6a14 14 0 0 1 6 0l4.7-3.1q1.3-.8 1.3.6l-.6 6.5C25 25-1 25 3.6 10Z"/><path d="M8 12v1m8-1v1m-5 2h2l-1 1Z"/></svg>
              <span></span>
            </button>
          </div>
          <input hidden type="file" id="files" accept="${photoTypes.join(',')}" multiple>
          <p class="hint" id="photo-note"></p>
          <p class="photo-error" role="alert"></p>
          <div class="pair">
            <div><label for="petname">이름 <small class="required">필수</small></label>
              <input id="petname" required maxlength="10" placeholder="예: 나비"></div>
            <div><label for="years">나이 <small>선택</small></label>
              <input id="years" type="number" min="0" max="30" inputmode="numeric" placeholder="예: 15"></div>
          </div>
          <label for="arrived">고양이별로 떠난 날짜 <small>선택</small></label>
          <div class="day">
            <input id="arrived" inputmode="numeric" maxlength="10" placeholder="예: 2024.03.12">
            <button type="button" class="pick" aria-label="달력에서 고르기"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>
            <input class="calendar" type="date" max="${today}" tabindex="-1" aria-hidden="true">
          </div>
          <p class="form-error" id="arrival-error" role="alert"></p>
          <button class="next" type="submit" hidden></button>
        </form>`);
      const picker = find('#files'), upload = find('#upload'), grid = find('#photos');
      const next = find('.next'), error = find('.photo-error');
      if(!session){
        upload.hidden=true;
        picker.disabled=grid.hidden=error.hidden=true;
      }
      function refresh(busy = false) {
        grid.replaceChildren(...photos.map((url, index) => {
          const tile = document.createElement('button');
          tile.type = 'button';
          tile.setAttribute('aria-label', `${index + 1}번째 사진 빼기`);
          tile.innerHTML = `<img src="${url}" alt=""><span>×</span>`;
          tile.disabled = busy;
          tile.onclick = () => {
            confirmedLook=null;
            URL.revokeObjectURL(photos.splice(index, 1)[0]);
            error.textContent = '';
            refresh();
            (grid.children[index] || upload).focus();
          };
          return tile;
        }));
        const full = photos.length === photoLimit;
        const mode=photos.length?'photos':chosen?'manual':'empty';
        find('.appearance-options').dataset.mode=mode;
        find('#photo-label span').textContent=chosen?'선택한 생김새':photos.length?`고른 사진 ${photos.length}/${photoLimit}장`:'아이의 모습';
        find('#photo-label small').hidden=mode!=='empty';
        find('#upload span').textContent = busy?'사진을 여는 중…':full?'8장 선택 완료':photos.length?'사진 더 고르기':chosen?'사진으로 바꾸기':'사진으로 만들기';
        upload.disabled = busy || full;
        find('.picked').innerHTML=chosen?`<img alt="${chosen.label}"><strong>${chosen.label}</strong>`:'';
        if(chosen)find('.picked img').src=confirmedLook?.src || portrait(chosen.look);
        find('.manual').disabled=busy;
        find('.manual span').textContent=chosen?reselectAppearance:chooseAppearance;
        find('#photo-note').hidden=!session||!!chosen;
        next.hidden=!photos.length&&!chosen;
        next.disabled=busy||next.hidden;
        next.textContent=photos.length&&!confirmedLook?'생성하기':'등록 전 확인하기';
        session?.form(confirmedLook?.look.startsWith('generated/'));
      }
      if(session)upload.onclick = () => picker.click();
      if(session)picker.onchange = async () => {
        const files = Array.from(picker.files);
        picker.value = '';
        const errors = new Set();
        error.textContent = '';
        refresh(true);
        for (const file of files) {
          if (photos.length === photoLimit) {
            errors.add('8장까지 담았어요. 사진을 빼면 다른 사진을 고를 수 있어요.');
            break;
          }
          if (!photoTypes.includes(file.type) || file.size > 20 * 1024 * 1024) {
            errors.add('JPG, PNG, WebP 사진을 한 장에 20MB까지 담을 수 있어요.');
            continue;
          }
          try {
            const preview = await photoPreview(file);
            if (!dialog.open) return;
            if(preview.size>1024*1024){
              errors.add('줄인 뒤에도 1MB가 넘는 사진이 있어요. 다른 사진을 골라 주세요.');
              continue;
            }
            confirmedLook=null;
            chosen=null;
            photos.push(URL.createObjectURL(preview));
          } catch {
            if (!dialog.open) return;
            errors.add('열리지 않는 사진이 있어요. 다른 사진을 골라 주세요.');
          }
        }
        refresh();
        error.textContent = [...errors].join(' ');
        (upload.disabled ? find('#petname') : upload).focus({preventScroll:true});
      };
      refresh();
      const name = find('#petname'), date = find('#arrived'), age = find('#years'), form = find('form');
      const calendar = find('.calendar');
      name.value = profile.name;
      date.value = draftDate;
      age.value = profile.age;
      // 키보드로 숫자만 적어도 2024.03.12 꼴로 맞춘다.
      date.oninput = () => {
        if (/^\d{4}[.\-/]\d{1,2}[.\-/]\d{0,2}$/.test(date.value))return;
        const d = date.value.replace(/\D/g, '').slice(0, 8);
        date.value = [d.slice(0, 4), d.slice(4, 6), d.slice(6)].filter(Boolean).join('.');
      };
      find('.pick').onclick = () => {
        calendar.value = isoDay(date.value) || '';
        try { calendar.showPicker(); } catch { calendar.focus(); calendar.click(); }
      };
      calendar.onchange = () => {
        date.value = calendar.value.replaceAll('-', '.');
        read();
        date.focus();
      };
      // 2024.3.12, 2024-03-12처럼 적어도 받는다. 없는 날짜나 오늘 이후는 null.
      const isoDay = text => {
        const m = text.trim().match(/^(\d{4})\D?(\d{1,2})\D?(\d{1,2})$/);
        if (!m) return null;
        const iso = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
        const day = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
        if (day.toISOString().slice(0, 10) !== iso) return null;
        return iso <= today && iso >= '1980-01-01' ? iso : null;
      };
      const read = () => {
        draftDate=date.value;
        Object.assign(profile,{name:name.value.trim().normalize('NFC'),age:age.value,date:isoDay(draftDate)||''});
      };
      find('.manual').onclick=()=>{read();browse();};
      const warn = (field, message) => {
        find('.form-error').textContent = message;
        field.setAttribute('aria-invalid','true');
        field.setAttribute('aria-describedby','arrival-error');
        field.focus();
      };
      form.oninput = () => {
        read();
        find('.form-error').textContent = '';
        for(const field of form.querySelectorAll('[aria-invalid]')){
          field.removeAttribute('aria-invalid');
          field.removeAttribute('aria-describedby');
        }
      };
      form.onsubmit = event => {
        event.preventDefault();
        if(next.disabled)return;
        read();
        if (/[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/u.test(profile.name))return warn(name,'이름을 완성된 글자로 적어 주세요.');
        if (!profile.name || profile.name.length > 10 || /[\p{Cc}\p{Cf}<>]/u.test(profile.name)) {
          return warn(name, name.value.trim() ? '이름을 다시 확인해 주세요. 열 글자까지 적을 수 있어요.' : '아이 이름을 알려 주세요.');
        }
        if (date.value.trim() && !profile.date) return warn(date, '날짜를 다시 확인해 주세요. 오늘까지의 날짜를 2024.03.12처럼 적어 주세요.');
        if (!age.validity.valid) return warn(age, '나이는 0부터 30까지 숫자로 적어 주세요.');
        if(!photos.length||confirmedLook)return chooseLook();
        const consent=find('#portrait-consent');
        if(!consent.checked)return warn(consent,'그림을 만들려면 사진 전송에 동의해 주세요.');
        const clickedAt=Date.now();
        next.disabled=true;
        const request=photos.slice();
        claimGeneration().then(release=>{
          if(!dialog.open || !next.isConnected)return release?.();
          if(request.length!==photos.length || request.some((url,i)=>url!==photos[i]))return release?.();
          next.disabled=false;
          if(release)return session.generate(release,clickedAt);
          find('.form-error').textContent='지금 다른 아이의 모습을 만들고 있어요. 완성되면 그때 진행할 수 있어요.';
        },()=>{
          if(!dialog.open || !next.isConnected)return;
          next.disabled=false;
          find('.form-error').textContent='다른 창에서 만들고 있는지 확인할 수 없어요. 잠시 뒤 다시 시도하거나 사진 없이 비슷한 생김새를 선택해 주세요.';
        });
      };
    }

    async function chooseLook() {
      const {name,date}=profile;
      const age=profile.age===''?null:Number(profile.age);
      let pending=false, generation=0, selection=null;
      const generated=confirmedLook?.look.startsWith('generated/');
      show(previewOnly?'초원에서 미리 보기':'등록 전 확인', `
        <p class="progress" role="status"></p>
        <figure class="public-card" hidden>
          <div class="portraits">
            <img class="large" alt="앉은 모습">
            <div><img class="small" alt="작게 본 모습"></div>
          </div>
          <figcaption class="who"><b></b><span></span></figcaption>
        </figure>
        ${generated?'':`<div class="details" hidden>
            <label>눈 색<select data-part="eyes"><option value="original">기본</option><option value="green">연두</option><option value="gold">노랑</option><option value="blue">파랑</option></select></label>
            <label>코 색<select data-part="nose"><option value="original">기본</option><option value="pink">분홍</option><option value="dark">검정</option></select></label>
            <label>콧등<select data-part="blaze"><option value="original">기본</option><option value="fine">가늘게</option><option value="wide">넓게</option><option value="left">왼쪽으로</option><option value="right">오른쪽으로</option></select></label>
          </div>
        <details class="custom">
          <summary>${reselectAppearance}</summary>
          ${choices()}
        </details>`}
        <div class="arrive">
          <p class="hint">${previewOnly?'미리보기에서는 이 창에서만 만날 수 있어요.':'데려다 주면 그림과 정보가 모두에게 보여요.<br>등록 후에는 직접 고치거나 지울 수 없어요.'}</p>
          <p class="save-error" role="alert"></p>
          <button class="next" disabled>${previewOnly?'초원에서 미리 보기':'우리 아이 데려다 주기'}</button>
        </div>`, introduce);
      const next=find('.next'), progress=find('.progress'), custom=find('.custom');
      const large=find('.large'), small=find('.small'), card=find('.public-card');
      const current=()=>dialog.open && next.isConnected;
      find('.who b').textContent=name+(age===null?'':age===0?' · 아기':` · ${age}살`);
      find('.who span').textContent=date?starDay(date):'';
      const options=Array.from(dialog.querySelectorAll('[data-look]'));
      const parts=Array.from(dialog.querySelectorAll('[data-part]'));
      if(generated)session.card();
      const controls=[...options,...parts,find('.back'),find('.close'),...dialog.querySelectorAll('.portrait-actions button')];
      function lock(locked){
        pending=submitting=locked;
        controls.forEach(e=>e.disabled=locked);
        next.disabled=locked || !selection;
      }
      const update=async candidate=>{
        const run=++generation;
        next.disabled=true;
        selection=null;
        card.hidden=true;
        progress.textContent='앉은 모습을 그리고 있어요.';
        find('.save-error').textContent='';
        const {look,appearance}=candidate;
        options.forEach(b=>b.setAttribute('aria-pressed',b.dataset.look===look));
        parts.forEach(e=>{
          e.value=appearance[e.dataset.part];
          e.parentElement.hidden=e.dataset.part==='blaze' && look!=='coats/ksh-09';
        });
        try {
          const picture=await drawPortrait(look,appearance);
          if(!current() || run!==generation)return;
          large.src=small.src=picture.src;
          await Promise.all([large.decode(),small.decode()]);
          if(!current() || run!==generation)return;
          selection={look,appearance,picture};
          confirmedLook={look,appearance,src:picture.src};
          card.hidden=false;
          next.disabled=false;
          if(generated)session.painted();
          else find('.details').hidden=!look.startsWith('coats/ksh-');
          progress.textContent='초원에서 이렇게 보여요';
        } catch {
          if(!current() || run!==generation)return;
          if(generated)return session.failure();
          progress.textContent='그림을 열지 못했어요. 연결을 확인하고 생김새를 다시 선택해 주세요.';
          custom.open=true;
        }
      };
      for(const option of options)option.onclick=()=>{
        const look=option.dataset.look;
        chosen=coats.find(c=>c.look===look);
        if(selection?.look!==look){
          const appearance=(look.startsWith('coats/ksh-')&&selection?.appearance) || originalAppearance();
          update({look,appearance:{...appearance,blaze:'original',tone:0}});
        }
        custom.open=false;
        dialog.scrollTop=0;
        find('.custom summary').focus({preventScroll:true});
      };
      for(const e of parts)e.onchange=()=>{
        if(!selection)return;
        const {look,appearance}=selection;
        update({look,appearance:{...appearance,[e.dataset.part]:e.value}});
      };
      next.onclick=async ()=>{
        if(pending || !selection)return;
        const {look,appearance,picture}=selection;
        const label=next.textContent;
        lock(true);
        next.textContent='초원에 데려다 주고 있어요…';
        try {
          await onArrive({name,age,date,look,appearance},requestId,picture);
          if(generated)session.published();
          // The dialog closes on its first acknowledged arrival, including
          // a successful retry after the original response was lost.
          track('adopt_done');
          dialog.close();
        } catch(error) {
          if(!current())return;
          lock(false);
          next.textContent=label;
          const warnings={
            limit:'이 브라우저에서 다섯 아이를 데려다 주셨어요. 지금은 더 등록할 수 없어요.',
            invalid:'이름과 날짜를 다시 확인해 주세요.',
            conflict:'등록된 정보와 달라요. 창을 닫고 아이 찾기에서 먼저 확인해 주세요.',
            unavailable:'지금은 공용 초원에 연결할 수 없어요. 잠시 뒤 다시 눌러 주세요.',
            drawing:'저장은 됐지만 그림을 열지 못했어요. 다시 눌러 불러와 주세요.'
          };
          find('.save-error').textContent=warnings[error.message] || '저장 여부를 확인하지 못했어요. 같은 정보로 다시 눌러 주세요.';
          if(['limit','conflict'].includes(error.message))next.disabled=true;
        }
      };
      if(confirmedLook)return update(confirmedLook);
      if(chosen)return update({look:chosen.look,appearance:originalAppearance()});
      custom.open=true;
    }
    if(!session?.resume())introduce();
  };
}
