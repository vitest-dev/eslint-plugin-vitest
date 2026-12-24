import rule from '../src/rules/no-conditional-tests'
import { ruleTester } from './ruleTester'

ruleTester.run(rule.name, rule, {
  valid: [
    'test("shows error", () => {});',
    'it("foo", function () {})',
    "it('foo', () => {}); function myTest() { if ('bar') {} }",
    `function myFunc(str: string) {
    return str;
  }
  describe("myTest", () => {
     it("convert shortened equal filter", () => {
      expect(
      myFunc("5")
      ).toEqual("5");
     });
    });`,
    `describe("shows error", () => {
     if (1 === 2) {
      myFunc();
     }
     expect(true).toBe(false);
    });`,
    'if (/foo/.test(value)) {}',
    'if (enabled && /foo/.test(value)) {}',
    'if (!/foo/.test(value)) {}',
    'if (a && b && /foo/.test(value)) {}',
    'if (enabled && options.it) {}',
    'if (enabled && options.describe) {}',
    `function shouldSkip(value) {
      if (enabled && /foo/.test(value)) {
        return true
      }
      return false
    }
    it('foo', () => {
      expect(shouldSkip('bar')).toBe(false)
    })`,
  ],
  invalid: [
    {
      code: `describe("shows error", () => {
    if(true) {
     test("shows error", () => {
      expect(true).toBe(true);
     })
    }
   })`,
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: `
   describe("shows error", () => {
    if(true) {
     it("shows error", () => {
      expect(true).toBe(true);
      })
     }
   })`,
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: `describe("errors", () => {
    if (Math.random() > 0) {
     test("test2", () => {
     expect(true).toBeTruthy();
    });
    }
   });`,
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: 'if (true) it("foo", () => {})',
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: 'if (true) {} else { test("foo", () => {}) }',
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: 'if (true) { it.skip("foo", () => {}) }',
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: 'if (true) { it.each([1, 2])("foo %d", () => {}) }',
      errors: [{ messageId: 'noConditionalTests' }],
    },
    {
      code: `if (true) {
        describe("foo", () => {
          it("bar", () => {})
        })
      }`,
      errors: [{ messageId: 'noConditionalTests', line: 2 }],
    },
    {
      code: `describe("foo", () => {
        if (true) {
          for (const n of [1, 2]) {
            it(\`bar \${n}\`, () => {})
          }
        }
      })`,
      errors: [{ messageId: 'noConditionalTests' }],
    },
  ],
})
