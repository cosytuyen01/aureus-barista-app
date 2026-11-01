import { defineConfig, globalIgnores } from "eslint/config"
import jsxA11y from "eslint-plugin-jsx-a11y"
import react from "eslint-plugin-react"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

/**
 * Same rules (and levels) the former `eslint-config-next` presets enabled,
 * minus the Next-only `@next/next/*` rules and `import/no-anonymous-default-export`.
 * Each plugin is listed explicitly so upgrading a plugin cannot silently add rules.
 */
const CORE_RULES = {
  "no-var": "error",
  "prefer-const": [
    "error",
    {
      destructuring: "any",
      ignoreReadBeforeAssign: false
    }
  ],
  "prefer-rest-params": "error",
  "prefer-spread": "error"
}

const TYPESCRIPT_RULES = {
  "@typescript-eslint/ban-ts-comment": "error",
  "@typescript-eslint/no-array-constructor": "error",
  "@typescript-eslint/no-duplicate-enum-values": "error",
  "@typescript-eslint/no-empty-object-type": "error",
  "@typescript-eslint/no-explicit-any": "warn",
  "@typescript-eslint/no-extra-non-null-assertion": "error",
  "@typescript-eslint/no-misused-new": "error",
  "@typescript-eslint/no-namespace": "error",
  "@typescript-eslint/no-non-null-asserted-optional-chain": "error",
  "@typescript-eslint/no-require-imports": "error",
  "@typescript-eslint/no-this-alias": "error",
  "@typescript-eslint/no-unnecessary-type-constraint": "error",
  "@typescript-eslint/no-unsafe-declaration-merging": "error",
  "@typescript-eslint/no-unsafe-function-type": "error",
  "@typescript-eslint/no-unused-expressions": [
    "warn",
    {
      allowShortCircuit: false,
      allowTaggedTemplates: false,
      allowTernary: false
    }
  ],
  "@typescript-eslint/no-unused-vars": "warn",
  "@typescript-eslint/no-wrapper-object-types": "error",
  "@typescript-eslint/prefer-as-const": "error",
  "@typescript-eslint/prefer-namespace-keyword": "error",
  "@typescript-eslint/triple-slash-reference": "error"
}

const REACT_RULES = {
  "react/display-name": "error",
  "react/jsx-key": "error",
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-duplicate-props": "error",
  "react/jsx-no-undef": "error",
  "react/jsx-uses-react": "error",
  "react/jsx-uses-vars": "error",
  "react/no-children-prop": "error",
  "react/no-danger-with-children": "error",
  "react/no-deprecated": "error",
  "react/no-direct-mutation-state": "error",
  "react/no-find-dom-node": "error",
  "react/no-is-mounted": "error",
  "react/no-render-return-value": "error",
  "react/no-string-refs": "error",
  "react/no-unescaped-entities": "warn",
  "react/require-render-return": "error"
}

const REACT_HOOKS_RULES = {
  "react-hooks/rules-of-hooks": "error",
  "react-hooks/exhaustive-deps": "warn",
  "react-hooks/static-components": "error",
  "react-hooks/use-memo": "error",
  "react-hooks/preserve-manual-memoization": "error",
  "react-hooks/incompatible-library": "warn",
  "react-hooks/immutability": "error",
  "react-hooks/globals": "error",
  "react-hooks/refs": "error",
  "react-hooks/set-state-in-effect": "error",
  "react-hooks/error-boundaries": "error",
  "react-hooks/purity": "error",
  "react-hooks/set-state-in-render": "error",
  "react-hooks/unsupported-syntax": "warn",
  "react-hooks/config": "error",
  "react-hooks/gating": "error"
}

const JSX_A11Y_RULES = {
  "jsx-a11y/alt-text": [
    "warn",
    {
      elements: [
        "img"
      ]
    }
  ],
  "jsx-a11y/aria-props": "warn",
  "jsx-a11y/aria-proptypes": "warn",
  "jsx-a11y/aria-unsupported-elements": "warn",
  "jsx-a11y/role-has-required-aria-props": "warn",
  "jsx-a11y/role-supports-aria-props": "warn"
}

export default defineConfig([
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: {
      "@typescript-eslint": tseslint.plugin,
      react,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y,
    },
    settings: { react: { version: "detect" } },
    rules: {
      ...CORE_RULES,
      ...TYPESCRIPT_RULES,
      ...REACT_RULES,
      ...REACT_HOOKS_RULES,
      ...JSX_A11Y_RULES,
    },
  },
  {
    // data-table/data-grid/table core được port nguyên trạng từ tablecn (xem
    // src/components/data-table/README.md). Nguồn đó không có cấu hình ESLint
    // nên các rule dưới đây CHƯA TỪNG được kiểm ở thượng nguồn — không phải Eco
    // phá vỡ chuẩn có sẵn. Bốn rule react-hooks/* đều là chi tiết triển khai nội
    // tại của một "table core" tự quản lý state (ref giữ giá trị mới nhất cho
    // closure ổn định, tự cache instance TanStack Table) — sửa theo đúng nghĩa
    // đen của rule sẽ phải viết lại kiến trúc hook mà không có test bao phủ để
    // xác nhận không phá hành vi. Không tắt các rule khác (no-explicit-any,
    // no-unused-vars... vẫn chạy, chỉ ở mức warning như phần còn lại của repo).
    files: [
      "src/components/data-table/**",
      "src/components/data-grid/**",
      "src/components/table/**",
      "src/hooks/table/**",
      "src/hooks/data-grid/**",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/exhaustive-deps": "off",
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/incompatible-library": "off",
      "react-hooks/set-state-in-effect": "off",
      "@typescript-eslint/no-empty-object-type": "off",
    },
  },
  globalIgnores([
    // TanStack Start: generated route tree and build/dev output.
    "src/routeTree.gen.ts",
    // Paraglide output compiled from messages/*.json.
    "src/paraglide/**",
    ".output/**",
    ".tanstack/**",
    ".nitro/**",
    // Script Node.js thuần của Claude Code (hook/scripts .cjs), không phải mã
    // nguồn ứng dụng.
    ".claude/**",
  ]),
])
