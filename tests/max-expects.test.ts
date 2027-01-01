import rule from '../src/rules/max-expects'
import { ruleTester } from './ruleTester'

ruleTester.run(rule.name, rule, {
  valid: [
    "test('should pass')",
    "test('should pass', () => {})",
    "test.skip('should pass', () => {})",
    `test('should pass', () => {
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
    });`,
    `test('should pass', () => {
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toBeDefined();
      });`,
    ` test('should pass', async () => {
     expect.hasAssertions();
   
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toBeDefined();
     expect(true).toEqual(expect.any(Boolean));
      });`,
  ],
  invalid: [
    {
      code: `test('should not pass', function () {
       expect(true).toBeDefined();
       expect(true).toBeDefined();
       expect(true).toBeDefined();
       expect(true).toBeDefined();
       expect(true).toBeDefined();
       expect(true).toBeDefined();
     });
      `,
      errors: [
        {
          messageId: 'maxExpect',
          line: 7,
          column: 8,
        },
      ],
    },
    {
      code: `test('should not pass', () => {
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
    });
    test('should not pass', () => {
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
      expect(true).toBeDefined();
    });`,
      errors: [
        {
          messageId: 'maxExpect',
          line: 7,
          column: 7,
        },
        {
          messageId: 'maxExpect',
          line: 15,
          column: 7,
        },
      ],
    },
    {
      code: `test('should not pass', () => {
      expect(true).toBeDefined();
      expect(true).toBeDefined();
       });`,
      options: [
        {
          max: 1,
        },
      ],
      errors: [
        {
          messageId: 'maxExpect',
          line: 3,
          column: 7,
        },
      ],
    },
    {
      code: `test('should not pass', () => {
      expect(true).toBeDefined();
      expect("hey").to.be.a("string");
       });`,
      options: [
        {
          max: 1,
        },
      ],
      errors: [
        {
          messageId: 'maxExpect',
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    // `globals: true`, so `test` is not imported
    `
      const myTest = test.extend({ value: 1 })
      myTest('first', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
      myTest('second', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
    `,
    `
      const base = it.extend({ value: 1 })
      const myTest = base.extend({ other: 2 })
      myTest('first', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
      myTest('second', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
    `,
    {
      code: `
        const myTest = spec.extend({ value: 1 })
        myTest('first', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
        myTest('second', () => { expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1); expect(1).toBe(1) })
      `,
      settings: { vitest: { globalAliases: { test: ['spec'] } } },
    },
    `
      import { it as base, describe, expect } from 'vitest'
      const test = base.extend({})
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
      test('should pass', () => { expect(true).toBeDefined() })
    `,
    `
      import { it as base, describe, expect } from 'vitest'
      const test = base.extend({})
      describe('my tests', () => {
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
        test('should pass', () => { expect(true).toBeDefined() })
      })
    `,
  ],
  invalid: [
    {
      code: `import { it as base, describe, expect } from 'vitest'
        const it = base.extend({})
        describe('my tests', () => {
          it('should pass', () => { expect(true).toBeDefined() })
          it('should pass', () => { expect(true).toBeDefined() })
          it('should pass', () => { expect(true).toBeDefined() })
          it('should pass', () => { expect(true).toBeDefined() })
          it('should pass', () => { expect(true).toBeDefined() })
          it('should pass', () => { expect(true).toBeDefined() })
          it('should not pass', () => {
            expect(true).toBeDefined()
            expect(true).toBeDefined()
            expect(true).toBeDefined()
            expect(true).toBeDefined()
            expect(true).toBeDefined()
            expect(true).toBeDefined()
          })
        })
      `,
      errors: [
        {
          messageId: 'maxExpect',
          line: 16,
          column: 13,
        },
      ],
    },
    {
      code: `import { it as base, describe, expect } from 'vitest'
        const it = base.extend({})
        it('should pass', () => { expect(true).toBeDefined() })
        it('should pass', () => { expect(true).toBeDefined() })
        it('should pass', () => { expect(true).toBeDefined() })
        it('should pass', () => { expect(true).toBeDefined() })
        it('should pass', () => { expect(true).toBeDefined() })
        it('should pass', () => { expect(true).toBeDefined() })
        it('should not pass', () => {
          expect(true).toBeDefined()
          expect(true).toBeDefined()
          expect(true).toBeDefined()
          expect(true).toBeDefined()
          expect(true).toBeDefined()
          expect(true).toBeDefined()
        })
      `,
      errors: [
        {
          messageId: 'maxExpect',
          line: 15,
          column: 11,
        },
      ],
    },
  ],
})
