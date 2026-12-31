import { AST_NODE_TYPES, TSESLint, TSESTree } from '@typescript-eslint/utils'
import {
  createEslintRule,
  FunctionExpression,
  getAccessorValue,
  isFunction,
  isSupportedAccessor,
} from '../utils'
import {
  type KnownMemberExpressionProperty,
  parseVitestFnCall,
  parseVitestFnCallWithReason,
} from '../utils/parse-vitest-fn-call'
import { ModifierName } from '../utils/types'
import { parsePluginSettings } from '../utils/parse-plugin-settings'

const RULE_NAME = 'valid-expect'
export type MESSAGE_IDS =
  | 'tooManyArgs'
  | 'notEnoughArgs'
  | 'modifierUnknown'
  | 'matcherNotFound'
  | 'matcherNotCalled'
  | 'asyncMustBeAwaited'
  | 'promisesWithAsyncAssertionsMustBeAwaited'

const defaultAsyncMatchers = ['toReject', 'toResolve']

const hasPromiseModifier = (modifiers: KnownMemberExpressionProperty[]) =>
  modifiers.some((modifier) => {
    const name = getAccessorValue(modifier)
    return name === ModifierName.resolves || name === ModifierName.rejects
  })

/**
 * Async assertions might be called in Promise
 * methods like `Promise.x(expect1)` or `Promise.x([expect1, expect2])`.
 * If that's the case, Promise node have to be awaited or returned.
 *
 * @Returns CallExpressionNode
 */
const getPromiseCallExpressionNode = (node: TSESTree.Node) => {
  if (
    node.type === AST_NODE_TYPES.ArrayExpression &&
    node.parent.type === AST_NODE_TYPES.CallExpression
  )
    node = node.parent

  if (
    node.type === AST_NODE_TYPES.CallExpression &&
    node.callee.type === AST_NODE_TYPES.MemberExpression &&
    isSupportedAccessor(node.callee.object, 'Promise')
  )
    return node

  return null
}

const promiseArrayExceptionKey = ({ start, end }: TSESTree.SourceLocation) =>
  `${start.line}:${start.column}-${end.line}:${end.column}`

const getNormalizeFunctionExpression = (
  functionExpression: FunctionExpression,
):
  | TSESTree.PropertyComputedName
  | TSESTree.PropertyNonComputedName
  | FunctionExpression => {
  if (
    functionExpression.parent.type === AST_NODE_TYPES.Property &&
    functionExpression.type === AST_NODE_TYPES.FunctionExpression
  )
    return functionExpression.parent

  return functionExpression
}

const promiseChainMethods = new Set(['catch', 'finally', 'then'])

const findTopMostMatcherCallExpression = (
  node: TSESTree.CallExpression,
): TSESTree.CallExpression => {
  let currentNode: TSESTree.Node = node
  let topMostMatcherCallExpression = node

  while (
    currentNode.parent?.type === AST_NODE_TYPES.MemberExpression &&
    currentNode.parent.object === currentNode &&
    isSupportedAccessor(currentNode.parent.property)
  ) {
    if (promiseChainMethods.has(getAccessorValue(currentNode.parent.property)))
      break

    currentNode = currentNode.parent

    if (
      currentNode.parent?.type === AST_NODE_TYPES.CallExpression &&
      currentNode.parent.callee === currentNode
    ) {
      topMostMatcherCallExpression = currentNode.parent
      currentNode = currentNode.parent
    }
  }

  return topMostMatcherCallExpression
}

function getParentIfThenified(
  node: TSESTree.CallExpression,
): TSESTree.CallExpression {
  const grandParentNode = node.parent?.parent

  if (
    grandParentNode?.type === AST_NODE_TYPES.CallExpression &&
    grandParentNode.callee.type === AST_NODE_TYPES.MemberExpression &&
    isSupportedAccessor(grandParentNode.callee.property) &&
    promiseChainMethods.has(getAccessorValue(grandParentNode.callee.property))
  )
    return getParentIfThenified(grandParentNode)

  return node
}

const findPromiseCallExpressionNode = (node: TSESTree.Node) =>
  node.parent?.parent &&
  [AST_NODE_TYPES.CallExpression, AST_NODE_TYPES.ArrayExpression].includes(
    node.parent.type,
  )
    ? getPromiseCallExpressionNode(node.parent)
    : null

const findFirstFunctionExpression = ({
  parent,
}: TSESTree.Node): FunctionExpression | null => {
  if (!parent) return null

  return isFunction(parent) ? parent : findFirstFunctionExpression(parent)
}

const isAcceptableReturnNode = (
  node: TSESTree.Node,
  allowReturn: boolean,
): node is
  | TSESTree.ConditionalExpression
  | TSESTree.ArrowFunctionExpression
  | TSESTree.AwaitExpression
  | TSESTree.ReturnStatement => {
  if (allowReturn && node.type === AST_NODE_TYPES.ReturnStatement) return true

  if (node.type === AST_NODE_TYPES.ConditionalExpression)
    return isAcceptableReturnNode(node.parent, allowReturn)

  return [
    AST_NODE_TYPES.ArrowFunctionExpression,
    AST_NODE_TYPES.AwaitExpression,
  ].includes(node.type)
}

export default createEslintRule<
  [
    Partial<{
      alwaysAwait: boolean
      asyncMatchers: string[]
      minArgs: number
      maxArgs: number
    }>,
  ],
  MESSAGE_IDS
>({
  name: RULE_NAME,
  meta: {
    docs: {
      description: 'enforce valid `expect()` usage',
      recommended: false,
    },
    messages: {
      tooManyArgs: 'Expect takes at most {{ amount}} argument{{ s }}',
      notEnoughArgs: 'Expect requires at least {{ amount }} argument{{ s }}',
      modifierUnknown: 'Expect has an unknown modifier',
      matcherNotFound: 'Expect must have a corresponding matcher call',
      matcherNotCalled: 'Matchers must be called to assert',
      asyncMustBeAwaited: 'Async assertions must be awaited{{ orReturned }}',
      promisesWithAsyncAssertionsMustBeAwaited:
        'Promises which return async assertions must be awaited{{ orReturned }}',
    },
    type: 'suggestion',
    fixable: 'code',
    schema: [
      {
        type: 'object',
        properties: {
          alwaysAwait: {
            description: 'Require awaiting every async assertion.',
            type: 'boolean',
          },
          asyncMatchers: {
            description: 'Matchers that should be considered async assertions.',
            type: 'array',
            items: { type: 'string' },
          },
          minArgs: {
            description: 'Minimum number of arguments allowed for `expect`.',
            type: 'number',
            minimum: 1,
          },
          maxArgs: {
            description: 'Maximum number of arguments allowed for `expect`.',
            type: 'number',
            minimum: 1,
          },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [
      {
        alwaysAwait: false,
        asyncMatchers: defaultAsyncMatchers,
        minArgs: 1,
        maxArgs: 1,
      },
    ],
  },
  create: (
    context,
    [
      {
        alwaysAwait,
        asyncMatchers = defaultAsyncMatchers,
        minArgs = 1,
        maxArgs = 1,
      },
    ],
  ) => {
    const arrayExceptions = new Set<string>()
    const descriptors: Array<{
      node: TSESTree.Node
      messageId: Extract<
        MESSAGE_IDS,
        'asyncMustBeAwaited' | 'promisesWithAsyncAssertionsMustBeAwaited'
      >
    }> = []

    const pushPromiseArrayException = (loc: TSESTree.SourceLocation) =>
      arrayExceptions.add(promiseArrayExceptionKey(loc))

    /**
     * Promise method that accepts an array of promises,
     * (eg. Promise.all), will throw warnings for the each
     * unawaited or non-returned promise. To avoid throwing
     * multiple warnings, we check if there is a warning in
     * the given location.
     */
    const promiseArrayExceptionExists = (loc: TSESTree.SourceLocation) =>
      arrayExceptions.has(promiseArrayExceptionKey(loc))

    /**
     * An assertion can also be stored in a variable that is awaited or returned
     * later, for example to advance fake timers while it is pending.
     */
    const isAwaitedOrReturned = (parent: TSESTree.Node): boolean => {
      if (parent.type === AST_NODE_TYPES.ConditionalExpression)
        return isAwaitedOrReturned(parent.parent)

      if (parent.type !== AST_NODE_TYPES.VariableDeclarator)
        return isAcceptableReturnNode(parent, !alwaysAwait)

      return context.sourceCode
        .getDeclaredVariables(parent)
        .some(({ references }) =>
          references.some(({ identifier }) => {
            const promise =
              findPromiseCallExpressionNode(identifier) || identifier

            return isAcceptableReturnNode(promise.parent, !alwaysAwait)
          }),
        )
    }

    const findTopMostMemberExpression = (
      node: TSESTree.MemberExpression,
    ): TSESTree.MemberExpression => {
      let topMostMemberExpression = node
      let { parent } = node

      while (parent) {
        if (parent.type !== AST_NODE_TYPES.MemberExpression) break

        topMostMemberExpression = parent
        parent = parent.parent
      }
      return topMostMemberExpression
    }

    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCallWithReason(node, context)
        const settings = parsePluginSettings(context.settings)

        if (typeof vitestFnCall === 'string') {
          const reportingNode =
            node.parent.type === AST_NODE_TYPES.MemberExpression
              ? findTopMostMemberExpression(node.parent).property
              : node

          if (vitestFnCall === 'matcher-not-found') {
            context.report({
              messageId: 'matcherNotFound',
              node: reportingNode,
            })

            return
          }

          if (vitestFnCall === 'matcher-not-called') {
            context.report({
              messageId:
                isSupportedAccessor(reportingNode) &&
                Object.prototype.hasOwnProperty.call(
                  ModifierName,
                  getAccessorValue(reportingNode),
                )
                  ? 'matcherNotFound'
                  : 'matcherNotCalled',
              node: reportingNode,
            })
          }

          if (vitestFnCall === 'modifier-unknown') {
            context.report({
              messageId: 'modifierUnknown',
              node: reportingNode,
            })
            return
          }
          return
        } else if (
          vitestFnCall?.type === 'expectTypeOf' &&
          settings.typecheck
        ) {
          return
        } else if (vitestFnCall?.type !== 'expect') {
          return
        }

        const expect = vitestFnCall.expectCall

        if (!expect) return

        if (expect.arguments.length < minArgs) {
          const expectLength =
            expect.callee.loc.end.column - expect.loc.start.column

          const loc: TSESTree.SourceLocation = {
            start: {
              column: expect.loc.start.column + expectLength,
              line: expect.loc.start.line,
            },
            end: {
              column: expect.loc.start.column + expectLength + 1,
              line: expect.loc.start.line,
            },
          }

          context.report({
            messageId: 'notEnoughArgs',
            data: { amount: minArgs, s: minArgs === 1 ? '' : 's' },
            node: expect,
            loc,
          })
        }

        // Expect accepts a literal error message. Poll and element accept options.
        const secondArgument = expect.arguments[1]
        const acceptsSecondArgument =
          expect.arguments.length === 2 &&
          ((secondArgument.type === AST_NODE_TYPES.Literal &&
            typeof secondArgument.value === 'string') ||
            secondArgument.type === AST_NODE_TYPES.TemplateLiteral ||
            vitestFnCall.expectApiName === 'poll' ||
            vitestFnCall.expectApiName === 'element')

        if (expect.arguments.length > maxArgs && !acceptsSecondArgument) {
          const { start } = expect.arguments[maxArgs].loc
          const { end } = expect.arguments[expect.arguments.length - 1].loc

          const loc = {
            start,
            end: {
              column: end.column + 1,
              line: end.line,
            },
          }

          context.report({
            messageId: 'tooManyArgs',
            data: { amount: maxArgs, s: maxArgs === 1 ? '' : 's' },
            node: expect,
            loc,
          })
        }

        const { matcher } = vitestFnCall

        const matcherCallExpression = matcher.parent.parent

        if (matcherCallExpression.type !== AST_NODE_TYPES.CallExpression) return

        const parentNode = findTopMostMatcherCallExpression(
          matcherCallExpression,
        )
        const shouldBeAwaited =
          hasPromiseModifier(vitestFnCall.modifiers) ||
          asyncMatchers.includes(getAccessorValue(matcher))

        if (!parentNode?.parent || !shouldBeAwaited) return

        const isParentArrayExpression =
          parentNode.parent.type === AST_NODE_TYPES.ArrayExpression

        const targetNode = getParentIfThenified(parentNode)
        // TypeScript wrappers pass the same promise to the outer assertion.
        let argument: TSESTree.Expression = targetNode
        while (
          argument.parent.type === AST_NODE_TYPES.TSAsExpression ||
          argument.parent.type === AST_NODE_TYPES.TSTypeAssertion ||
          argument.parent.type === AST_NODE_TYPES.TSSatisfiesExpression ||
          argument.parent.type === AST_NODE_TYPES.TSNonNullExpression
        ) {
          argument = argument.parent
        }

        const outerExpect = argument.parent
        if (
          outerExpect?.type === AST_NODE_TYPES.CallExpression &&
          outerExpect.arguments[0] === argument
        ) {
          const outerMatcher = findTopMostMatcherCallExpression(outerExpect)
          const outerCall = parseVitestFnCall(
            getParentIfThenified(outerMatcher),
            context,
          )
          if (
            outerCall?.type === 'expect' &&
            outerCall.expectCall === outerExpect &&
            outerCall.expectApiName === null &&
            hasPromiseModifier(outerCall.modifiers)
          ) {
            // The outer assertion handles the promise and has its own await check.
            return
          }
        }

        const finalNode =
          findPromiseCallExpressionNode(targetNode) || targetNode

        if (
          finalNode.parent &&
          !isAwaitedOrReturned(finalNode.parent) &&
          !promiseArrayExceptionExists(finalNode.loc)
        ) {
          descriptors.push({
            messageId:
              finalNode === targetNode
                ? 'asyncMustBeAwaited'
                : 'promisesWithAsyncAssertionsMustBeAwaited',
            node: finalNode,
          })

          if (isParentArrayExpression) pushPromiseArrayException(finalNode.loc)
        }
      },
      'Program:exit'() {
        const fixes: TSESLint.RuleFix[] = []

        descriptors.forEach(({ node, messageId }, index) => {
          const orReturned = alwaysAwait ? '' : ' or returned'

          context.report({
            loc: node.loc,
            data: { orReturned },
            messageId,
            node,
            fix(fixer) {
              const functionExpression = findFirstFunctionExpression(node)

              if (!functionExpression) return null

              const foundAsyncFixer = fixes.some((fix) => fix.text === 'async ')

              if (!functionExpression.async && !foundAsyncFixer) {
                const targetFunction =
                  getNormalizeFunctionExpression(functionExpression)

                fixes.push(fixer.insertTextBefore(targetFunction, 'async '))
              }

              const returnStatement =
                node.parent?.type === AST_NODE_TYPES.ReturnStatement
                  ? node.parent
                  : null

              if (alwaysAwait && returnStatement) {
                const sourceCodeText =
                  context.sourceCode.getText(returnStatement)
                const replacedText = sourceCodeText.replace('return', 'await')

                fixes.push(fixer.replaceText(returnStatement, replacedText))
              } else {
                fixes.push(fixer.insertTextBefore(node, 'await '))
              }

              return index === descriptors.length - 1 ? fixes : null
            },
          })
        })
      },
    }
  },
})
