import rule from '../src/rules/consistent-test-it'
import { TestCaseName } from '../src/utils/types'
import { ruleTester } from './ruleTester'

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: `it("shows error", () => {
  expect(true).toBe(false);
        });`,
      options: [{ fn: TestCaseName.it }],
    },
    {
      code: `it("foo", function () {
         expect(true).toBe(false);
     })`,
      options: [{ fn: TestCaseName.it }],
    },
    {
      code: ` it('foo', () => {
      expect(true).toBe(false);
  });
  function myTest() { if ('bar') {} }`,
      options: [{ fn: TestCaseName.it }],
    },
    {
      code: `bench("foo", function () {
        fibonacci(10);
     })`,
      options: [{ fn: TestCaseName.it }],
    },
    {
      code: `import { it as base, describe } from 'vitest'
const it = base.extend({ foo: 1 })
describe('suite', () => { it('foo', () => {}) })`,
    },
    {
      code: `import { it } from 'vitest'
const test = it.extend({ foo: 1 })`,
    },
    {
      code: `import { describe, test } from 'vitest'
describe('suite', () => { const it = test.extend({ foo: 1 }) })`,
    },
    {
      code: "describe('suite', () => { test.scoped({ foo: 1 }) })",
    },
  ],
  invalid: [
    {
      code: "it.extend({ foo: 1 })('shows error', () => {});",
      output: "test.extend({ foo: 1 })('shows error', () => {});",
      errors: [{ messageId: 'consistentMethod' }],
    },
    {
      code: `import { it } from 'vitest'
const myTest = it.extend({ foo: 1 })`,
      options: [{ fn: TestCaseName.test }],
      output: `import { test } from 'vitest'
const myTest = test.extend({ foo: 1 })`,
      errors: [{ messageId: 'consistentMethod' }],
    },
    {
      code: 'test("shows error", () => {});',
      options: [{ fn: TestCaseName.it }],
      output: 'it("shows error", () => {});',
      errors: [{ messageId: 'consistentMethod' }],
    },
    {
      code: 'test.skip("shows error");',
      output: 'it.skip("shows error");',
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
    {
      code: "test.only('shows error');",
      output: "it.only('shows error');",
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
    {
      code: "describe('foo', () => { it('bar', () => {}); });",
      output: "describe('foo', () => { test('bar', () => {}); });",
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
        },
      ],
    },
    {
      code: 'import { test } from "vitest"\ntest("shows error", () => {});',
      options: [{ fn: TestCaseName.it }],
      output: 'import { it } from "vitest"\nit("shows error", () => {});',
      errors: [
        { messageId: 'consistentMethod' },
        { messageId: 'consistentMethod' },
      ],
    },
    {
      code: 'import { expect, test, it } from "vitest"\ntest("shows error", () => {});',
      options: [{ fn: TestCaseName.it }],
      output:
        'import { expect, it } from "vitest"\nit("shows error", () => {});',
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 1,
          column: 18,
          endColumn: 22,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 2,
          column: 1,
          endColumn: 5,
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: `test("shows error", () => {
      expect(true).toBe(false);
     });`,
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'test.skip("foo")',
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'test.concurrent("foo")',
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'xtest("foo")',
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'test.each([])("foo")',
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'test.each``("foo")',
      options: [{ fn: TestCaseName.test }],
    },
    {
      code: 'describe("suite", () => { test("foo") })',
      options: [{ fn: TestCaseName.test }],
    },
  ],
  invalid: [
    {
      code: 'it("shows error", () => {});',
      options: [{ fn: TestCaseName.test }],
      output: 'test("shows error", () => {});',
      errors: [{ messageId: 'consistentMethod' }],
    },
    {
      code: 'describe("suite", () => { it("foo") })',
      output: 'describe("suite", () => { test("foo") })',
      options: [{ fn: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: 'describe("suite", () => { it("foo") })',
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.it }],
    },
    {
      code: 'it("foo")',
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.it }],
    },
  ],
  invalid: [
    {
      code: 'describe("suite", () => { test("foo") })',
      output: 'describe("suite", () => { it("foo") })',
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
    {
      code: 'test("foo")',
      output: 'it("foo")',
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: 'test("shows error", () => {});',
    },
  ],
  invalid: [
    {
      code: 'describe("suite", () => { test("foo") })',
      output: 'describe("suite", () => { it("foo") })',
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: 'test("foo")',
      options: [{ withinDescribe: TestCaseName.it }],
    },
    {
      code: 'describe("suite", () => { it("foo") })',
      options: [{ withinDescribe: TestCaseName.it }],
    },
  ],
  invalid: [
    {
      code: 'it("foo")',
      output: 'test("foo")',
      options: [{ withinDescribe: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
        },
      ],
    },
    {
      code: 'describe("suite", () => { test("foo") })',
      output: 'describe("suite", () => { it("foo") })',
      options: [{ withinDescribe: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
        },
      ],
    },
  ],
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: 'test("foo")',
      options: [{ withinDescribe: TestCaseName.test }],
    },
    {
      code: 'describe("suite", () => { test("foo") })',
      options: [{ withinDescribe: TestCaseName.test }],
    },
  ],
  invalid: [
    {
      code: 'it("foo")',
      output: 'test("foo")',
      options: [{ withinDescribe: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
        },
      ],
    },
    {
      code: 'import { it } from "vitest"\nit("foo")',
      output: 'import { test } from "vitest"\ntest("foo")',
      options: [{ withinDescribe: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 1,
          column: 10,
          endColumn: 12,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 2,
          column: 1,
          endColumn: 3,
        },
      ],
    },
    {
      code: 'import { it as baseIt, test } from "vitest"\nbaseIt("foo")',
      // `it as baseIt` does not provide an `it` binding, so the replacement
      // specifier must still be added for renamed `test` call sites.
      output: 'import { it as baseIt, it } from "vitest"\nbaseIt("foo")',
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          column: 24,
          endColumn: 28,
          line: 1,
        },
      ],
    },
    {
      // The local alias must be preserved so the call site keeps resolving.
      code: 'import { test as t } from "vitest"\nt("foo")',
      output: 'import { it as t } from "vitest"\nt("foo")',
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 1,
          column: 10,
          endColumn: 19,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 2,
          column: 1,
          endColumn: 2,
        },
      ],
    },
    {
      // An existing `it` binding must not swallow the aliased specifier.
      code: 'import { test as t, it } from "vitest"\nt("foo")\nit("bar")',
      output: 'import { it, it as t } from "vitest"\nt("foo")\nit("bar")',
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 1,
          column: 10,
          endColumn: 19,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 2,
          column: 1,
          endColumn: 2,
        },
      ],
    },
    {
      // `.each` tagged templates go through the same aliased-callee guard.
      code: 'import { test as t } from "vitest"\nt.each`a`("foo", () => {})',
      output: 'import { it as t } from "vitest"\nt.each`a`("foo", () => {})',
      options: [{ fn: TestCaseName.it }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 1,
          column: 10,
          endColumn: 19,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.it,
            oppositeTestKeyword: TestCaseName.test,
          },
          line: 2,
          column: 1,
          endColumn: 10,
        },
      ],
    },
    {
      // The alias already matches the preferred name, so no `as` is needed.
      code: 'import { it as test } from "vitest"\ntest("foo")',
      output: 'import { test } from "vitest"\ntest("foo")',
      options: [{ fn: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 1,
          column: 10,
          endColumn: 20,
        },
        {
          // Reported but not fixed; the import fix alone resolves it.
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 2,
          column: 1,
          endColumn: 5,
        },
      ],
    },
    {
      code: 'import { expect, it, test } from "vitest"\nit("foo")',
      output: 'import { expect, test } from "vitest"\ntest("foo")',
      options: [{ withinDescribe: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 1,
          column: 18,
          endColumn: 20,
        },
        {
          messageId: 'consistentMethod',
          data: {
            testFnKeyWork: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
          line: 2,
          column: 1,
          endColumn: 3,
        },
      ],
    },
    {
      code: 'describe("suite", () => { it("foo") })',
      output: 'describe("suite", () => { test("foo") })',
      options: [{ withinDescribe: TestCaseName.test }],
      errors: [
        {
          messageId: 'consistentMethodWithinDescribe',
          data: {
            testKeywordWithinDescribe: TestCaseName.test,
            oppositeTestKeyword: TestCaseName.it,
          },
        },
      ],
    },
    {
      // Renaming inside `describe` must import `it` when only `test` is
      // imported from vitest, otherwise the fixed code is undefined.
      code: 'import { describe, expect, test } from "vitest"\ndescribe("cart", () => { test("adds", () => { expect(1).toBe(1) }) })',
      output:
        'import { describe, expect, test, it } from "vitest"\ndescribe("cart", () => { it("adds", () => { expect(1).toBe(1) }) })',
      errors: [{ messageId: 'consistentMethodWithinDescribe' }],
    },
    {
      // The opposite direction adds `test` and keeps the `it` import, which
      // may still be used outside `describe`.
      code: 'import { describe, it } from "vitest"\ndescribe("cart", () => { it("adds", () => {}) })',
      output:
        'import { describe, it, test } from "vitest"\ndescribe("cart", () => { test("adds", () => {}) })',
      options: [{ fn: TestCaseName.it, withinDescribe: TestCaseName.test }],
      errors: [{ messageId: 'consistentMethodWithinDescribe' }],
    },
    {
      // Several renamed calls only add the missing import once.
      code: 'import { describe, test } from "vitest"\ndescribe("cart", () => { test("a", () => {}); test.only("b", () => {}) })',
      output:
        'import { describe, test, it } from "vitest"\ndescribe("cart", () => { it("a", () => {}); it.only("b", () => {}) })',
      errors: [
        { messageId: 'consistentMethodWithinDescribe' },
        { messageId: 'consistentMethodWithinDescribe' },
      ],
    },
    {
      // No import change when the preferred name is already imported.
      code: 'import { describe, test, it } from "vitest"\ndescribe("cart", () => { test("adds", () => {}) })',
      output:
        'import { describe, test, it } from "vitest"\ndescribe("cart", () => { it("adds", () => {}) })',
      errors: [{ messageId: 'consistentMethodWithinDescribe' }],
    },
  ],
})
