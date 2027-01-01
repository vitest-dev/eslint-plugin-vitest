import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils'
import {
  type FunctionExpression,
  createEslintRule,
  getAccessorValue,
  isFunction,
  isSupportedAccessor,
} from '../utils'
import {
  replaceAccessorFixer,
  replaceArgumentFixer,
} from '../utils/fixer-utils'

const RULE_NAME = 'prefer-mock-return-shorthand'
type MESSAGE_IDS = 'useMockShorthand'
type Options = []

const withOnce = (name: string, addOnce: boolean): string => {
  return `${name}${addOnce ? 'Once' : ''}`
}

const findSingleReturnArgumentNode = (
  fnNode: FunctionExpression,
): TSESTree.Expression | null => {
  if (fnNode.body.type !== AST_NODE_TYPES.BlockStatement) return fnNode.body

  if (fnNode.body.body[0]?.type === AST_NODE_TYPES.ReturnStatement)
    return fnNode.body.body[0].argument

  return null
}

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    docs: {
      description: 'Prefer mock return shorthands',
      recommended: false,
    },
    messages: {
      useMockShorthand: 'Prefer {{ replacement }}',
    },
    schema: [],
    type: 'suggestion',
    fixable: 'code',
  },
  create(context) {
    return {
      CallExpression(node) {
        if (
          node.callee.type !== AST_NODE_TYPES.MemberExpression ||
          !isSupportedAccessor(node.callee.property) ||
          node.arguments.length === 0
        ) {
          return
        }

        const { property } = node.callee

        const mockFnName = getAccessorValue(property)
        const isOnce = mockFnName.endsWith('Once')

        if (mockFnName !== withOnce('mockImplementation', isOnce)) {
          return
        }

        const [arg] = node.arguments

        if (!isFunction(arg) || arg.params.length !== 0 || arg.async) {
          return
        }

        const replacement = withOnce('mockReturnValue', isOnce)

        const returnNode = findSingleReturnArgumentNode(arg)

        if (
          !returnNode ||
          returnNode.type === AST_NODE_TYPES.UpdateExpression
        ) {
          return
        }

        // check if we're using a non-constant variable
        if (returnNode.type === AST_NODE_TYPES.Identifier) {
          const scope = context.sourceCode.getScope(returnNode)

          const isMutable = scope.through.some((v) =>
            v.resolved?.defs.some(
              (n) => n.type === 'Variable' && n.parent.kind !== 'const',
            ),
          )

          if (isMutable) {
            return
          }
        }

        context.report({
          node: property,
          messageId: 'useMockShorthand',
          data: { replacement },
          fix(fixer) {
            return [
              replaceAccessorFixer(fixer, property, replacement),
              replaceArgumentFixer(fixer, context, arg, returnNode),
            ]
          },
        })
      },
    }
  },
})
