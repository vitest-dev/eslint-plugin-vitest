import {
  AST_NODE_TYPES,
  ESLintUtils,
  type TSESTree,
} from '@typescript-eslint/utils'
import {
  DefinitionType,
  type Definition,
} from '@typescript-eslint/scope-manager'
import { createEslintRule } from '../utils'
import { parsePluginSettings } from '../utils/parse-plugin-settings'
import { parseVitestFnCall } from '../utils/parse-vitest-fn-call'
import { getModuleScope } from '../utils/scope'
import { isClassOrFunctionType } from '../utils/types'

const RULE_NAME = 'prefer-describe-function-title'
export type MESSAGE_IDS = 'preferFunction'
export type Options = []

/**
 * Is this import binding type-only (`import type { x }` / `import { type x }`)?
 *
 * Such a binding is erased at compile time, so the identifier does not exist as a
 * value at runtime and cannot be passed to `describe`.
 */
function isTypeOnlyImport(definition: Definition): boolean {
  if (definition.type !== DefinitionType.ImportBinding) {
    return false
  }

  return (
    definition.parent.importKind === 'type' ||
    (definition.node.type === AST_NODE_TYPES.ImportSpecifier &&
      definition.node.importKind === 'type')
  )
}

/** Returns `x` for the titles `'x'` and `x.name`. */
function getDescribedName(
  title: TSESTree.CallExpressionArgument,
): string | undefined {
  if (title.type === AST_NODE_TYPES.Literal) {
    return typeof title.value === 'string' ? title.value : undefined
  }

  if (
    title.type === AST_NODE_TYPES.MemberExpression &&
    title.object.type === AST_NODE_TYPES.Identifier &&
    title.property.type === AST_NODE_TYPES.Identifier &&
    title.property.name === 'name'
  ) {
    return title.object.name
  }

  return undefined
}

export default createEslintRule<Options, MESSAGE_IDS>({
  name: RULE_NAME,
  meta: {
    type: 'problem',
    docs: {
      description:
        'enforce using a function as a describe title over an equivalent string',
      recommended: false,
    },
    fixable: 'code',
    schema: [],
    messages: {
      preferFunction: 'Enforce using a function over an equivalent string',
    },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (node.arguments.length < 2) {
          return
        }

        const [argument] = node.arguments
        const describedName = getDescribedName(argument)
        if (
          describedName === undefined ||
          parseVitestFnCall(node, context)?.type !== 'describe'
        ) {
          return
        }

        const scope = getModuleScope(context, node)
        const scopedFunction = scope?.set.get(describedName)?.defs[0]
        if (
          scopedFunction?.type !== DefinitionType.ImportBinding ||
          isTypeOnlyImport(scopedFunction)
        ) {
          return
        }

        const settings = parsePluginSettings(context.settings)
        if (settings.typecheck) {
          const services = ESLintUtils.getParserServices(context)
          const type = services.getTypeAtLocation(scopedFunction.node)

          if (!isClassOrFunctionType(type)) {
            return
          }
        }

        context.report({
          node: argument,
          messageId: 'preferFunction',
          fix(fixer) {
            return fixer.replaceText(argument, describedName)
          },
        })
      },
    }
  },
})
