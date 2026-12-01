import { focusStyle } from '@/lib/imageFocus'

test('ritaglia la foto attorno al punto focale', () => {
  expect(focusStyle({ x: 25, y: 60 })).toEqual({ objectPosition: '25% 60%' })
})

test('senza punto focale lascia la posizione del componente', () => {
  expect(focusStyle(null)).toBeUndefined()
})
