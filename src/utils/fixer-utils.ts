import { AST_NODE_TYPES, TSESTree, TSESLint } from '@typescript-eslint/utils'
import { type AccessorNode, getAccessorValue } from '.'
import type {
  KnownMemberExpressionProperty,
  ParsedExpectVitestFnCall,
} from './parse-vitest-fn-call'

export const removeVariableDeclarator = (
  fixer: TSESLint.RuleFixer,
  node: TSESTree.VariableDeclarator,
) => {
  const variableDeclaration = node.parent
  const declarators = variableDeclaration.declarations
  if (declarators.length === 1) {
    return fixer.remove(variableDeclaration)
  }

  const declaratorIndex = declarators.findIndex(
    (dec) => dec.range[0] === node.range[0] && dec.range[1] === node.range[1],
  )
  if (declaratorIndex === 0) {
    // First declarator: remove it and the following comma
    const nextDeclarator = declarators[1]
    return fixer.removeRange([node.range[0], nextDeclarator.range[0]])
  } else {
    // Not first: remove the previous comma and this declarator
    const prevDeclarator = declarators[declaratorIndex - 1]
    return fixer.removeRange([prevDeclarator.range[1], node.range[1]])
  }
}

export const removeNodeFromArray = (
  fixer: TSESLint.RuleFixer,
  nodes: TSESTree.Node[],
  target: TSESTree.Node,
): TSESLint.RuleFix => {
  const index = nodes.indexOf(target)
  if (index === -1) {
    throw new Error('Target node not found in nodes array')
  }

  if (index === 0) {
    // Remove first node and the following comma
    const next = nodes[1]
    return fixer.removeRange([target.range[0], next.range[0]])
  } else {
    // Remove preceding comma and the target node
    const prev = nodes[index - 1]
    return fixer.removeRange([prev.range[1], target.range[1]])
  }
}

/**
 * Replaces an accessor node with the given `text`, surrounding it in quotes if required.
 *
 * Only the name is replaced, leaving the `.`, `?.`, or brackets as they are.
 *
 * This ensures that fixes produce valid code when replacing both dot-based and
 * bracket-based property accessors.
 */
export const replaceAccessorFixer = (
  node: AccessorNode,
  text: string,
): TSESLint.RuleFix => ({
  range: node.range,
  text:
    // brackets always need a string, even if they currently hold an identifier
    node.parent.type === AST_NODE_TYPES.MemberExpression && node.parent.computed
      ? `'${text}'`
      : text,
})

/**
 * Gets the source of the given `node` for use as an argument, wrapping it in
 * parentheses if it would otherwise be parsed as multiple arguments.
 */
export const getArgumentText = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  node: TSESTree.Node,
): string => {
  const text = context.sourceCode.getText(node)

  return node.type === AST_NODE_TYPES.SequenceExpression ? `(${text})` : text
}

/**
 * Replaces the given `argument` with the source of the `replacement` node,
 * wrapping it in parentheses if it would otherwise be parsed as multiple arguments.
 */
export const replaceArgumentFixer = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  argument: TSESTree.Node,
  replacement: TSESTree.Node,
): TSESLint.RuleFix => ({
  range: argument.range,
  text: getArgumentText(context, replacement),
})

/**
 * Gets the token that starts the access of the given `property`, being either
 * a `.`, `?.`, or `[`.
 */
const getAccessToken = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  property: KnownMemberExpressionProperty,
): TSESTree.Token =>
  // the object could be wrapped in parentheses, which are not part of its range
  context.sourceCode.getTokenAfter(
    property.parent.object,
    (token) => token.value !== ')',
  )!

/**
 * Removes the access of the given `property` from its object, regardless of if
 * it is dot-based, bracket-based, or optional.
 */
export const removeAccessorFixer = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  property: KnownMemberExpressionProperty,
): TSESLint.RuleFix => ({
  range: [getAccessToken(context, property).range[0], property.parent.range[1]],
  text: '',
})

/**
 * Adds or removes the `not` modifier so that the given `expect` call is negated
 * only if `negated` is `true`, without changing the rest of the chain.
 */
export const updateNotModifierFixer = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  expectFnCall: ParsedExpectVitestFnCall,
  negated: boolean,
): TSESLint.RuleFix[] => {
  const notModifier = expectFnCall.modifiers.find(
    (nod) => getAccessorValue(nod) === 'not',
  )

  if (negated === Boolean(notModifier)) {
    return []
  }

  if (notModifier) {
    return [removeAccessorFixer(context, notModifier)]
  }

  const [start] = getAccessToken(context, expectFnCall.matcher).range

  return [{ range: [start, start], text: '.not' }]
}

/**
 * Removes "extra" arguments from the given function call, starting with the
 * argument at the `from` index.
 *
 * This ensures that fixes produce valid code when arguments are wrapped in
 * parentheses, and that a trailing comma is not left behind since those are
 * a syntax error in calls before ES2017.
 */
export const removeExtraArgumentsFixer = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  func: TSESTree.CallExpression,
  from: number,
): TSESLint.RuleFix => {
  const separator = context.sourceCode.getTokenAfter(
    from === 0 ? (func.typeArguments ?? func.callee) : func.arguments[from - 1],
    (token) => token.value === '(' || token.value === ',',
  )!

  return {
    range: [separator.range[0], func.range[1]],
    text: from === 0 ? '()' : ')',
  }
}

/**
 * Replaces all the arguments given to the matcher of the `expect` call with the
 * given `text`, or removes them if no `text` is given.
 */
export const replaceMatcherArgumentsFixer = (
  context: TSESLint.RuleContext<string, readonly unknown[]>,
  expectFnCall: ParsedExpectVitestFnCall,
  text = '',
): TSESLint.RuleFix => {
  // the parsed node could be a call chained off the matcher, e.g. `.then()`
  const matcherCall = expectFnCall.matcher.parent
    .parent as TSESTree.CallExpression

  return {
    range: removeExtraArgumentsFixer(context, matcherCall, 0).range,
    text: `(${text})`,
  }
}
