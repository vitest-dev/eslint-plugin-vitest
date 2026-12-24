// mostly adopted from https://github.com/jest-community/eslint-plugin-jest/blob/main/src/rules/utils/accessors.ts
// initial license: https://github.com/jest-community/eslint-plugin-jest/blob/main/LICENSE
import {
  TSESLint,
  AST_NODE_TYPES,
  ESLintUtils,
  TSESTree,
} from '@typescript-eslint/utils'
import {
  KnownMemberExpression,
  ParsedExpectVitestFnCall,
} from './parse-vitest-fn-call'

export interface PluginDocs {
  recommended?: boolean
  requiresTypeChecking?: boolean
}

export const createEslintRule = ESLintUtils.RuleCreator<PluginDocs>(
  (name) =>
    `https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/${name}.md`,
)

export const joinNames = (a: string | null, b: string | null): string | null =>
  a && b ? `${a}.${b}` : null

interface TemplateLiteral<Value extends string = string>
  extends TSESTree.TemplateLiteral {
  quasis: [TSESTree.TemplateElement & { value: { raw: Value; cooked: Value } }]
}

interface StringLiteral<Value extends string = string>
  extends TSESTree.StringLiteral {
  value: Value
}

export type StringNode<S extends string = string> =
  StringLiteral<S> | TemplateLiteral<S>

export type FunctionExpression =
  TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression

export const isFunction = (node: TSESTree.Node): node is FunctionExpression =>
  node.type === AST_NODE_TYPES.FunctionExpression ||
  node.type === AST_NODE_TYPES.ArrowFunctionExpression

/**
 * Whether evaluating `node` always gives the same value, so it can be moved
 * out of a mock implementation without changing what the mock returns.
 * Identifiers only count when they are not `let`/`var` variables.
 */
export const isStableValue = (
  node: TSESTree.Node,
  sourceCode: TSESLint.SourceCode,
): boolean => {
  switch (node.type) {
    case AST_NODE_TYPES.Literal:
      return !('regex' in node)
    case AST_NODE_TYPES.TemplateLiteral:
      return node.expressions.length === 0
    case AST_NODE_TYPES.UnaryExpression:
      return (
        ['-', '+', '!', '~'].includes(node.operator) &&
        isStableValue(node.argument, sourceCode)
      )
    case AST_NODE_TYPES.Identifier: {
      const variable = sourceCode
        .getScope(node)
        .references.find((ref) => ref.identifier === node)?.resolved

      return !variable?.defs.some(
        (def) => def.type === 'Variable' && def.parent.kind !== 'const',
      )
    }
    default:
      return false
  }
}

/**
 * An `Identifier` with a known `name` value - i.e `expect`.
 */
interface KnownIdentifier<Name extends string> extends TSESTree.Identifier {
  name: Name
}

export function getNodeName(node: TSESTree.Node): string | null {
  if (isSupportedAccessor(node)) return getAccessorValue(node)

  switch (node.type) {
    case AST_NODE_TYPES.TaggedTemplateExpression:
      return getNodeName(node.tag)
    case AST_NODE_TYPES.MemberExpression:
      return joinNames(getNodeName(node.object), getNodeName(node.property))
    case AST_NODE_TYPES.NewExpression:
    case AST_NODE_TYPES.CallExpression:
      return getNodeName(node.callee)
  }
  return null
}

export type AccessorNode<Specifics extends string = string> =
  StringNode<Specifics> | KnownIdentifier<Specifics>

export const isSupportedAccessor = <V extends string>(
  node: TSESTree.Node,
  value?: V,
): node is AccessorNode<V> => {
  return isIdentifier(node, value) || isStringNode(node, value)
}

/**
 * Checks if the given `node` is an `Identifier`.
 *
 * If a `name` is provided, & the `node` is an `Identifier`,
 * the `name` will be compared to that of the `identifier`.
 */
export const isIdentifier = <V extends string>(
  node: TSESTree.Node,
  name?: V,
): node is KnownIdentifier<V> => {
  return (
    node.type === AST_NODE_TYPES.Identifier &&
    (name === undefined || node.name === name)
  )
}

/**
 * Checks if the given `node` is a `TemplateLiteral`.
 *
 * Complex `TemplateLiteral`s are not considered specific, and so will return `false`.
 *
 * If a `value` is provided & the `node` is a `TemplateLiteral`,
 * the `value` will be compared to that of the `TemplateLiteral`.
 */
const isTemplateLiteral = <V extends string>(
  node: TSESTree.Node,
  value?: V,
): node is StringLiteral<V> => {
  return (
    node.type === AST_NODE_TYPES.TemplateLiteral &&
    node.quasis.length === 1 &&
    (value === undefined || node.quasis[0].value.raw === value)
  )
}

/**
 * Checks if the given `node` is a `StringLiteral`.
 *
 * If a `value` is provided & the `node` is a `StringLiteral`,
 * the `value` will be compared to that of the `StringLiteral`.
 */
const isStringLiteral = <V extends string>(
  node: TSESTree.Node,
  value?: V,
): node is StringLiteral<V> =>
  node.type === AST_NODE_TYPES.Literal &&
  typeof node.value === 'string' &&
  (value === undefined || node.value === value)

/**
 * Checks if the given `node` is a {@link StringNode}.
 */
export const isStringNode = <V extends string>(
  node: TSESTree.Node,
  specifics?: V,
): node is StringNode<V> =>
  isStringLiteral(node, specifics) || isTemplateLiteral(node, specifics)
/**
 * Gets the value of the given `AccessorNode`,
 * account for the different node types.
 */
export const getAccessorValue = <S extends string = string>(
  accessor: AccessorNode<S>,
): S =>
  accessor.type === AST_NODE_TYPES.Identifier
    ? accessor.name
    : getStringValue(accessor)

/**
 * Gets the callback argument of a test call, supporting both the
 * `test(name, fn)` and the `test(name, options, fn)` signatures.
 */
export const getTestCallbackArg = (
  node: TSESTree.CallExpression,
): TSESTree.CallExpressionArgument | undefined => {
  const [, secondArg, thirdArg] = node.arguments

  if (secondArg && !isFunction(secondArg) && thirdArg && isFunction(thirdArg))
    return thirdArg

  return secondArg
}

export const findVitestModeProperty = (
  node: TSESTree.CallExpression,
  mode: 'only' | 'skip' | 'todo',
): TSESTree.Property | null => {
  const options = node.arguments[1]

  if (options?.type !== AST_NODE_TYPES.ObjectExpression) return null

  const property = options.properties.findLast(
    (property): property is TSESTree.Property =>
      property.type === AST_NODE_TYPES.Property &&
      isSupportedAccessor(property.key, mode),
  )

  if (
    property?.value.type !== AST_NODE_TYPES.Literal ||
    property.value.value !== true
  )
    return null

  return property
}

/**
 * Gets the value of the given `StringNode`.
 *
 * If the `node` is a `TemplateLiteral`, the `raw` value is used;
 * otherwise, `value` is returned instead.
 */
export const getStringValue = <S extends string>(node: StringNode<S>): S =>
  node?.type === AST_NODE_TYPES.TemplateLiteral
    ? node.quasis[0].value.raw
    : node?.value

export const replaceAccessorFixer = (
  fixer: TSESLint.RuleFixer,
  node: AccessorNode,
  text: string,
) => {
  return fixer.replaceText(
    node,
    node.type === AST_NODE_TYPES.Identifier ? text : `'${text}'`,
  )
}

export const removeExtraArgumentsFixer = (
  fixer: TSESLint.RuleFixer,
  context: TSESLint.RuleContext<string, unknown[]>,
  func: TSESTree.CallExpression,
  from: number,
): TSESLint.RuleFix => {
  const firstArg = func.arguments[from]
  const lastArg = func.arguments[func.arguments.length - 1]

  const { sourceCode } = context

  let tokenAfterLastParam = sourceCode.getTokenAfter(lastArg)!

  if (tokenAfterLastParam.value === ',')
    tokenAfterLastParam = sourceCode.getTokenAfter(tokenAfterLastParam)!

  return fixer.removeRange([firstArg.range[0], tokenAfterLastParam.range[0]])
}

interface CalledKnownMemberExpression<
  Name extends string = string,
> extends KnownMemberExpression<Name> {
  parent: KnownCallExpression<Name>
}

export interface KnownCallExpression<Name extends string = string>
  extends TSESTree.CallExpression {
  callee: CalledKnownMemberExpression<Name>
}

export const isParsedInstanceOfMatcherCall = (
  expectFnCall: ParsedExpectVitestFnCall,
  classArg?: string,
) => {
  return (
    getAccessorValue(expectFnCall.matcher) === 'toBeInstanceOf' &&
    expectFnCall.args.length === 1 &&
    isSupportedAccessor(expectFnCall.args[0], classArg)
  )
}
