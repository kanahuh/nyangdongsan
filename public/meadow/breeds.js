export const breeds = [{
  name:'코리안 쇼트헤어',
  coats:['검정', '흰색', '회색', '크림', '고등어', '고등어와 흰색', '치즈태비', '치즈와 흰색', '턱시도', '젖소', '삼색', '카오스']
    .map((label, i) => ({label, look:({"0":"coats/new-black","1":"coats/new-white","2":"coats/new-gray","3":"coats/new-cream","4":"coats/new-tabby","5":"coats/new-mackerel","6":"coats/new-cheese","7":"coats/new-cheese-white","8":"coats/new-tuxedo","9":"coats/new-cow","10":"coats/new-calico","11":"coats/new-tortie"})[i]??`coats/ksh-${String(i + 1).padStart(2, '0')}`}))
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
    ['turkish-angora','터키시 앙고라'],['abyssinian','아비시니안']
  ].map(([code,name])=>({name,coats:[{label:name,look:({"abyssinian":"coats/new-abyssinian","munchkin":"coats/new-munchkin","persian":"coats/new-persian","norwegian-forest":"coats/new-norwegian-forest","ragdoll":"coats/new-ragdoll","turkish-angora":"coats/new-turkish-angora","scottish-fold":"coats/new-scottish-fold","russian-blue":"coats/new-russian-blue","siamese":"coats/new-siamese","british-shorthair":"coats/new-british-shorthair","american-shorthair":"coats/new-american-shorthair","bengal":"coats/new-bengal"})[code]??'coats/'+code}]}))
];

export const availableLooks = new Set(breeds.flatMap(b=>b.coats.map(c=>c.look)));
