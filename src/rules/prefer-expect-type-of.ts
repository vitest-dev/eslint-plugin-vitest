import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import {
  createEslintRule,
  getAccessorValue,
  replaceAccessorFixer,
} from '../utils'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'

const RULE_NAME = 'prefer-expect-type-of'

type MessageId = 'preferExpectTypeOf'

export default createEslintRule<[], MessageId>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'enforce using `expect(...).toBeTypeOf(...)` instead of `expect(typeof ...).toBe(...)`',
      recommended: false,
    },
    schema: [],
    fixable: 'code',
    messages: {
      preferExpectTypeOf:
        'Use `expect({{ value }}).toBeTypeOf({{ type }})` instead of `expect(typeof {{ value }}).toBe({{ type }})`',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCall(node, context)

        if (vitestFnCall?.type !== 'expect') return

        if (
          vitestFnCall.head.node.parent?.type !== AST_NODE_TYPES.CallExpression
        )
          return

        const expectCall = vitestFnCall.head.node.parent
        const [firstArg] = expectCall.arguments

        if (!firstArg || firstArg.type !== AST_NODE_TYPES.UnaryExpression)
          return
        if (firstArg.operator !== 'typeof') return

        const matcherName = getAccessorValue(vitestFnCall.matcher)
        if (matcherName !== 'toBe' && matcherName !== 'toEqual') return

        const [matcherArg] = vitestFnCall.args
        if (!matcherArg || matcherArg.type === AST_NODE_TYPES.SpreadElement)
          return

        const valueText = context.sourceCode.getText(firstArg.argument)
        const typeText = context.sourceCode.getText(matcherArg)
        context.report({
          node,
          messageId: 'preferExpectTypeOf',
          data: {
            value: valueText,
            type: typeText,
          },
          fix(fixer) {
            // Edit only `typeof` and the matcher, so that the message of
            // `expect` and the rest of the call stay as written
            const [, operandStart] = context.sourceCode.getFirstTokens(
              firstArg,
              {
                count: 2,
              },
            )

            return [
              fixer.removeRange([firstArg.range[0], operandStart.range[0]]),
              replaceAccessorFixer(fixer, vitestFnCall.matcher, 'toBeTypeOf'),
            ]
          },
        })
      },
    }
  },
})
