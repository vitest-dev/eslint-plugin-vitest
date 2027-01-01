import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createEslintRule } from '../utils'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'
import { replaceArgumentFixer } from '../utils/fixer-utils'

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

      if (awaitNode?.type === AST_NODE_TYPES.AwaitExpression) {
        context.report({
          node: awaitNode,
          messageId: 'expectResolves',
          fix(fixer) {
            return [
              fixer.insertTextBefore(parent, 'await '),
              replaceArgumentFixer(
                fixer,
                context,
                awaitNode,
                awaitNode.argument,
              ),
              fixer.insertTextAfter(parent, '.resolves'),
            ]
          },
        })
      }
    },
  }),
})
