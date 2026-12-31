import rule from '../src/rules/valid-expect'
import { ruleTester } from './ruleTester'

ruleTester.run(rule.name, rule, {
  valid: [
    'expect.hasAssertions',
    'expect.hasAssertions()',
    'expect.assert(value)',
    'expect.assert.isDefined(value)',
    'expect.assert.exists(value)',
    'expect.any(String)',
    'expect.anything()',
    'expect.arrayContaining([1])',
    'expect.closeTo(1, 2)',
    'expect.objectContaining({ id: 1 })',
    'expect.schemaMatching(schema)',
    'expect.stringContaining("value")',
    'expect.stringMatching(/value/)',
    'expect.toBeOneOf([1, 2])',
    'expect.toSatisfy(value => value > 0)',
    'expect.not.arrayContaining([1])',
    'expect.not.closeTo(1, 2)',
    'expect.not.objectContaining({ id: 1 })',
    'expect.not.schemaMatching(schema)',
    'expect.not.stringContaining("value")',
    'expect.not.stringMatching(/value/)',
    'expect.not.toBeOneOf([1, 2])',
    'expect.not.toSatisfy(value => value > 0)',
    'expect.soft("something").toEqual("else");',
    'expect.soft("something").not.toEqual("else");',
    'expect.poll(() => "something").toEqual("else");',
    'expect.poll(() => "something", { timeout: 500 }).toEqual("else");',
    'expect.poll(() => "something", { interval: 50, timeout: 500 }).not.toEqual("else");',
    'expect.element(element).toBeInTheDocument();',
    'expect.element(element, { timeout: 500 }).toBeInTheDocument();',
    'expect("something").toEqual("else");',
    'expect(true).toBeDefined();',
    'expect([1, 2, 3]).toEqual([1, 2, 3]);',
    'expect(undefined).not.toBeDefined();',
    'test("valid-expect", () => { return expect(Promise.resolve(2)).resolves.toBeDefined(); });',
    'test("valid-expect", () => { return expect(Promise.reject(2)).rejects.toBeDefined(); });',
    'test("valid-expect", async () => { await expect(Promise.resolve(2)).not.resolves.toBeDefined(); });',
    'await expect(expect(promise).resolves.toBe(2) as PromiseLike<unknown>).rejects.toThrow()',
    'await expect(<Promise<void>>expect(promise).resolves.toBe(1)).resolves.toBeDefined()',
    'await expect(expect(promise).resolves.toBe(2) satisfies Promise<void>).rejects.toThrow()',
    'test("nested", () => { return expect((expect(promise).resolves.toBe(1) as Promise<void>)!).resolves.toBeDefined(); });',
    'test("valid-expect", async () => { await expect(expect(promise).resolves.toBe(2)).rejects.toThrow(); });',
    'test("valid-expect", async () => { await expect(expect(promise).resolves.toBe(2), "message").rejects.toThrow(); });',
    'test("valid-expect", () => { return expect(expect(promise).resolves.toBe(1)).resolves.toBeDefined(); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).not.rejects.toBeDefined(); });',
    'test("valid-expect", () => { return expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
    'test("valid-expect", () => { return expect(Promise.resolve(2)).rejects.not.toBeDefined(); });',
    'test("valid-expect", function () { return expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
    'test("valid-expect", function () { return expect(Promise.resolve(2)).rejects.not.toBeDefined(); });',
    'test("valid-expect", function () { return Promise.resolve(expect(Promise.resolve(2)).resolves.not.toBeDefined()); });',
    'test("valid-expect", function () { return Promise.resolve(expect(Promise.resolve(2)).rejects.not.toBeDefined()); });',
    'test("valid-expect", () => expect(Promise.resolve(2)).resolves.toBeDefined());',
    'test("valid-expect", () => expect(Promise.reject(2)).rejects.toBeDefined());',
    'test("valid-expect", () => expect(Promise.reject(2)).resolves.not.toBeDefined());',
    'test("valid-expect", () => expect(Promise.reject(2)).rejects.not.toBeDefined());',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined(); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).rejects.not.toBeDefined(); });',
    'test("valid-expect", async function () { await expect(Promise.reject(2)).resolves.not.toBeDefined(); });',
    'test("valid-expect", async function () { await expect(Promise.reject(2)).rejects.not.toBeDefined(); });',
    'test("valid-expect", async () => { await Promise.resolve(expect(Promise.reject(2)).rejects.not.toBeDefined()); });',
    'test("valid-expect", async () => { await Promise.reject(expect(Promise.reject(2)).rejects.not.toBeDefined()); });',
    'test("valid-expect", async () => { await Promise.all([expect(Promise.reject(2)).rejects.not.toBeDefined(), expect(Promise.reject(2)).rejects.not.toBeDefined()]); });',
    'test("valid-expect", async () => { await Promise.race([expect(Promise.reject(2)).rejects.not.toBeDefined(), expect(Promise.reject(2)).rejects.not.toBeDefined()]); });',
    'test("valid-expect", async () => { await Promise.allSettled([expect(Promise.reject(2)).rejects.not.toBeDefined(), expect(Promise.reject(2)).rejects.not.toBeDefined()]); });',
    'test("valid-expect", async () => { await Promise.any([expect(Promise.reject(2)).rejects.not.toBeDefined(), expect(Promise.reject(2)).rejects.not.toBeDefined()]); });',
    'test("valid-expect", async () => { return expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")); });',
    'test("valid-expect", async () => { return expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).then(() => console.log("another valid case")); });',
    'test("valid-expect", async () => { return expect(Promise.reject(2)).resolves.not.toBeDefined().catch(() => console.log("valid-case")); });',
    'test("valid-expect", async () => { return expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).catch(() => console.log("another valid case")); });',
    'test("valid-expect", async () => { return expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => { expect(someMock).toHaveBeenCalledTimes(1); }); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).then(() => console.log("another valid case")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().catch(() => console.log("valid-case")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).catch(() => console.log("another valid case")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().then(() => { expect(someMock).toHaveBeenCalledTimes(1); }); });',
    'test("valid-expect", async () => { return expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("valid-case")); });',
    'test("valid-expect", async () => { return expect(Promise.resolve(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).finally(() => console.log("cleanup")); });',
    'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined().then(() => console.log("valid-case")).finally(() => console.log("cleanup")).then(() => console.log("after")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).rejects.not.toBeDefined().finally(() => console.log("cleanup")); });',
    'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("cleanup")).catch(() => console.log("recover")); });',
    'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("cleanup 1")).finally(() => console.log("cleanup 2")); });',
    'test("valid-expect", async () => { await expect(Promise.reject(2)).resolves.not.toBeDefined().catch(() => console.log("recover")).finally(() => console.log("cleanup")); });',
    'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("cleanup")); });',
    ` test("valid-expect", () => {
           return expect(functionReturningAPromise()).resolves.toEqual(1).then(() => {
             return expect(Promise.resolve(2)).resolves.toBe(1);
           });
         });
       `,
    ` test("valid-expect", () => {
           return expect(functionReturningAPromise()).resolves.toEqual(1).then(async () => {
             await expect(Promise.resolve(2)).resolves.toBe(1);
           });
         });
    `,
    ` test("valid-expect", () => {
           return expect(functionReturningAPromise()).resolves.toEqual(1).then(() => expect(Promise.resolve(2)).resolves.toBe(1));
         });
       `,
    ` expect.extend({
           toResolve(obj) {
             return this.isNot
               ? expect(obj).toBe(true)
               : expect(obj).resolves.not.toThrow();
           }
         });
       `,
    ` expect.extend({
          toResolve(obj) {
            return this.isNot
              ? expect(obj).resolves.not.toThrow()
              : expect(obj).toBe(true);
          }
        });
      `,
    ` expect.extend({
      toResolve(obj) {
     return this.isNot
       ? expect(obj).toBe(true)
       : anotherCondition
       ? expect(obj).resolves.not.toThrow()
       : expect(obj).toBe(false)
      }
    });
     `,
    'expect(value, "message").toBe(1);',
    'expect(value, `message`).toBe(1);',
    'const message = "message"; expect(value, `${message}`).toBe(1);',
    `it('example', () => {
   expect("foo bar").to.include("foo");
});
`,
    `it('example', () => {
   expect("hey").to.have.property("foo", "bar")
});
`,
    `it('example', () => {
   expect("hey").to.be.a("string")
});
`,
    `it('example', () => {
   expect("hello").to.be.a("string").and.contain("hell")
});
`,
    `it('example', () => {
   expect([1, 2, 3]).to.include.members([1, 2])
});
`,
    `it('example', () => {
   expect([1, 2, 3]).to.have.lengthOf.above(2)
});
`,
    `it('example', () => {
   expect([1, 2, 3]).to.have.lengthOf(3)
});
`,
    `it('example', () => {
   expect([1, 2, 3]).to.have.length.above(2)
});
`,
    `it('example', () => {
   expect(Foo).itself.to.respondTo("bar")
});
`,
    `it('example', () => {
   expect("hello").to.be.a("string").that.does.not.contain("world")
});
`,
    `it('example', async () => {
   await expect(Promise.resolve("hello")).resolves.to.be.a("string")
});
`,
    `it('example', async () => {
   await expect(Promise.resolve("hello")).resolves.to.be.a("string").and.contain("hell")
});
`,
    `it('example', () => {
   return expect(Promise.resolve("hello")).resolves.to.be.a("string").and.contain("hell")
});
`,
    `it('example', () => {
   expect("hello").not.to.be.an("array")
});
`,
    `it('example', () => {
   expect("hello").to.not.contain("world")
});
`,
    `it('example', () => {
   expect("hello").not.to.contain("world")
});
`,
    `it('example', () => {
   expect({ a: 1 }).to.deep.equal({ a: 1 })
});
`,
    `it('example', () => {
   expect({ a: 1 }).to.have.any.keys("a", "b")
});
`,
    {
      code: 'expect(1).toBe(2);',
      options: [{ maxArgs: 2 }],
    },
    {
      code: 'expect(1, "1 !== 2").toBe(2);',
      options: [{ maxArgs: 2 }],
    },
    {
      code: 'test("valid-expect", () => { expect(2).not.toBe(2); });',
      options: [{ asyncMatchers: ['toRejectWith'] }],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.reject(2)).toRejectWith(2); });',
      options: [{ asyncMatchers: ['toResolveWith'] }],
    },
    {
      code: 'test("valid-expect", async () => { await expect(Promise.resolve(2)).toResolve(); });',
      options: [{ asyncMatchers: ['toResolveWith'] }],
    },
    {
      code: 'test("valid-expect", async () => { expect(Promise.resolve(2)).toResolve(); });',
      options: [{ asyncMatchers: ['toResolveWith'] }],
    },
    {
      code: `expectTypeOf().returns.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().branded.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().asserts.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().constructorParameters.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().parameters.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().thisParameter.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().guards.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().instance.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf().items.toMatchTypeOf();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf(Promise.resolve(1)).resolves.toEqualTypeOf<number>();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    {
      code: `expectTypeOf(Promise.resolve({ a: 1 })).resolves.not.toEqualTypeOf<string>();`,
      settings: {
        vitest: {
          typecheck: true,
        },
      },
    },
    // stored in a variable that is awaited or returned later
    `test("rejects", async () => {
      const assertion = expect(promise).rejects.toThrow();
      await vi.advanceTimersByTimeAsync(1000);
      await assertion;
    });`,
    `test("rejects", () => {
      const assertion = expect(promise).rejects.toThrow();
      vi.runAllTimers();
      return assertion;
    });`,
    `test("rejects", async () => {
      const assertion = expect(promise).rejects.toThrow();
      await Promise.all([assertion, vi.runAllTimersAsync()]);
    });`,
    `test("rejects", async () => {
      const assertions = Promise.all([
        expect(first).rejects.toThrow(),
        expect(second).resolves.toBe(1),
      ]);
      await vi.runAllTimersAsync();
      await assertions;
    });`,
    `test("settles", async () => {
      const assertion = fails
        ? expect(promise).rejects.toThrow()
        : expect(promise).resolves.toBe(1);
      await vi.runAllTimersAsync();
      await assertion;
    });`,
    {
      code: `test("rejects", async () => {
        const assertion = expect(promise).rejects.toThrow();
        await vi.runAllTimersAsync();
        await assertion;
      });`,
      options: [{ alwaysAwait: true }],
    },
  ],
  invalid: [
    {
      code: 'test("nested", async () => { expect(expect(promise).resolves.toBe(2) as Promise<void>).rejects.toThrow(); });',
      output:
        'test("nested", async () => { await expect(expect(promise).resolves.toBe(2) as Promise<void>).rejects.toThrow(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'test("nested", async () => { expect(expect(promise).resolves.toBe(1) as unknown).toBeDefined(); });',
      output:
        'test("nested", async () => { expect(await expect(promise).resolves.toBe(1) as unknown).toBeDefined(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'test("valid-expect", async () => { expect(expect(promise).resolves.toBe(2), "message").rejects.toThrow(); });',
      output:
        'test("valid-expect", async () => { await expect(expect(promise).resolves.toBe(2), "message").rejects.toThrow(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'test("valid-expect", async () => { expect(expect(promise).resolves.toBe(1), `hello ${name}`).resolves.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(expect(promise).resolves.toBe(1), `hello ${name}`).resolves.toBeDefined(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'test("valid-expect", async () => { expect(expect(promise).resolves.toBe(2)).rejects.toThrow(); });',
      output:
        'test("valid-expect", async () => { await expect(expect(promise).resolves.toBe(2)).rejects.toThrow(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'test("valid-expect", async () => { expect(expect(promise).resolves.toBe(1)).toBeDefined(); });',
      output:
        'test("valid-expect", async () => { expect(await expect(promise).resolves.toBe(1)).toBeDefined(); });',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect().toBe(2);',
      options: [{ minArgs: undefined, maxArgs: undefined }],
      errors: [
        {
          messageId: 'notEnoughArgs',
          data: {
            s: '',
            amount: 1,
          },
        },
      ],
    },
    {
      code: 'expect.soft().toBe(2);',
      errors: [
        {
          endColumn: 13,
          column: 12,
          messageId: 'notEnoughArgs',
        },
      ],
    },
    {
      code: 'expect.soft(1, 2).toBe(2);',
      errors: [{ messageId: 'tooManyArgs' }],
    },
    {
      code: 'expect().toBe(true);',
      errors: [
        {
          endColumn: 8,
          column: 7,
          messageId: 'notEnoughArgs',
          data: {
            s: '',
            amount: 1,
          },
        },
      ],
    },
    {
      code: 'expect().toEqual("something");',
      errors: [
        {
          endColumn: 8,
          column: 7,
          messageId: 'notEnoughArgs',
          data: {
            s: '',
            amount: 1,
          },
        },
      ],
    },
    {
      code: 'expect("something", "else", "entirely").toEqual("something");',
      options: [{ maxArgs: 2 }],
      errors: [
        {
          endColumn: 40,
          column: 29,
          messageId: 'tooManyArgs',
          data: {
            s: 's',
            amount: 2,
          },
        },
      ],
    },
    {
      code: 'expect("something", "else", "entirely").toEqual("something");',
      options: [{ maxArgs: 2, minArgs: 2 }],
      errors: [
        {
          endColumn: 40,
          column: 29,
          messageId: 'tooManyArgs',
          data: {
            s: 's',
            amount: 2,
          },
        },
      ],
    },
    {
      code: 'expect("something", "else", "entirely").toEqual("something");',
      options: [{ maxArgs: 2, minArgs: 1 }],
      errors: [
        {
          endColumn: 40,
          column: 29,
          messageId: 'tooManyArgs',
          data: {
            s: 's',
            amount: 2,
          },
        },
      ],
    },
    {
      code: 'expect("something").toEqual("something");',
      options: [{ minArgs: 2 }],
      errors: [
        {
          endColumn: 8,
          column: 7,
          messageId: 'notEnoughArgs',
          data: {
            s: 's',
            amount: 2,
          },
        },
      ],
    },
    {
      code: 'expect("something", "else").toEqual("something");',
      options: [{ maxArgs: 1, minArgs: 3 }],
      errors: [
        {
          endColumn: 8,
          column: 7,
          messageId: 'notEnoughArgs',
          data: {
            s: 's',
            amount: 3,
          },
        },
      ],
    },
    // expect() 2nd argument to be a string literal
    {
      code: 'expect("something", true).toEqual("something");',
      errors: [
        {
          endColumn: 26,
          column: 21,
          messageId: 'tooManyArgs',
        },
      ],
    },
    {
      code: 'expect("something", 12).toEqual("something");',
      errors: [
        {
          endColumn: 24,
          column: 21,
          messageId: 'tooManyArgs',
        },
      ],
    },
    {
      code: 'expect("something", {}).toEqual("something");',
      errors: [
        {
          endColumn: 24,
          column: 21,
          messageId: 'tooManyArgs',
        },
      ],
    },
    {
      code: 'expect("something", []).toEqual("something");',
      errors: [
        {
          endColumn: 24,
          column: 21,
          messageId: 'tooManyArgs',
        },
      ],
    },
    // expect(value, "string literal") is valid, but expect(value, variable) is not
    // because the AST does not have type information for variables
    {
      code: `const message = "message";
      expect(1, message).toBe(2);`,
      errors: [
        {
          endColumn: 25,
          column: 17,
          messageId: 'tooManyArgs',
        },
      ],
    },
    {
      code: 'expect("something");',
      errors: [{ endColumn: 20, column: 1, messageId: 'matcherNotFound' }],
    },
    {
      code: 'expect.soft("something");',
      errors: [{ endColumn: 25, column: 1, messageId: 'matcherNotFound' }],
    },
    {
      code: 'expect.poll(() => value);',
      errors: [{ messageId: 'matcherNotFound' }],
    },
    {
      code: 'expect.element(element);',
      errors: [{ messageId: 'matcherNotFound' }],
    },
    {
      code: 'expect();',
      errors: [{ endColumn: 9, column: 1, messageId: 'matcherNotFound' }],
    },
    {
      code: 'expect(true).toBeDefined;',
      errors: [
        {
          endColumn: 25,
          column: 14,
          messageId: 'matcherNotCalled',
        },
      ],
    },
    {
      code: 'expect(true).not.toBeDefined;',
      errors: [
        {
          endColumn: 29,
          column: 18,
          messageId: 'matcherNotCalled',
        },
      ],
    },
    {
      code: 'expect(true).nope.toBeDefined;',
      errors: [
        {
          endColumn: 30,
          column: 19,
          messageId: 'matcherNotCalled',
        },
      ],
    },
    {
      code: 'expect(true).nope.toBeDefined();',
      errors: [
        {
          endColumn: 32,
          column: 1,
          messageId: 'modifierUnknown',
        },
      ],
    },
    {
      code: 'expect(true).not.resolves.toBeDefined();',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect(true).not.rejects.toBeDefined();',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect(Promise.resolve(1)).to.resolves.toBe(1);',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect(Promise.reject(1)).to.rejects.toBe(1);',
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect(true).not.not.toBeDefined();',
      errors: [
        {
          endColumn: 35,
          column: 1,
          messageId: 'modifierUnknown',
        },
      ],
    },
    {
      code: 'expectTypeOf(value).to.toMatchTypeOf();',
      settings: {
        vitest: {
          typecheck: true,
        },
      },
      errors: [{ messageId: 'modifierUnknown' }],
    },
    {
      code: 'expect(true).resolves.not.exactly.toBeDefined();',
      errors: [
        {
          endColumn: 48,
          column: 1,
          messageId: 'modifierUnknown',
        },
      ],
    },
    {
      code: 'expect("hello").to.be("string").that.does.not.contain("world");',
      errors: [{ messageId: 'modifierUnknown' }],
    },
    {
      code: 'expect("hello").to.be.a("string").that.foo.not.contain("world");',
      errors: [{ messageId: 'modifierUnknown' }],
    },
    {
      code: 'expect().to.be.a("string");',
      errors: [
        {
          messageId: 'notEnoughArgs',
        },
      ],
    },
    {
      code: 'expect(value, badSecondArg).to.be.a("string");',
      errors: [
        {
          messageId: 'tooManyArgs',
        },
      ],
    },
    {
      code: 'expect(true).resolves;',
      errors: [
        {
          endColumn: 22,
          column: 14,
          messageId: 'matcherNotFound',
        },
      ],
    },
    {
      code: 'expect(true).rejects;',
      errors: [
        {
          endColumn: 21,
          column: 14,
          messageId: 'matcherNotFound',
        },
      ],
    },
    {
      code: 'expect(true).not;',
      errors: [
        {
          endColumn: 17,
          column: 14,
          messageId: 'matcherNotFound',
        },
      ],
    },
    {
      code: 'expect(Promise.resolve(2)).resolves.toBeDefined();',
      errors: [
        {
          column: 1,
          endColumn: 50,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'expect(Promise.resolve(2)).rejects.toBeDefined();',
      errors: [
        {
          column: 1,
          endColumn: 49,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `expect(Promise.resolve("hey")).resolves.to.be.a("string")`,
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: `expect(Promise.resolve("hello")).resolves.to.be.a("string").and.contain("hell")`,
      errors: [{ messageId: 'asyncMustBeAwaited' }],
    },
    {
      code: 'expect(Promise.resolve(2)).resolves.toBeDefined();',
      options: [{ alwaysAwait: true }],
      errors: [
        {
          column: 1,
          endColumn: 50,
          messageId: 'asyncMustBeAwaited',
        },
      ],
    },
    {
      code: `
     expect.extend({
       toResolve(obj) {
      this.isNot
        ? expect(obj).toBe(true)
        : expect(obj).resolves.not.toThrow();
       }
     });
      `,
      output: `
     expect.extend({
       async toResolve(obj) {
      this.isNot
        ? expect(obj).toBe(true)
        : await expect(obj).resolves.not.toThrow();
       }
     });
      `,
      errors: [
        {
          column: 11,
          endColumn: 45,
          messageId: 'asyncMustBeAwaited',
        },
      ],
    },
    {
      code: `
     expect.extend({
       toResolve(obj) {
      this.isNot
        ? expect(obj).resolves.not.toThrow()
        : expect(obj).toBe(true);
       }
     });
      `,
      output: `
     expect.extend({
       async toResolve(obj) {
      this.isNot
        ? await expect(obj).resolves.not.toThrow()
        : expect(obj).toBe(true);
       }
     });
      `,
      errors: [
        {
          column: 11,
          endColumn: 45,
          messageId: 'asyncMustBeAwaited',
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).resolves.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.toBeDefined(); });',
      errors: [
        {
          column: 30,
          endColumn: 79,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).toResolve(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).toResolve(); });',
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
          line: 1,
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).toResolve(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).toResolve(); });',
      options: [{ asyncMatchers: undefined }],
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
          line: 1,
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).toReject(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).toReject(); });',
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
          line: 1,
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).not.toReject(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).not.toReject(); });',
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
          line: 1,
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
      errors: [
        {
          column: 30,
          endColumn: 83,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).rejects.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).rejects.toBeDefined(); });',
      errors: [
        {
          column: 30,
          endColumn: 78,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.resolve(2)).rejects.not.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).rejects.not.toBeDefined(); });',
      errors: [
        {
          column: 30,
          endColumn: 82,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", async () => { expect(Promise.resolve(2)).resolves.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.toBeDefined(); });',
      errors: [
        {
          column: 36,
          endColumn: 85,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", async () => { expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined(); });',
      errors: [
        {
          column: 36,
          endColumn: 89,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.reject(2)).toRejectWith(2); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.reject(2)).toRejectWith(2); });',
      options: [{ asyncMatchers: ['toRejectWith'] }],
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
        },
      ],
    },
    {
      code: 'test("valid-expect", () => { expect(Promise.reject(2)).rejects.toBe(2); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.reject(2)).rejects.toBe(2); });',
      options: [{ asyncMatchers: ['toRejectWith'] }],
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 30,
        },
      ],
    },
    {
      code: `
       test("valid-expect", async () => {
      expect(Promise.resolve(2)).resolves.not.toBeDefined();
      expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      output: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(2)).resolves.not.toBeDefined();
      await expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      errors: [
        {
          line: 3,
          column: 7,
          endColumn: 60,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
        {
          line: 4,
          column: 7,
          endColumn: 55,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(2)).resolves.not.toBeDefined();
      expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      output: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(2)).resolves.not.toBeDefined();
      await expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      errors: [
        {
          line: 4,
          column: 7,
          endColumn: 55,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", async () => {
      expect(Promise.resolve(2)).resolves.not.toBeDefined();
      return expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      output: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(2)).resolves.not.toBeDefined();
      await expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      options: [{ alwaysAwait: true }],
      errors: [
        {
          line: 3,
          column: 7,
          endColumn: 60,
          messageId: 'asyncMustBeAwaited',
        },
        {
          line: 4,
          column: 14,
          endColumn: 62,
          messageId: 'asyncMustBeAwaited',
        },
      ],
    },
    {
      code: `
       test("valid-expect", async () => {
      expect(Promise.resolve(2)).resolves.not.toBeDefined();
      return expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      output: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(2)).resolves.not.toBeDefined();
      return expect(Promise.resolve(1)).rejects.toBeDefined();
       });
     `,
      errors: [
        {
          line: 3,
          column: 7,
          endColumn: 60,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", () => {
      Promise.x(expect(Promise.resolve(2)).resolves.not.toBeDefined());
       });
     `,
      output: `
       test("valid-expect", async () => {
      await Promise.x(expect(Promise.resolve(2)).resolves.not.toBeDefined());
       });
     `,
      errors: [
        {
          line: 3,
          column: 7,
          endColumn: 71,
          messageId: 'promisesWithAsyncAssertionsMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
     test("valid-expect", () => {
       Promise.resolve(expect(Promise.resolve(2)).resolves.not.toBeDefined());
     });
      `,
      output: `
     test("valid-expect", async () => {
       await Promise.resolve(expect(Promise.resolve(2)).resolves.not.toBeDefined());
     });
      `,
      options: [{ alwaysAwait: true }],
      errors: [
        {
          line: 3,
          column: 8,
          endColumn: 78,
          messageId: 'promisesWithAsyncAssertionsMustBeAwaited',
        },
      ],
    },
    {
      code: `
     test("valid-expect", () => {
      Promise.all([
        expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]);
       });
       `,
      output: `
     test("valid-expect", async () => {
      await Promise.all([
        expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]);
       });
       `,
      errors: [
        {
          line: 3,
          column: 7,
          endLine: 6,
          endColumn: 9,
          messageId: 'promisesWithAsyncAssertionsMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
     test("valid-expect", () => {
      Promise.x([
        expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]);
       });`,
      output: `
     test("valid-expect", async () => {
      await Promise.x([
        expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]);
       });`,
      errors: [
        {
          line: 3,
          column: 7,
          endLine: 6,
          endColumn: 9,
          messageId: 'promisesWithAsyncAssertionsMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", () => {
      const assertions = [
        expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]
       });
     `,
      output: `
       test("valid-expect", async () => {
      const assertions = [
        await expect(Promise.resolve(2)).resolves.not.toBeDefined(),
        await expect(Promise.resolve(3)).resolves.not.toBeDefined(),
      ]
       });
     `,
      errors: [
        {
          line: 4,
          column: 9,
          endLine: 4,
          endColumn: 62,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
        {
          line: 5,
          column: 9,
          endLine: 5,
          endColumn: 62,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
     test("valid-expect", () => {
       const assertions = [
      expect(Promise.resolve(2)).toResolve(),
      expect(Promise.resolve(3)).toReject(),
       ]
     });
      `,
      output: `
     test("valid-expect", async () => {
       const assertions = [
      await expect(Promise.resolve(2)).toResolve(),
      await expect(Promise.resolve(3)).toReject(),
       ]
     });
      `,
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 7,
          line: 4,
        },
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 7,
          line: 5,
        },
      ],
    },
    {
      code: `
       test("valid-expect", () => {
      const assertions = [
        expect(Promise.resolve(2)).not.toResolve(),
        expect(Promise.resolve(3)).resolves.toReject(),
      ]
       });
     `,
      output: `
       test("valid-expect", async () => {
      const assertions = [
        await expect(Promise.resolve(2)).not.toResolve(),
        await expect(Promise.resolve(3)).resolves.toReject(),
      ]
       });
     `,
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 9,
          line: 4,
        },
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          column: 9,
          line: 5,
        },
      ],
    },
    {
      code: 'expect(Promise.resolve(2)).resolves.toBe;',
      errors: [
        {
          column: 37,
          endColumn: 41,
          messageId: 'matcherNotCalled',
        },
      ],
    },
    {
      code: `
       test("valid-expect", () => {
      return expect(functionReturningAPromise()).resolves.toEqual(1).then(() => {
        expect(Promise.resolve(2)).resolves.toBe(1);
      });
       });
     `,
      output: `
       test("valid-expect", () => {
      return expect(functionReturningAPromise()).resolves.toEqual(1).then(async () => {
        await expect(Promise.resolve(2)).resolves.toBe(1);
      });
       });
     `,
      errors: [
        {
          line: 4,
          column: 9,
          endLine: 4,
          endColumn: 52,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", () => {
      return expect(functionReturningAPromise()).resolves.toEqual(1).then(async () => {
        await expect(Promise.resolve(2)).resolves.toBe(1);
        expect(Promise.resolve(4)).resolves.toBe(4);
      });
       });
     `,
      output: `
       test("valid-expect", () => {
      return expect(functionReturningAPromise()).resolves.toEqual(1).then(async () => {
        await expect(Promise.resolve(2)).resolves.toBe(1);
        await expect(Promise.resolve(4)).resolves.toBe(4);
      });
       });
     `,
      errors: [
        {
          line: 5,
          column: 9,
          endLine: 5,
          endColumn: 52,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    {
      code: `
       test("valid-expect", async () => {
      await expect(Promise.resolve(1));
       });
     `,
      errors: [{ endColumn: 39, column: 13, messageId: 'matcherNotFound' }],
    },
    {
      code: 'test("valid-expect", async () => { expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("cleanup")); });',
      output:
        'test("valid-expect", async () => { await expect(Promise.resolve(2)).resolves.not.toBeDefined().finally(() => console.log("cleanup")); });',
      errors: [
        {
          column: 36,
          endColumn: 127,
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
        },
      ],
    },
    // stored in a variable, but never awaited
    {
      code: `test("rejects", async () => {
        const assertion = expect(promise).rejects.toThrow();
        await vi.runAllTimersAsync();
      });`,
      output: `test("rejects", async () => {
        const assertion = await expect(promise).rejects.toThrow();
        await vi.runAllTimersAsync();
      });`,
      errors: [
        {
          messageId: 'asyncMustBeAwaited',
          data: { orReturned: ' or returned' },
          line: 2,
          column: 27,
        },
      ],
    },
    {
      code: `test("rejects", async () => {
        const assertion = expect(promise).rejects.toThrow();
        assertions.push(assertion);
        await other;
      });`,
      output: `test("rejects", async () => {
        const assertion = await expect(promise).rejects.toThrow();
        assertions.push(assertion);
        await other;
      });`,
      errors: [{ messageId: 'asyncMustBeAwaited', line: 2, column: 27 }],
    },
    {
      code: `test("rejects", async () => {
        const assertion = expect(promise).rejects.toThrow();
        return assertion;
      });`,
      output: `test("rejects", async () => {
        const assertion = await expect(promise).rejects.toThrow();
        return assertion;
      });`,
      options: [{ alwaysAwait: true }],
      errors: [{ messageId: 'asyncMustBeAwaited', line: 2, column: 27 }],
    },
  ],
})
