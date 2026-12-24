# vitest/valid-title

📝 Enforce valid titles.

💼⚠️ This rule is enabled in the ✅ `recommended` config. This rule _warns_ in the 🌐 `all` config.

🔧 This rule is automatically fixable by the [`--fix` CLI option](https://eslint.org/docs/latest/user-guide/command-line-interface#--fix).

<!-- end auto-generated rule header -->

## Rationale

Titles are how tests appear in reports, failure messages, snapshot names and `-t` filters. Empty or non-string titles, leading or trailing spaces and duplicated prefixes make tests harder to identify and filter.

# Rule Details

This rule aims to enforce valid titles for `describe`, `it` and `test` titles.

## Options

<!-- begin auto-generated rule options list -->

| Name                       | Description                                                | Type     | Default |
| :------------------------- | :--------------------------------------------------------- | :------- | :------ |
| `allowArguments`           | Allow dynamic arguments as titles.                         | Boolean  | `false` |
| `disallowedWords`          | Words that are not allowed in test titles.                 | String[] | `[]`    |
| `ignoreTypeOfDescribeName` | Skip validating `describe` titles that come from `typeof`. | Boolean  | `false` |

<!-- end auto-generated rule options list -->

This rule has an object option:

```json
{
  "vitest/valid-title": [
    "error",
    {
      "ignoreTypeOfDescribeName": false,
      "allowArguments": false,
      "disallowedWords": ["skip", "only"],
      "mustNotMatch": ["^(?:\\s+|\\s*\\d+\\s*)$", "Use a descriptive title"],
      "mustMatch": ["^\\s*\\w+\\s*$"]
    }
  ]
}
```

### `ignoreTypeOfDescribeName`

If `true`, the rule ignores the type of the first argument of `describe` function.

Examples of **incorrect** code for this rule with the `{ "ignoreTypeOfDescribeName": false }` option:

```js
describe(1, () => {
  it('should be a number', () => {
    expect(1).toBe(1)
  })
})
```

Examples of **correct** code for this rule with the `{ "ignoreTypeOfDescribeName": false }` option:

```js
describe('1', () => {
  it('should be a number', () => {
    expect(1).toBe(1)
  })
})
```

### `allowArguments`

If `true`, the rule ignores the arguments of the `describe`, `test`, and `it` functions.

However, function calls and property accesses are not included in this skip and are detected as errors.

Examples of **correct** code for this rule with the `{ "allowArguments": false }` option:

```js
describe('name', () => {
  it('name', () => {})
})
```

Examples of **correct** code for this rule with the `{ "allowArguments": true }` option:

```js
describe(foo, () => {
  it(hoge, () => {})
})
```

### `disallowedWords`

An array of words that are not allowed in the test title.

Examples of **incorrect** code for this rule with the `{ "disallowedWords": ["Bar"] }` option:

```js
describe('foo', () => {
  it('Includes ng keyword Bar', () => {
    expect(1).toBe(1)
  })
})
```

Examples of **correct** code for this rule with the `{ "disallowedWords": ["Bar"] }` option:

```js
describe('foo', () => {
  it('Not includes ng keyword', () => {
    expect(1).toBe(1)
  })
})
```

### `mustNotMatch`

Rejects titles that match the regex pattern.

A regex string, `[pattern]`, or `[pattern, message]` applies to all `describe`, `it`, and `test` titles. The optional message replaces the default diagnostic.

To configure individual functions, use an object with `describe`, `it`, or `test` keys. Each key accepts any of the same three forms. Omitted keys have no matcher for this option.

Examples of **incorrect** code for this rule with the `{ "mustNotMatch": ["^(?:\\s+|\\s*\\d+\\s*)$", "Use a descriptive title"] }` option:

```js
it('123', () => {})
```

Examples of **correct** code for this rule with the `{ "mustNotMatch": ["^(?:\\s+|\\s*\\d+\\s*)$", "Use a descriptive title"] }` option:

```js
describe('foo', () => {
  it('should be a number', () => {
    expect(1).toBe(1)
  })
})
```

### `mustMatch`

Requires titles to match the regex pattern.

A regex string, `[pattern]`, or `[pattern, message]` applies to all `describe`, `it`, and `test` titles. The optional message replaces the default diagnostic.

To configure individual functions, use an object with `describe`, `it`, or `test` keys. Each key accepts any of the same three forms. Omitted keys have no matcher for this option.

Examples of **incorrect** code for this rule with the `{ "mustMatch": ["^\\s*\\w+\\s*$"] }` option:

```js
describe('foo', () => {
  it('should be a number', () => {
    expect(1).toBe(1)
  })
})
```

Examples of **correct** code for this rule with the `{ "mustMatch": ["^\\s*\\w+\\s*$"] }` option:

```js
describe('foo', () => {
  it('addition', () => {
    expect(1).toBe(1)
  })
})
```

Examples of **incorrect** code for this rule with the `{ "mustMatch": { "it": ["^should .+\\.$"] } }` option:

```js
// The omitted describe key leaves this title unchecked by mustMatch.
describe('foo', () => {
  // The it title fails the configured pattern.
  it('Should be a number', () => {
    expect(1).toBe(1)
  })
})
```

Examples of **correct** code for this rule with the `{ "mustMatch": { "describe": ["^\\s*\\w+\\s*$"] } }` option:

```js
// The describe title matches the configured pattern.
describe('foo', () => {
  // The omitted it key leaves this title unchecked by mustMatch.
  it('should be a number.', () => {
    expect(1).toBe(1)
  })
})
```

Note: If you'd like to use a function or class names inside `describe`, `test` or `it` blocks as a parameter, you must enable vitest's type checking.

To enable typechecking for vitest make sure settings key is added in your configuration

```js
import vitest from 'eslint-plugin-vitest'

export default [
  {
    files: ['tests/**'],
    plugins: {
      vitest,
    },
    rules: {
      ...vitest.configs.recommended.rules,
    },
    settings: {
      vitest: {
        typecheck: true,
      },
    },
  },
]
```
