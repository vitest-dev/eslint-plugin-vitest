import { TSESLint, AST_NODE_TYPES, TSESTree } from '@typescript-eslint/utils'
import { createEslintRule, getAccessorValue, isIdentifier } from '../utils'
import {
  getFirstMatcherArg,
  ParsedExpectVitestFnCall,
  parseVitestFnCall,
} from '../utils/parse-vitest-fn-call'
import { EqualityMatcher } from '../utils/types'
import {
  removeExtraArgumentsFixer,
  replaceAccessorFixer,
  updateNotModifierFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-to-be'

const isNullLiteral = (node: TSESTree.Node): node is TSESTree.NullLiteral =>
  node.type === AST_NODE_TYPES.Literal && node.value === null

const isNullEqualityMatcher = (expectFnCall: ParsedExpectVitestFnCall) =>
  isNullLiteral(getFirstMatcherArg(expectFnCall))

const isFirstArgumentIdentifier = (
  expectFnCall: ParsedExpectVitestFnCall,
  name: string,
) => isIdentifier(getFirstMatcherArg(expectFnCall), name)

const isFloat = (v: number) => Math.floor(v) !== Math.ceil(v)

const shouldUseToBe = (expectFnCall: ParsedExpectVitestFnCall): boolean => {
  let firstArg = getFirstMatcherArg(expectFnCall)

  if (
    firstArg.type === AST_NODE_TYPES.Literal &&
    typeof firstArg.value === 'number' &&
    isFloat(firstArg.value)
  )
    return false

  if (
    firstArg.type === AST_NODE_TYPES.UnaryExpression &&
    firstArg.operator === '-'
  )
    firstArg = firstArg.argument

  if (firstArg.type === AST_NODE_TYPES.Literal) {
    // regex literals are classed as literals, but they're actually objects
    // which means "toBe" will give different results than other matchers
    return !('regex' in firstArg)
  }

  return firstArg.type === AST_NODE_TYPES.TemplateLiteral
}

type MessageId =
  | 'useToBe'
  | 'useToBeUndefined'
  | 'useToBeDefined'
  | 'useToBeNull'
  | 'useToBeNaN'

type ToBeWhat = MessageId extends `useToBe${infer M}` ? M : never

const reportPreferToBe = (
  context: TSESLint.RuleContext<MessageId, unknown[]>,
  whatToBe: ToBeWhat,
  expectFnCall: ParsedExpectVitestFnCall,
  removeNot = false,
) => {
  context.report({
    messageId: `useToBe${whatToBe}`,
    fix(fixer) {
      const fixes = [
        replaceAccessorFixer(fixer, expectFnCall.matcher, `toBe${whatToBe}`),
      ]

      if (removeNot) {
        fixes.push(
          ...updateNotModifierFixer(fixer, context, expectFnCall, false),
        )
      }

      if (expectFnCall.args.length && whatToBe !== '') {
        // the parsed node could be a call chained off the matcher, e.g. `.then()`
        const matcherCall = expectFnCall.matcher.parent
          .parent as TSESTree.CallExpression

        fixes.push(removeExtraArgumentsFixer(fixer, context, matcherCall, 0))
      }

      return fixes
    },
    node: expectFnCall.matcher,
  })
}

export default createEslintRule<[], MessageId>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    docs: {
      description: 'enforce using toBe()',
      recommended: false,
    },
    schema: [],
    fixable: 'code',
    messages: {
      useToBe: 'Use `toBe` instead',
      useToBeUndefined: 'Use `toBeUndefined()` instead',
      useToBeDefined: 'Use `toBeDefined()` instead',
      useToBeNull: 'Use `toBeNull()` instead',
      useToBeNaN: 'Use `toBeNaN()` instead',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        const vitestFnCall = parseVitestFnCall(node, context)

        if (vitestFnCall?.type !== 'expect') return

        const matcherName = getAccessorValue(vitestFnCall.matcher)
        const hasNot = vitestFnCall.modifiers.some(
          (node) => getAccessorValue(node) === 'not',
        )

        if (hasNot && ['toBeUndefined', 'toBeDefined'].includes(matcherName)) {
          reportPreferToBe(
            context,
            matcherName === 'toBeDefined' ? 'Undefined' : 'Defined',
            vitestFnCall,
            true,
          )
          return
        }

        if (
          !Object.prototype.hasOwnProperty.call(EqualityMatcher, matcherName) ||
          vitestFnCall.args.length === 0
        )
          return

        if (isNullEqualityMatcher(vitestFnCall)) {
          reportPreferToBe(context, 'Null', vitestFnCall)
          return
        }

        if (isFirstArgumentIdentifier(vitestFnCall, 'undefined')) {
          const name = hasNot ? 'Defined' : 'Undefined'
          reportPreferToBe(context, name, vitestFnCall, hasNot)
          return
        }

        if (isFirstArgumentIdentifier(vitestFnCall, 'NaN')) {
          reportPreferToBe(context, 'NaN', vitestFnCall)
          return
        }

        if (shouldUseToBe(vitestFnCall) && matcherName !== EqualityMatcher.toBe)
          reportPreferToBe(context, '', vitestFnCall)
      },
    }
  },
})
