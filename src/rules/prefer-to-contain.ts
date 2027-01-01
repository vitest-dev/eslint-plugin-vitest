import { AST_NODE_TYPES, TSESTree } from '@typescript-eslint/utils'
import {
  KnownCallExpression,
  createEslintRule,
  getAccessorValue,
  isSupportedAccessor,
} from '../utils'
import { hasOnlyOneArgument, isBooleanLiteral } from '../utils/msc'
import {
  getFirstMatcherArg,
  parseVitestFnCall,
} from '../utils/parse-vitest-fn-call'
import {
  CallExpressionWithSingleArgument,
  EqualityMatcher,
} from '../utils/types'
import {
  replaceAccessorFixer,
  replaceArgumentFixer,
  updateNotModifierFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-to-contain'
type MESSAGE_IDS = 'useToContain'
type Options = []

type FixableIncludesCallExpression = KnownCallExpression<'includes'> &
  CallExpressionWithSingleArgument

const isFixableIncludesCallExpression = (
  node: TSESTree.Node,
): node is FixableIncludesCallExpression =>
  node.type === AST_NODE_TYPES.CallExpression &&
  node.callee.type === AST_NODE_TYPES.MemberExpression &&
  isSupportedAccessor(node.callee.property, 'includes') &&
  hasOnlyOneArgument(node) &&
  node.arguments[0].type !== AST_NODE_TYPES.SpreadElement

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    docs: {
      description: 'enforce using toContain()',
      recommended: false,
    },
    messages: {
      useToContain: 'Use toContain() instead',
    },
    fixable: 'code',
    type: 'suggestion',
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
          arguments: [includesCall],
        } = expect

        const { matcher } = vitestFnCall
        const matcherArg = getFirstMatcherArg(vitestFnCall)

        if (
          !includesCall ||
          matcherArg.type === AST_NODE_TYPES.SpreadElement ||
          !Object.prototype.hasOwnProperty.call(
            EqualityMatcher,
            getAccessorValue(matcher),
          ) ||
          !isBooleanLiteral(matcherArg) ||
          !isFixableIncludesCallExpression(includesCall)
        )
          return

        const hasNot = vitestFnCall.modifiers.some(
          (nod) => getAccessorValue(nod) === 'not',
        )

        context.report({
          fix(fixer) {
            // we need to negate the expectation if the current expected
            // value is itself negated by the "not" modifier
            const addNotModifier = matcherArg.value === hasNot

            return [
              // remove the "includes" call entirely
              replaceArgumentFixer(
                fixer,
                context,
                includesCall,
                includesCall.callee.object,
              ),
              ...updateNotModifierFixer(
                fixer,
                context,
                vitestFnCall,
                addNotModifier,
              ),
              replaceAccessorFixer(fixer, matcher, 'toContain'),
              // replace the matcher argument with the value from the "includes"
              replaceArgumentFixer(
                fixer,
                context,
                vitestFnCall.args[0],
                includesCall.arguments[0],
              ),
            ]
          },
          messageId: 'useToContain',
          node: matcher,
        })
      },
    }
  },
})
