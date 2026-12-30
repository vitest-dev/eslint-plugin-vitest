import { AST_NODE_TYPES, TSESLint, TSESTree } from '@typescript-eslint/utils'
import {
  createEslintRule,
  getAccessorValue,
  isSupportedAccessor,
} from '../utils'
import {
  isTypeOfVitestFnCall,
  parseVitestFnCall,
} from '../utils/parse-vitest-fn-call'
import { getScope } from '../utils/scope'
import { TestCaseName } from '../utils/types'

const RULE_NAME = 'consistent-test-it'
export type MessageIds = 'consistentMethod' | 'consistentMethodWithinDescribe'

const buildFixer =
  (
    callee: TSESTree.Expression,
    nodeName: string,
    preferredTestKeyword: TestCaseName.test | TestCaseName.it,
  ) =>
  (fixer: TSESLint.RuleFixer) => [
    fixer.replaceText(
      callee.type === AST_NODE_TYPES.MemberExpression ? callee.object : callee,
      getPreferredNodeName(nodeName, preferredTestKeyword),
    ),
  ]

function getPreferredNodeName(
  nodeName: string,
  preferredTestKeyword: TestCaseName.test | TestCaseName.it,
) {
  if (nodeName === TestCaseName.fit) return 'test.only'

  return nodeName.startsWith('f') || nodeName.startsWith('x')
    ? nodeName.charAt(0) + preferredTestKeyword
    : preferredTestKeyword
}

function getOppositeTestKeyword(test: TestCaseName.test | TestCaseName.it) {
  if (test === TestCaseName.test) return TestCaseName.it

  return TestCaseName.test
}

// `.extend()` and `.scoped()` set up fixtures, only calling their result defines a test
const isFixtureMember = (node: TSESTree.Node | undefined) =>
  node?.type === AST_NODE_TYPES.MemberExpression &&
  isSupportedAccessor(node.property) &&
  ['extend', 'scoped'].includes(getAccessorValue(node.property))

export default createEslintRule<
  [
    Partial<{
      fn: TestCaseName.it | TestCaseName.test
      withinDescribe: TestCaseName.it | TestCaseName.test
    }>,
  ],
  MessageIds
>({
  name: RULE_NAME,
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: {
      description: 'enforce using test or it but not both',
      recommended: false,
    },
    messages: {
      consistentMethod:
        'Prefer using {{ testFnKeyWork }} instead of {{ oppositeTestKeyword }}',
      consistentMethodWithinDescribe:
        'Prefer using {{ testKeywordWithinDescribe }} instead of {{ oppositeTestKeyword }} within describe',
    },
    schema: [
      {
        type: 'object',
        properties: {
          fn: {
            description: 'Preferred global test function keyword.',
            type: 'string',
            enum: [TestCaseName.test, TestCaseName.it],
          },
          withinDescribe: {
            description: 'Preferred test function keyword inside `describe`.',
            type: 'string',
            enum: [TestCaseName.test, TestCaseName.it],
          },
        },
        additionalProperties: false,
      },
    ],
    defaultOptions: [{}],
  },
  create(context, options) {
    const { fn, withinDescribe } = options[0]
    const testFnKeyWork = fn || TestCaseName.test
    const testKeywordWithinDescribe = withinDescribe || fn || TestCaseName.it
    const testFnDisabled =
      testFnKeyWork === testKeywordWithinDescribe ? testFnKeyWork : undefined
    const { sourceCode } = context

    let describeNestingLevel = 0

    const addedImports = new Set<string>()

    // When the preferred keyword differs inside and outside `describe`, the
    // import is not rewritten, so renaming a call can introduce a name that
    // is not imported yet. Add it to the existing vitest import in that case.
    const buildCallFix = (
      node: TSESTree.CallExpression,
      callee: TSESTree.Expression,
      nodeName: string,
      preferredTestKeyword: TestCaseName.test | TestCaseName.it,
    ) => {
      const renameFix = buildFixer(callee, nodeName, preferredTestKeyword)
      const oppositeTestKeyword = getOppositeTestKeyword(preferredTestKeyword)

      // When one keyword is disabled everywhere, the import visitor above
      // already rewrites the import, so the call fix must not touch it.
      if (testFnDisabled != null) return renameFix
      if (nodeName !== oppositeTestKeyword) return renameFix
      if (addedImports.has(preferredTestKeyword)) return renameFix

      const vitestImport = sourceCode.ast.body.find(
        (statement): statement is TSESTree.ImportDeclaration =>
          statement.type === AST_NODE_TYPES.ImportDeclaration &&
          statement.importKind !== 'type' &&
          statement.source.value === 'vitest' &&
          statement.specifiers.some(
            (specifier) =>
              specifier.type === AST_NODE_TYPES.ImportSpecifier &&
              specifier.importKind !== 'type' &&
              specifier.imported.type === AST_NODE_TYPES.Identifier &&
              specifier.imported.name === oppositeTestKeyword &&
              specifier.local.name === oppositeTestKeyword,
          ),
      )
      if (!vitestImport) return renameFix
      const preferredIsBound = (() => {
        let scope: ReturnType<typeof getScope> | null = getScope(context, node)
        while (scope) {
          if (
            scope.variables.some(
              (variable) => variable.name === preferredTestKeyword,
            )
          )
            return true
          scope = scope.upper
        }
        return false
      })()
      if (preferredIsBound) return renameFix

      const lastSpecifier = vitestImport.specifiers.at(-1)
      if (!lastSpecifier) return renameFix

      addedImports.add(preferredTestKeyword)
      return (fixer: TSESLint.RuleFixer) => [
        ...renameFix(fixer),
        fixer.insertTextAfter(lastSpecifier, `, ${preferredTestKeyword}`),
      ]
    }

    return {
      ImportDeclaration(node: TSESTree.ImportDeclaration) {
        if (testFnDisabled == null) return
        if (node.source.type !== 'Literal' || node.source.value !== 'vitest')
          return

        const oppositeTestKeyword = getOppositeTestKeyword(testFnDisabled)
        for (const specifier of node.specifiers) {
          if (specifier.type !== 'ImportSpecifier') continue
          if (specifier.imported.type !== 'Identifier') continue
          if (specifier.imported.name !== oppositeTestKeyword) continue

          context.report({
            node: specifier,
            data: { testFnKeyWork, oppositeTestKeyword },
            messageId: 'consistentMethod',
            fix: (fixer) => {
              const isAliased = specifier.local.name !== oppositeTestKeyword

              const preferredLocalName = isAliased
                ? specifier.local.name
                : testFnDisabled
              const preferredSpecifierText =
                preferredLocalName === testFnDisabled
                  ? testFnDisabled
                  : `${testFnDisabled} as ${preferredLocalName}`

              // these are not reported on their own, so rename them with the import
              const fixtureFixes = isAliased
                ? []
                : sourceCode
                    .getDeclaredVariables(specifier)
                    .flatMap((variable) => variable.references)
                    .filter((ref) => isFixtureMember(ref.identifier.parent))
                    .map((ref) =>
                      fixer.replaceText(ref.identifier, testFnDisabled),
                    )

              const remainingSpecifiers = node.specifiers.filter(
                (spec) => spec !== specifier,
              )
              if (remainingSpecifiers.length > 0) {
                const hasPreferredSpecifier = remainingSpecifiers.some(
                  (spec) =>
                    spec.type === AST_NODE_TYPES.ImportSpecifier &&
                    spec.imported.type === AST_NODE_TYPES.Identifier &&
                    spec.imported.name === testFnDisabled &&
                    spec.local.name === preferredLocalName,
                )
                const importNames = remainingSpecifiers.map((spec) =>
                  sourceCode.getText(spec),
                )
                if (!hasPreferredSpecifier) {
                  importNames.push(preferredSpecifierText)
                }

                const importText = importNames.join(', ')
                const lastSpecifierRange = node.specifiers.at(-1)?.range
                if (!lastSpecifierRange) return null

                return [
                  fixer.replaceTextRange(
                    [node.specifiers[0].range[0], lastSpecifierRange[1]],
                    importText,
                  ),
                  ...fixtureFixes,
                ]
              }

              return [
                fixer.replaceText(specifier, preferredSpecifierText),
                ...fixtureFixes,
              ]
            },
          })
        }
      },
      CallExpression(node: TSESTree.CallExpression) {
        if (
          node.callee.type === AST_NODE_TYPES.Identifier &&
          node.callee.name === 'bench'
        )
          return
        const vitestFnCall = parseVitestFnCall(node, context)

        if (!vitestFnCall) return

        if (vitestFnCall.type === 'describe') {
          describeNestingLevel++
          return
        }

        if (isFixtureMember(node.callee)) return

        const funcNode =
          node.callee.type === AST_NODE_TYPES.TaggedTemplateExpression
            ? node.callee.tag
            : node.callee.type === AST_NODE_TYPES.CallExpression
              ? node.callee.callee
              : node.callee

        const renameTarget =
          funcNode.type === AST_NODE_TYPES.MemberExpression
            ? funcNode.object
            : funcNode
        const isAliasedCall =
          renameTarget.type === AST_NODE_TYPES.Identifier &&
          renameTarget.name !== vitestFnCall.name

        if (
          vitestFnCall.type === 'test' &&
          describeNestingLevel === 0 &&
          !vitestFnCall.name.endsWith(testFnKeyWork)
        ) {
          const oppositeTestKeyword = getOppositeTestKeyword(testFnKeyWork)

          context.report({
            node: node.callee,
            data: { testFnKeyWork, oppositeTestKeyword },
            messageId: 'consistentMethod',
            fix: isAliasedCall
              ? null
              : buildCallFix(node, funcNode, vitestFnCall.name, testFnKeyWork),
          })
        } else if (
          vitestFnCall.type === 'test' &&
          describeNestingLevel > 0 &&
          !vitestFnCall.name.endsWith(testKeywordWithinDescribe)
        ) {
          const oppositeTestKeyword = getOppositeTestKeyword(
            testKeywordWithinDescribe,
          )

          context.report({
            messageId: 'consistentMethodWithinDescribe',
            node: node.callee,
            data: { testKeywordWithinDescribe, oppositeTestKeyword },
            fix: isAliasedCall
              ? null
              : buildCallFix(
                  node,
                  funcNode,
                  vitestFnCall.name,
                  testKeywordWithinDescribe,
                ),
          })
        }
      },
      'CallExpression:exit'(node) {
        if (isTypeOfVitestFnCall(node, context, ['describe']))
          describeNestingLevel--
      },
    }
  },
})
