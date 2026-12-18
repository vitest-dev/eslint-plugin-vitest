import { RuleTester } from '@typescript-eslint/rule-tester'
import rule from '../src/rules/prefer-describe-function-title'

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: `${import.meta.dirname}/fixture`,
      project: true,
    },
  },
})

ruleTester.run(rule.name, rule, {
  valid: [
    {
      code: `
        import { myFunction } from "./myFunction"
        describe()
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe("myFunction")
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe.todo("myFunction")
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe.each("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe(() => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe("other", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        it("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        test("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { other } from "./other.js"
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction.js"
        describe(otherFunction.name, () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        declare const myFunction: () => unknown
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        const myFunction = ""
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `
        import { foo } from "./myFunction"
        describe("foo", () => {})
      `,
      filename: 'myFunction.test.ts',
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    // Type-only imports are erased at runtime, so the identifier cannot be used
    // as a value: the "fix" would not compile.
    {
      code: `
        import type { myFunction } from "./myFunction"
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { type myFunction } from "./myFunction"
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import type myFunction from "./myFunction"
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import type * as myFunction from "./myFunction"
        describe("myFunction", () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import type * as myFunction from "./myFunction"
        describe(myFunction.name, () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { rule } from "./rule"
        ruleTester.run(rule.name, rule, {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        it(myFunction.name, () => {})
      `,
      filename: 'myFunction.test.ts',
    },
    {
      code: `
        import { foo } from "./myFunction"
        describe(foo.name, () => {})
      `,
      filename: 'myFunction.test.ts',
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
  ],
  invalid: [
    {
      code: `
        import { myFunction } from "./myFunction"
        describe("myFunction", () => {})
      `,
      errors: [
        {
          column: 18,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe(myFunction, () => {})
      `,
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe(myFunction.name, () => {})
      `,
      errors: [
        {
          column: 18,
          endColumn: 33,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe(myFunction, () => {})
      `,
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        if (someProcessEnvCheck) {
          describe("myFunction", () => {})
        }
      `,
      errors: [
        {
          column: 20,
          line: 4,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        if (someProcessEnvCheck) {
          describe(myFunction, () => {})
        }
      `,
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe("myFunction", () => {})
      `,
      errors: [
        {
          column: 18,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe(myFunction, () => {})
      `,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `
        import { validatorFunction } from "./myFunction"
        describe("validatorFunction", () => {})
      `,
      errors: [
        {
          column: 18,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { validatorFunction } from "./myFunction"
        describe(validatorFunction, () => {})
      `,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe.skip(myFunction.name, () => {})
      `,
      errors: [
        {
          column: 23,
          endColumn: 38,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe.skip(myFunction, () => {})
      `,
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe.each([1, 2])(myFunction.name, () => {})
      `,
      errors: [
        {
          column: 31,
          endColumn: 46,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe.each([1, 2])(myFunction, () => {})
      `,
    },
    {
      code: `
        import { myFunction } from "./myFunction"
        describe(myFunction.name, () => {})
      `,
      errors: [
        {
          column: 18,
          endColumn: 33,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { myFunction } from "./myFunction"
        describe(myFunction, () => {})
      `,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `
        import { Reducable } from "./class"
        describe(Reducable.name, () => {})
      `,
      errors: [
        {
          column: 18,
          endColumn: 32,
          line: 3,
          messageId: 'preferFunction',
        },
      ],
      filename: 'myFunction.test.ts',
      output: `
        import { Reducable } from "./class"
        describe(Reducable, () => {})
      `,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
  ],
})
