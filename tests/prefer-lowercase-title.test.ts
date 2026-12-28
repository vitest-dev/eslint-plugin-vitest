import rule from '../src/rules/prefer-lowercase-title'
import { TestCaseName } from '../src/utils/types'
import { ruleTester } from './ruleTester'

ruleTester.run(rule.name, rule, {
  valid: [
    'it.each()',
    'it.each()(1)',
    'it.todo();',
    'describe("oo", function () {})',
    'test("foo", function () {})',
    'test(`123`, function () {})',
  ],
  invalid: [
    {
      code: String.raw`it('Can\'t Fail', () => {})`,
      output: String.raw`it('can\'t Fail', () => {})`,
      errors: [
        { messageId: 'lowerCaseTitle', data: { method: TestCaseName.it } },
      ],
    },
    {
      code: String.raw`it('Can\'t Fail', () => {})`,
      output: String.raw`it('can\'t fail', () => {})`,
      options: [{ lowercaseFirstCharacterOnly: false }],
      errors: [
        { messageId: 'fullyLowerCaseTitle', data: { method: TestCaseName.it } },
      ],
    },
    {
      code: String.raw`it('First\nSecond in C:\\Temp', () => {})`,
      output: String.raw`it('first\nsecond in c:\\temp', () => {})`,
      options: [{ lowercaseFirstCharacterOnly: false }],
      errors: [
        { messageId: 'fullyLowerCaseTitle', data: { method: TestCaseName.it } },
      ],
    },
    {
      code: String.raw`it('\u0041dds One', () => {})`,
      output: null,
      errors: [
        { messageId: 'lowerCaseTitle', data: { method: TestCaseName.it } },
      ],
    },
    {
      code: String.raw`it('\u0041dds One', () => {})`,
      output: String.raw`it('\u0041dds one', () => {})`,
      options: [{ lowercaseFirstCharacterOnly: false }],
      errors: [
        { messageId: 'fullyLowerCaseTitle', data: { method: TestCaseName.it } },
      ],
    },
    {
      code: 'it("Foo MM mm", function () {})',
      output: 'it("foo MM mm", function () {})',
      errors: [
        {
          messageId: 'lowerCaseTitle',
          data: {
            method: TestCaseName.it,
          },
        },
      ],
    },
    {
      code: 'test(`Foo MM mm`, function () {})',
      output: 'test(`foo MM mm`, function () {})',
      errors: [
        {
          messageId: 'lowerCaseTitle',
          data: {
            method: TestCaseName.test,
          },
        },
      ],
    },
    {
      code: 'test(`SFC Compile`, function () {})',
      output: 'test(`sfc compile`, function () {})',
      errors: [
        {
          messageId: 'fullyLowerCaseTitle',
          data: {
            method: TestCaseName.test,
          },
        },
      ],
      options: [
        {
          lowercaseFirstCharacterOnly: false,
        },
      ],
    },
    {
      code: 'bench(`Foo MM mm`, function () {})',
      output: 'bench(`foo MM mm`, function () {})',
      errors: [
        {
          messageId: 'lowerCaseTitle',
          data: {
            method: TestCaseName.bench,
          },
        },
      ],
    },
  ],
})
