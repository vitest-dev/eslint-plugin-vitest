import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createEslintRule, getAccessorValue } from '../utils'
import {
  getFirstMatcherArg,
  parseVitestFnCall,
} from '../utils/parse-vitest-fn-call'
import { EqualityMatcher } from '../utils/types'
import { isBooleanLiteral } from '../utils/msc'
import {
  replaceAccessorFixer,
  replaceArgumentFixer,
  updateNotModifierFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-equality-matcher'
type MESSAGE_IDS = 'useEqualityMatcher' | 'suggestEqualityMatcher'
type Options = []

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    docs: {
      description: 'enforce using the built-in equality matchers',
      recommended: false,
    },
    messages: {
      useEqualityMatcher: 'Prefer using one of the equality matchers instead',
      suggestEqualityMatcher: 'Use `{{ equalityMatcher }}`',
    },
    hasSuggestions: true,
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCall(node, context)

        if (vitestFnCall?.type !== 'expect' || vitestFnCall.args.length === 0)
          return

        const { parent: expect } = vitestFnCall.head.node

        if (expect?.type !== AST_NODE_TYPES.CallExpression) return

        const {
          arguments: [comparison],
        } = expect

        const { matcher } = vitestFnCall
        const matcherArg = getFirstMatcherArg(vitestFnCall)

        if (
          comparison?.type !== AST_NODE_TYPES.BinaryExpression ||
          (comparison.operator !== '===' && comparison.operator !== '!==') ||
          !Object.prototype.hasOwnProperty.call(
            EqualityMatcher,
            getAccessorValue(matcher),
          ) ||
          !isBooleanLiteral(matcherArg)
        )
          return

        const matcherValue = matcherArg.value

        const hasNot = vitestFnCall.modifiers.some(
          (nod) => getAccessorValue(nod) === 'not',
        )

        const addNotModifier =
          (comparison.operator === '!==' ? !matcherValue : matcherValue) ===
          hasNot

        context.report({
          messageId: 'useEqualityMatcher',
          suggest: ['toBe', 'toEqual', 'toStrictEqual'].map(
            (equalityMatcher) => ({
              messageId: 'suggestEqualityMatcher',
              data: { equalityMatcher },
              fix: () => [
                // replace the comparison argument with the left-hand side of the comparison
                replaceArgumentFixer(context, comparison, comparison.left),
                ...updateNotModifierFixer(
                  context,
                  vitestFnCall,
                  addNotModifier,
                ),
                replaceAccessorFixer(matcher, equalityMatcher),
                // replace the matcher argument with the right-hand side of the comparison
                replaceArgumentFixer(
                  context,
                  vitestFnCall.args[0],
                  comparison.right,
                ),
              ],
            }),
          ),
          node: matcher,
        })
      },
    }
  },
})
