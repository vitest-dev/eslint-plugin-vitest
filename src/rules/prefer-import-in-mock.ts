import { AST_NODE_TYPES } from '@typescript-eslint/utils'
import { createEslintRule } from '../utils'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'
import { getArgumentText } from '../utils/fixer-utils'

const RULE_NAME = 'prefer-import-in-mock'

const MOCK_METHODS = new Set(['mock', 'doMock'])

type MESSAGE_ID = 'preferImport'
type Options = [
  Partial<{
    fixable: boolean
  }>,
]

export default createEslintRule<Options, MESSAGE_ID>({
  name: RULE_NAME,
  meta: {
    fixable: 'code',
    type: 'suggestion',
    docs: {
      description: 'prefer dynamic import in mock',
    },
    messages: {
      preferImport: "Replace '{{path}}' with import('{{path}}')",
    },
    schema: [
      {
        type: 'object',
        properties: {
          fixable: {
            description: 'Whether the rule should provide an autofix.',
            type: 'boolean',
          },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{ fixable: true }],
  },
  create(context, options) {
    const fixable = options[0].fixable!

    return {
      CallExpression(node) {
        // Only consider vi.mock() calls
        if (node.callee.type !== AST_NODE_TYPES.MemberExpression) return

        const vitestCallFn = parseVitestFnCall(node, context)

        if (vitestCallFn?.type !== 'vi') {
          return false
        }

        const { property } = node.callee

        if (
          property.type != AST_NODE_TYPES.Identifier ||
          !MOCK_METHODS.has(property.name)
        ) {
          return
        }

        const pathArg = node.arguments[0]
        if (pathArg && pathArg.type === AST_NODE_TYPES.Literal) {
          context.report({
            messageId: 'preferImport',
            data: {
              path: pathArg.value,
            },
            node: node,
            fix(fixer) {
              if (!fixable) return null

              return fixer.replaceText(
                pathArg,
                `import(${getArgumentText(context, pathArg)})`,
              )
            },
          })
        }
      },
    }
  },
})
