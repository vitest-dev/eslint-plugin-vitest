import rule from '../src/rules/prefer-strict-boolean-matchers'
import { ruleTester } from './ruleTester'

const messageIdTrue = 'preferToBeTrue'
const messageIdFalse = 'preferToBeFalse'

ruleTester.run(rule.name, rule, {
  valid: [
    '[].push(true)',
    '[].push(false)',
    'expect("something");',
    'expect(true).toBe(true);',
    'expect(true).toBe(false);',
    'expect(false).toBe(true);',
    'expect(false).toBe(false);',
    'expect(fal,se).toBe(true);',
    'expect(fal,se).toBe(false);',
    'expect(value).toEqual();',
    'expect(value).not.toBe(true);',
    'expect(value).not.toBe(false);',
    'expect(value).not.toEqual();',
    'expect(value).toBe(undefined);',
    'expect(value).not.toBe(undefined);',
    'expect(value).toBe();',
    'expect(true).toMatchSnapshot();',
    'expect("a string").toMatchSnapshot(true);',
    'expect("a string").toMatchSnapshot(false);',
    'expect("a string").not.toMatchSnapshot();',
    "expect(something).toEqual('a string');",
    'expect(true).toBe',
    'expect(value).to.be.a("boolean");',
    'expectTypeOf(true).toBe()',
  ],
  invalid: [
    {
      code: 'expect(false).toBeTruthy();',
      errors: [
        {
          messageId: messageIdTrue,
          column: 15,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTrue',
              output: 'expect(false).toBe(true);',
            },
          ],
        },
      ],
    },
    {
      code: 'expect(false).toBeFalsy();',
      errors: [
        {
          messageId: messageIdFalse,
          column: 15,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalse',
              output: 'expect(false).toBe(false);',
            },
          ],
        },
      ],
    },
    {
      code: 'expectTypeOf(false).toBeTruthy();',
      errors: [
        {
          messageId: messageIdTrue,
          column: 21,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTrue',
              output: 'expectTypeOf(false).toBe(true);',
            },
          ],
        },
      ],
    },
    {
      code: 'expectTypeOf(false).toBeFalsy();',
      errors: [
        {
          messageId: messageIdFalse,
          column: 21,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalse',
              output: 'expectTypeOf(false).toBe(false);',
            },
          ],
        },
      ],
    },
    {
      code: 'expect(wasSuccessful).toBeTruthy();',
      errors: [
        {
          messageId: messageIdTrue,
          column: 23,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTrue',
              output: 'expect(wasSuccessful).toBe(true);',
            },
          ],
        },
      ],
    },
    {
      code: 'expect(wasSuccessful).toBeFalsy();',
      errors: [
        {
          messageId: messageIdFalse,
          column: 23,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalse',
              output: 'expect(wasSuccessful).toBe(false);',
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toBeTruthy();',
      errors: [
        {
          messageId: messageIdTrue,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeTrue',
              output: 'expect("a string").not.toBe(true);',
            },
          ],
        },
      ],
    },
    {
      code: 'expect("a string").not.toBeFalsy();',
      errors: [
        {
          messageId: messageIdFalse,
          column: 24,
          line: 1,
          suggestions: [
            {
              messageId: 'suggestToBeFalse',
              output: 'expect("a string").not.toBe(false);',
            },
          ],
        },
      ],
    },
  ],
})
