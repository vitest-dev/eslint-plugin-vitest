import rule from '../src/rules/max-nested-describe'
import { ruleTester } from './ruleTester'

const valid = [
  `describe('another suite', () => {
 describe('another suite', () => {
   it('skipped test', () => {
      // Test skipped, as tests are running in Only mode
      assert.equal(Math.sqrt(4), 3)
    })

    it.only('test', () => {
      // Only this test (and others marked with only) are run
      assert.equal(Math.sqrt(4), 2)
    })
  })
})`,
  `describe('another suite', () => {
 describe('another suite', () => {
    describe('another suite', () => {
       describe('another suite', () => {
    
      })
    })
  })
})`,
]

const invalid = [
  `describe('another suite', () => {
 describe('another suite', () => {
    describe('another suite', () => {
       describe('another suite', () => {
          describe('another suite', () => {
          describe('another suite', () => {
    
          })
       })
      })
    })
  })
})`,
  `describe('another suite', () => {
 describe('another suite', () => {
    describe('another suite', () => {
       describe('another suite', () => {
          describe('another suite', () => {
          describe('another suite', () => {
             it('skipped test', () => {
              // Test skipped, as tests are running in Only mode
              assert.equal(Math.sqrt(4), 3)
            })

            it.only('test', () => {
              // Only this test (and others marked with only) are run
              assert.equal(Math.sqrt(4), 2)
            })
          })
       })
      })
    })
  })
}) `,
]

ruleTester.run(rule.name, rule, {
  valid: [
    ...valid,
    {
      name: 'sibling describes with modifiers',
      code: `
        describe.skip('a', () => {});
        describe.each([1, 2])('b %i', () => {});
        describe('c', () => {});
      `,
      options: [{ max: 1 }],
    },
  ],
  invalid: [
    ...invalid.map((i) => ({
      code: i,
      errors: [{ messageId: 'maxNestedDescribe' as const }],
    })),
    {
      name: 'describe with a modifier inside describe',
      code: `
        describe('outer', () => {
          describe.only('inner', () => {});
        });
      `,
      options: [{ max: 1 }],
      errors: [{ messageId: 'maxNestedDescribe', line: 3 }],
    },
    {
      name: 'describe inside describe with a modifier',
      code: `
        describe.concurrent('outer', () => {
          describe('inner', () => {});
        });
      `,
      options: [{ max: 1 }],
      errors: [{ messageId: 'maxNestedDescribe', line: 3 }],
    },
    {
      name: 'describe.each, describe.for and describe.skipIf',
      code: `
        describe('outer', () => {
          describe.each([1, 2])('each %i', () => {});
          describe.each\`a\${1}\`('each $a', () => {});
          describe.for([1, 2])('for %i', () => {});
          describe.skipIf(isCI)('skipIf', () => {});
        });
      `,
      options: [{ max: 1 }],
      errors: [
        { messageId: 'maxNestedDescribe', line: 3 },
        { messageId: 'maxNestedDescribe', line: 4 },
        { messageId: 'maxNestedDescribe', line: 5 },
        { messageId: 'maxNestedDescribe', line: 6 },
      ],
    },
    {
      name: 'aliased describe import',
      code: `
        import { describe as context } from 'vitest';

        context('outer', () => {
          context('inner', () => {});
        });
      `,
      options: [{ max: 1 }],
      errors: [{ messageId: 'maxNestedDescribe', line: 5 }],
    },
  ],
})
