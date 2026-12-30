import rule from '../src/rules/prefer-to-be-truthy'
import { ruleTester } from './ruleTester'

const messageId = 'preferToBeTruthy'

ruleTester.run(rule.name, rule, {
  valid: [
    '[].push(true)',
    'expect("something");',
    'expect(value).to.be.a("boolean");',
    'expect(true).toBeTrue();',
    'expect(false).toBeTrue();',
    'expect(fal,se).toBeFalse();',
    'expect(true).toBeFalse();',
    'expect(value).toEqual();',
    'expect(value).not.toBeTrue();',
    'expect(value).not.toEqual();',
    'expect(value).toBe(undefined);',
    'expect(value).not.toBe(undefined);',
    'expect(true).toBe(false)',
    'expect(value).toBe();',
    'expect(true).toMatchSnapshot();',
    'expect("a string").toMatchSnapshot(true);',
    'expect("a string").not.toMatchSnapshot();',
    "expect(something).toEqual('a string');",
    'expect(true).toBe',
    'expectTypeOf(true).toBe()',
  ],
  invalid: [
    {
      code: 'expect(false).toBe(true);',
      errors: [
        {
          messageId,
          column: 15,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expect(false).toBeTruthy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expectTypeOf(false).toBe(true);',
      errors: [
        {
          messageId,
          column: 21,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expectTypeOf(false).toBeTruthy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expect(wasSuccessful).toEqual(true);',
      errors: [
        {
          messageId,
          column: 23,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expect(wasSuccessful).toBeTruthy();',
            },
          ],
        },
      ],
    },
    {
      code: "expect(fs.existsSync('/path/to/file')).toStrictEqual(true);",
      errors: [
        {
          messageId,
          column: 40,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: "expect(fs.existsSync('/path/to/file')).toBeTruthy();",
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toBe(true);',
      errors: [
        {
          messageId,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expect("a string").not.toBeTruthy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toEqual(true);',
      errors: [
        {
          messageId,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expect("a string").not.toBeTruthy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expectTypeOf("a string").not.toStrictEqual(true);',
      errors: [
        {
          messageId,
          column: 30,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTruthy',
              output: 'expectTypeOf("a string").not.toBeTruthy();',
            },
          ],
        },
      ],
    },
  ],
})
