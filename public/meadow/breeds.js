export const breeds = [{
  name:'코리안 쇼트헤어',
  coats:['검정', '흰색', '회색', '크림', '고등어', '고등어와 흰색', '치즈태비', '치즈와 흰색', '턱시도', '젖소', '삼색', '카오스']
    .map((label, i) => ({label, look:`coats/ksh-${String(i + 1).padStart(2, '0')}`}))
},
  ...[
    ['russian-blue','러시안 블루'],
    ['siamese','샴'],
    ['persian','페르시안'],
    ['scottish-fold','스코티시 폴드'],
    ['british-shorthair','브리티시 쇼트헤어'],
    ['american-shorthair','아메리칸 쇼트헤어'],
    ['munchkin','먼치킨'],
    ['ragdoll','랙돌'],
    ['bengal','뱅갈'],
    ['norwegian-forest','노르웨이 숲'],
    ['turkish-angora','터키시 앙고라']
  ].map(([code,name])=>({name,coats:[{label:name,look:'coats/'+code}]}))
];

export const availableLooks = new Set(breeds.flatMap(b=>b.coats.map(c=>c.look)));
