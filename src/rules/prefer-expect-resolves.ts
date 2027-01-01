import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createEslintRule, getAccessorValue } from '../utils'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'
import { ModifierName } from '../utils/types'

const RULE_NAME = 'prefer-expect-resolves'
type MESSAGE_IDS = 'expectResolves'
type Options = []

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'enforce using `expect().resolves` over `expect(await ...)` syntax',
      recommended: false,
    },
    fixable: 'code',
    messages: {
      expectResolves: 'Use `expect().resolves` instead',
    },
    schema: [],
  },
  create: (context) => ({
    CallExpression(node) {
      const vitestFnCall = parseVitestFnCall(node, context)

      if (vitestFnCall?.type !== 'expect') return

      const { parent } = vitestFnCall.head.node

      if (parent?.type !== AST_NODE_TYPES.CallExpression) return

      const [awaitNode] = parent.arguments

      // `resolves` cannot be combined with an existing `resolves` or `rejects`
      if (
        awaitNode?.type === AST_NODE_TYPES.AwaitExpression &&
        vitestFnCall.modifiers.every(
          (modifier) => getAccessorValue(modifier) === ModifierName.not,
        )
      ) {
        context.report({
          node: awaitNode,
          messageId: 'expectResolves',
          fix(fixer) {
            const { argument } = awaitNode
            const argumentText = context.sourceCode.getText(argument)

            const fixes = [
              fixer.replaceText(
                awaitNode,
                argument.type === AST_NODE_TYPES.SequenceExpression
                  ? `(${argumentText})`
                  : argumentText,
              ),
              fixer.insertTextAfter(parent, '.resolves'),
            ]

            if (node.parent.type !== AST_NODE_TYPES.AwaitExpression)
              fixes.push(fixer.insertTextBefore(parent, 'await '))

            return fixes
          },
        })
      }
    },
  }),
})
