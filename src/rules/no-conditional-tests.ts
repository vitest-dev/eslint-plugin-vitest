import { AST_NODE_TYPES, TSESTree } from '@typescript-eslint/utils'
import { createEslintRule } from '../utils'
import { isTypeOfVitestFnCall } from '../utils/parse-vitest-fn-call'

const RULE_NAME = 'no-conditional-tests'
export type MESSAGE_ID = 'noConditionalTests'

const isFunctionBoundary = (node: TSESTree.Node) =>
  node.type === AST_NODE_TYPES.FunctionDeclaration ||
  node.type === AST_NODE_TYPES.FunctionExpression ||
  node.type === AST_NODE_TYPES.ArrowFunctionExpression

export default createEslintRule<[], MESSAGE_ID>({
  name: RULE_NAME,
  meta: {
    type: 'problem',
    docs: {
      description: 'disallow conditional tests',
      recommended: false,
    },
    schema: [],
    messages: {
      noConditionalTests: 'Avoid using if conditions in a test',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (!isTypeOfVitestFnCall(node, context, ['describe', 'test'])) return

        // Stop at the enclosing function: an `if` outside of it does not decide
        // whether this particular call runs, and the enclosing call reports it
        for (
          let ancestor: TSESTree.Node | undefined = node.parent;
          ancestor && !isFunctionBoundary(ancestor);
          ancestor = ancestor.parent
        ) {
          if (ancestor.type === AST_NODE_TYPES.IfStatement) {
            context.report({ node, messageId: 'noConditionalTests' })
            return
          }
        }
      },
    }
  },
})
