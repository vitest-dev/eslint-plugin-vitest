import rule from '../src/rules/prefer-to-be-falsy'
import { ruleTester } from './ruleTester'

const messageId = 'preferToBeFalsy'

ruleTester.run(rule.name, rule, {
  valid: [
    '[].push(false)',
    'expect("something");',
    'expect(value).to.be.a("boolean");',
    'expect(true).toBeTrue();',
    'expect(false).toBeTrue();',
    'expect(false).toBeFalsy();',
    'expect(true).toBeFalsy();',
    'expect(value).toEqual();',
    'expect(value).not.toBeFalsy();',
    'expect(value).not.toEqual();',
    'expect(value).toBe(undefined);',
    'expect(value).not.toBe(undefined);',
    'expect(false).toBe(true)',
    'expect(value).toBe();',
    'expect(true).toMatchSnapshot();',
    'expect("a string").toMatchSnapshot(false);',
    'expect("a string").not.toMatchSnapshot();',
    "expect(something).toEqual('a string');",
    'expect(false).toBe',
    'expectTypeOf(false).toBe',
  ],
  invalid: [
    {
      code: 'expect(true).toBe(false);',
      errors: [
        {
          messageId,
          column: 14,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: 'expect(true).toBeFalsy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expect(wasSuccessful).toEqual(false);',
      errors: [
        {
          messageId,
          column: 23,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: 'expect(wasSuccessful).toBeFalsy();',
            },
          ],
        },
      ],
    },
    {
      code: "expect(fs.existsSync('/path/to/file')).toStrictEqual(false);",
      errors: [
        {
          messageId,
          column: 40,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: "expect(fs.existsSync('/path/to/file')).toBeFalsy();",
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toBe(false);',
      errors: [
        {
          messageId,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: 'expect("a string").not.toBeFalsy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toEqual(false);',
      errors: [
        {
          messageId,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: 'expect("a string").not.toBeFalsy();',
            },
          ],
        },
      ],
    },
    {
      code: 'expectTypeOf("a string").not.toEqual(false);',
      errors: [
        {
          messageId,
          column: 30,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalsy',
              output: 'expectTypeOf("a string").not.toBeFalsy();',
            },
          ],
        },
      ],
    },
  ],
})
