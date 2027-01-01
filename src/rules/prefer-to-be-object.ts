import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import {
  createEslintRule,
  getAccessorValue,
  isParsedInstanceOfMatcherCall,
} from '../utils'
import {
  isBooleanEqualityMatcher,
  isInstanceOfBinaryExpression,
} from '../utils/msc'
import {
  followTypeAssertionChain,
  parseVitestFnCall,
} from '../utils/parse-vitest-fn-call'
import {
  replaceAccessorFixer,
  replaceArgumentFixer,
  replaceMatcherArgumentsFixer,
  updateNotModifierFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-to-be-object'
export type MESSAGE_IDS = 'preferToBeObject'
export type Options = []

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    docs: {
      description: 'enforce using toBeObject()',
      recommended: false,
    },
    fixable: 'code',
    messages: {
      preferToBeObject: 'Prefer toBeObject() to test if a value is an object',
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCall(node, context)

        if (vitestFnCall?.type !== 'expectTypeOf') return

        if (isParsedInstanceOfMatcherCall(vitestFnCall, 'Object')) {
          context.report({
            node: vitestFnCall.matcher,
            messageId: 'preferToBeObject',
            fix: () => [
              replaceAccessorFixer(vitestFnCall.matcher, 'toBeObject'),
              replaceMatcherArgumentsFixer(context, vitestFnCall),
            ],
          })
          return
        }

        const { parent: expectTypeOf } = vitestFnCall.head.node

        if (expectTypeOf?.type !== AST_NODE_TYPES.CallExpression) return

        const [expectTypeOfArgs] = expectTypeOf.arguments

        if (
          !expectTypeOfArgs ||
          !isBooleanEqualityMatcher(vitestFnCall) ||
          !isInstanceOfBinaryExpression(expectTypeOfArgs, 'Object')
        )
          return

        context.report({
          node: vitestFnCall.matcher,
          messageId: 'preferToBeObject',
          fix() {
            let invertCondition =
              getAccessorValue(vitestFnCall.matcher) === 'toBeFalsy'

            if (vitestFnCall.args.length) {
              const [matcherArg] = vitestFnCall.args

              invertCondition =
                matcherArg.type === AST_NODE_TYPES.Literal &&
                followTypeAssertionChain(matcherArg).value === false
            }

            const hasNot = vitestFnCall.modifiers.some(
              (node) => getAccessorValue(node) === 'not',
            )

            return [
              replaceArgumentFixer(
                context,
                expectTypeOfArgs,
                expectTypeOfArgs.left,
              ),
              ...updateNotModifierFixer(
                context,
                vitestFnCall,
                invertCondition ? !hasNot : hasNot,
              ),
              replaceAccessorFixer(vitestFnCall.matcher, 'toBeObject'),
              replaceMatcherArgumentsFixer(context, vitestFnCall),
            ]
          },
        })
      },
    }
  },
})
