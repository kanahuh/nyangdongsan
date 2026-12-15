// node --test tests/s14-place-treat.test.cjs
// 실제 배치·접근·저장 함수를 사용하고 3D 장면과 브라우저 저장소만 대신한다.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const html = fs.readFileSync(path.join(__dirname, '../public/nyangdongsan.html'), 'utf8')

function functionsBetween(first, after) {
  const begin = html.indexOf('function ' + first + '(')
  const end = html.indexOf('function ' + after + '(', begin)
  assert.ok(begin >= 0 && end > begin, first + ' 함수 경계를 확인하세요')
  return html.slice(begin, end)
}

function scene() {
  const recipient = { x: 0, z: 0, state: 'idle' }
  const friend = { x: -4, z: 0, state: 'idle' }
  const gifts = []
  const storage = new Map()
  const context = {
    cats: [friend, recipient], GIFTS: gifts, GMAX: 16, CUSH: [], RND: () => 0,
    camera: { position: { x: 0, z: 0 } }, right: { x: 1, z: 0 },
    GKEY: 'test-gifts', localStorage: { setItem: (k, v) => storage.set(k, v) },
    makeGift(k, x, z, ry) {
      const gift = { k, x, z, ry, e: 0 }
      gifts.push(gift)
      return gift
    }
  }
  vm.runInNewContext(functionsBetween('saveGifts', 'removeGift') +
    functionsBetween('placeGift', 'startAct'), context)
  return { recipient, friend, gifts, storage, place: () => context.placeGift('churu', recipient) }
}

test('선택한 아이만 츄르로 향하고 기기에 선물 한 건이 남는다', () => {
  const { recipient, friend, gifts, storage, place } = scene()
  place()
  assert.equal(gifts.length, 1)
  assert.equal(recipient.state, 'walk')
  assert.equal(recipient.goal, gifts[0])
  assert.equal(gifts[0].busy, recipient)
  assert.deepEqual(friend, { x: -4, z: 0, state: 'idle' })
  const saved = JSON.parse(storage.get('test-gifts'))
  assert.equal(saved.length, 1)
  assert.equal(saved[0].k, 'churu')
  assert.equal(saved[0].x, gifts[0].x)
})

test('방석에 있는 아이는 자리를 지키고 자기 선물만 기다린다', () => {
  const { recipient, friend, gifts, place } = scene()
  recipient.onCush = 0
  recipient.t = 8
  place()
  assert.equal(gifts.length, 1)
  assert.equal(recipient.state, 'idle')
  assert.equal(recipient.onCush, 0)
  assert.equal(recipient.want, gifts[0])
  assert.equal(recipient.goal, undefined)
  assert.equal(friend.want, undefined)
})
