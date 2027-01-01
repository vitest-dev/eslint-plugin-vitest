import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createEslintRule, isSupportedAccessor } from '../utils'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'
import {
  replaceAccessorFixer,
  replaceArgumentFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-to-have-been-called-times'

export default createEslintRule({
  name: RULE_NAME,
  meta: {
    fixable: 'code',
    docs: {
      description: 'Suggest using `toHaveBeenCalledTimes()`',
    },
    messages: {
      preferMatcher: 'Prefer `toHaveBeenCalledTimes`',
    },
    type: 'suggestion',
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCall(node, context)

        if (vitestFnCall?.type !== 'expect') {
          return
        }

        const { parent: expect } = vitestFnCall.head.node

        if (expect?.type !== AST_NODE_TYPES.CallExpression) {
          return
        }

        const { matcher } = vitestFnCall

        if (!isSupportedAccessor(matcher, 'toHaveLength')) {
          return
        }

        const [argument] = expect.arguments

        if (
          argument?.type !== AST_NODE_TYPES.MemberExpression ||
          !isSupportedAccessor(argument.property, 'calls')
        ) {
          return
        }

        const { object } = argument

        if (
          object.type !== AST_NODE_TYPES.MemberExpression ||
          !isSupportedAccessor(object.property, 'mock')
        ) {
          return
        }

        context.report({
          messageId: 'preferMatcher',
          node: matcher,
          fix(fixer) {
            return [
              // remove the "mock.calls" accessor chain
              replaceArgumentFixer(fixer, context, argument, object.object),
              // replace the current matcher with "toHaveBeenCalledTimes"
              replaceAccessorFixer(fixer, matcher, 'toHaveBeenCalledTimes'),
            ]
          },
        })
      },
    }
  },
})
