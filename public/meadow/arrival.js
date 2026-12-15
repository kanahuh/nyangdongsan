const photoTypes = ['image/jpeg', 'image/png', 'image/webp'];
const photoLimit = 8;
const examples = {ses:'치즈태비', ral:'카오스', gon:'둥근 무늬 턱시도', jam:'가르마 턱시도'};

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

export function bindArrival({onArrive}) {
  document.getElementById('bring').onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'arrival';
    dialog.setAttribute('aria-labelledby', 'arrival-title');
    document.body.append(dialog);

    const photos = [];
    const profile = {name:'', age:'', date:'', look:''};
    const find = selector => dialog.querySelector(selector);
    const portrait = look => '/meadow/' + look + '.webp';
    dialog.onclose = () => {
      photos.forEach(url => URL.revokeObjectURL(url));
      dialog.remove();
    };
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const {left, top, right, bottom} = dialog.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
    };

    function show(title, content, back) {
      dialog.innerHTML = `
        <div class="arrival-heading">
          <button class="back" aria-label="이전으로" ${back ? '' : 'hidden'}>‹</button>
          <h2 id="arrival-title" tabindex="-1">${title}</h2>
          <button class="close" aria-label="닫기">×</button>
        </div>${content}`;
      find('.back').onclick = back || null;
      find('.close').onclick = () => dialog.close();
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
      find('h2').focus({preventScroll:true});
    }

    function choosePhotos() {
      show('생김새를 알려주세요', `
        <p>얼굴이 잘 보이는 한 장이면 시작할 수 있어요.<br>같은 아이의 사진을 최대 8장까지 골라 주세요.</p>
        <div id="photos"></div>
        <button id="upload" aria-describedby="photo-types">
          <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="18" rx="4"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 3 2 5-6 6 6"/></svg>
          <span aria-live="polite"></span>
        </button>
        <input hidden type="file" id="files" accept="${photoTypes.join(',')}" multiple>
        <p role="alert"></p>
        <p class="hint" id="photo-types">한 장에 20MB 이하의 JPG, PNG, WebP</p>
        <p class="guide">얼굴 정면 · 옆얼굴 · 등 · 왼쪽 몸통 · 오른쪽 몸통 · 꼬리 · 발과 가슴 · 전신</p>
        <p class="note">사진은 이 창에서만 보여요. 전송하거나 저장하지 않아요. 지금은 사진을 보면서 미리 그려 둔 그림을 직접 고를 수 있어요.</p>
        <button class="next">미리 그린 예시 보기</button>
        <button class="link">사진 없이 직접 고르기</button>`);
      const picker = find('#files'), upload = find('#upload'), grid = find('#photos');
      const next = find('.next'), skip = find('.link'), error = find('[role=alert]');
      function refresh(busy = false) {
        grid.replaceChildren(...photos.map((url, index) => {
          const tile = document.createElement('button');
          tile.setAttribute('aria-label', `${index + 1}번째 사진 빼기`);
          tile.innerHTML = `<img src="${url}" alt=""><span>×</span>`;
          tile.disabled = busy;
          tile.onclick = () => {
            URL.revokeObjectURL(photos.splice(index, 1)[0]);
            error.textContent = '';
            refresh();
            (grid.children[index] || upload).focus();
          };
          return tile;
        }));
        const full = photos.length === photoLimit;
        find('#upload span').textContent = `${busy ? '사진 확인 중' : full ? '사진 선택 완료' : photos.length ? '사진 더 고르기' : '사진 고르기'}　${photos.length} / ${photoLimit}`;
        upload.disabled = busy || full;
        next.disabled = busy || !photos.length;
        skip.hidden = busy || photos.length > 0;
      }
      upload.onclick = () => picker.click();
      picker.onchange = async () => {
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
            errors.add('한 장에 20MB 이하인 JPG, PNG, WebP 사진만 담을 수 있어요.');
            continue;
          }
          try {
            const preview = await photoPreview(file);
            if (!dialog.open) return;
            photos.push(URL.createObjectURL(preview));
          } catch {
            if (!dialog.open) return;
            errors.add('열리지 않는 사진이 있어요. 다른 사진을 골라 주세요.');
          }
        }
        refresh();
        error.textContent = [...errors].join(' ');
        (upload.disabled ? next : upload).focus({preventScroll:true});
      };
      skip.onclick = next.onclick = chooseLook;
      refresh();
    }

    function chooseLook() {
      show('어떤 모습이 닮았나요?', `
        <p>미리 그린 예시 중 아이와 닮은 그림을 골라 주세요.</p>
        ${photos.length ? `<div class="references">${photos.map((url, i) =>
          `<img src="${url}" alt="선택한 사진 ${i+1}">`).join('')}</div>` : ''}
        <div class="looks">${Object.entries(examples).map(([look,label]) =>
          `<button data-look="${look}" aria-pressed="${profile.look === look}"><img src="${portrait(look)}" alt="">${label}</button>`).join('')}
        </div>`, choosePhotos);
      dialog.querySelectorAll('[data-look]').forEach(button => {
        button.onclick = () => {
          profile.look = button.dataset.look;
          previewLook();
        };
      });
    }

    function previewLook() {
      show('초원에서 이렇게 보여요', `
        <img class="portrait" src="${portrait(profile.look)}" alt="${examples[profile.look]}">
        <p>초원에는 이 그림으로 나타나요.</p>
        <button class="next">이 모습으로 계속</button>
        <button class="link">사진 다시 고르기</button>`, chooseLook);
      find('.next').onclick = editProfile;
      find('.link').onclick = choosePhotos;
    }

    function editProfile() {
      const now = new Date();
      const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      show('아이를 소개해 주세요', `
        <form novalidate autocomplete="off">
          <label for="petname">이름</label>
          <input id="petname" required maxlength="10" placeholder="열 글자 이내">
          <label for="arrived">무지개다리로 간 날짜 (선택)</label>
          <div class="day">
            <input id="arrived" inputmode="numeric" maxlength="10" placeholder="예: 2024.03.12">
            <button type="button" class="pick" aria-label="달력에서 고르기"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg></button>
            <input class="calendar" type="date" max="${today}" tabindex="-1" aria-hidden="true">
          </div>
          <label for="years">나이 (선택)</label>
          <input id="years" type="number" min="0" max="30" inputmode="numeric" placeholder="0~30살">
          <p role="alert"></p>
          <button class="next" type="submit">아이 카드 확인하기</button>
        </form>`, previewLook);
      const name = find('#petname'), date = find('#arrived'), age = find('#years'), form = find('form');
      const calendar = find('.calendar');
      name.value = profile.name;
      date.value = profile.date.replaceAll('-', '.');
      age.value = profile.age;
      // 키보드로 숫자만 적어도 2024.03.12 꼴로 맞춘다.
      date.oninput = () => {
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
      const read = () => Object.assign(profile, {name:name.value.trim(), age:age.value, date:isoDay(date.value) || ''});
      const warn = (field, message) => {
        find('[role=alert]').textContent = message;
        field.focus();
      };
      form.oninput = read;
      form.onsubmit = event => {
        event.preventDefault();
        read();
        if (!profile.name || profile.name.length > 10 || /[ㄱ-ㅎㅏ-ㅣᄀ-ᇿ]/.test(profile.name)) {
          return warn(name, '이름을 완성된 글자로 열 글자 이내로 적어 주세요.');
        }
        if (date.value.trim() && !profile.date) return warn(date, '2024.03.12처럼 오늘이나 지난 날짜를 적어 주세요.');
        if (!age.validity.valid) return warn(age, '나이는 0~30 사이의 정수로 적어 주세요.');
        confirmProfile();
      };
    }

    function confirmProfile() {
      const {name, date, look} = profile;
      const age = profile.age === '' ? null : Number(profile.age);
      show('이 모습으로 데려다 줄까요?', `
        <img class="portrait" src="${portrait(look)}" alt="${examples[look]}">
        <h3></h3>
        ${date ? `<p>무지개다리로 간 날짜　${date.replaceAll('-', '. ')}</p>` : ''}
        <p class="note">이번에 연 초원에서만 만날 수 있어요. 새로고침하면 아이의 정보가 사라져요.</p>
        <button class="next">우리 아이 데려다 주기</button>`, editProfile);
      find('h3').textContent = name + (age === null ? '' : age === 0 ? ' · 아기' : ` · ${age}살`);
      find('.next').onclick = () => {
        onArrive({name, age, date, look});
        dialog.close();
      };
    }
    choosePhotos();
  };
}
