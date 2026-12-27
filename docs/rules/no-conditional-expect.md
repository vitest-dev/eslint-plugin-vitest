# vitest/no-conditional-expect

📝 Disallow conditional expects.

💼⚠️ This rule is enabled in the ✅ `recommended` config. This rule _warns_ in the 🌐 `all` config.

<!-- end auto-generated rule header -->

## Rationale

An `expect` inside a condition only runs when that condition is met. When the branch is not taken, the assertion is silently skipped and the test still passes, which hides bugs. Asserting unconditionally makes every run check the same thing.

Instead, write a separate test for each case, or use `test.each` / `test.for` with the expected value as part of the test data, so each case asserts unconditionally (see the examples below). If the condition is intentional, enable the `expectAssertions` option and call `expect.assertions()` so the test fails when the expected assertions do not run.

## Rule Details

This rule aims to prevent false positive test results by highlighting conditional expect statements.

Examples of **incorrect** code for this rule:

```ts
test('foo', () => {
  if (false) {
    expect(1).toBe(1)
  }
})

test.for([null, { bar: 'baz' }])('quux', (value) => {
  const expected = value === null ? expected : expect.stringContaining(expected)
  expect(actual).toEqual(expected)
})

test('might throw', () => {
  try {
    funcThatMightThrow()
  } catch (e) {
    expect(e.message).toEqual('oops')
  }
})
```

Examples of **correct** code for this rule:

```ts
test('foo', () => {
  expect(1).toBe(1)
})

test.for([null, expect.objectContaining({ bar: 'baz' })])(
  'quux',
  (expected) => {
    expect(actual).toEqual(expected)
  },
)

test('throws with specific message', () => {
  try {
    funcThatThrows()
    expect.fail('Error should have been thrown')
  } catch (e) {
    expect(e.message).toEqual('oops')
  }
})
```

## Options

<!-- begin auto-generated rule options list -->

| Name               | Description                                                      | Type    | Default |
| :----------------- | :--------------------------------------------------------------- | :------ | :------ |
| `expectAssertions` | Enable/disable whether expect.assertions() is taken into account | Boolean | `false` |

<!-- end auto-generated rule options list -->

#### expectAssertions

```json
{
  "rules": {
    "vitest/no-conditional-expect": ["error", { "expectAssertions": true }]
  }
}
```

Enable/disable whether to take the usage of `expect.assertions()` into account. Setting this to true will allow conditional expressions only if a call to `expect.assertions()` is also made.

```ts
test('foo', () => {
  expect.assertions(1)

  if (true) {
    expect(1).toBe(1)
  }
})
```
