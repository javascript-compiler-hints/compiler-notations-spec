# JavaScript Compiler Hint Notation Specifications (Draft)

> These specs are in draft and looking for review/feedback. [👉 Motivations & Discussions](https://github.com/js-compiler-hints-spec/compiler-hint-notations-spec-draft/issues/1).

This repository collects draft community specifications for JavaScript compiler hints:

- [`#__PURE__` Notation Specification](./pure-notation/pure-notation-spec.md)
- [`#__NO_SIDE_EFFECTS__` Notation Specification](./no-side-effects-notation/no-side-effects-notation-spec.md)
- [`package.json` `sideEffects` Field Specification](./package-side-effects/package-side-effects-spec.md)

## Motivation

JavaScript bundlers and minifiers often rely on compiler hint notations to optimize code. However, there is no clear specification for these notations, and the syntax and semantics of these notations vary across different tools. This makes it difficult for developers to understand and use these notations properly. This repository aims to provide a clear and concise specification for them and to help developers understand and use these notations properly.

## Compatibility

Compatibility tables record implementation support for each hint.

- [`#__PURE__` Notation Compatibility Table](./pure-notation/pure-notation-compatibility.md)
- [`#__NO_SIDE_EFFECTS__` Notation Compatibility Table](./no-side-effects-notation/no-side-effects-notation-compatibility.md)
- [`sideEffects` Field Compatibility Table](./package-side-effects/package-side-effects-compatibility.md)

## Test Cases

The notation cases specify the expected source ranges. The package-field cases specify a module graph and its allowed observable outputs.

- [`#__PURE__` Test Cases](./pure-notation/test-cases/)
- [`#__NO_SIDE_EFFECTS__` Test Cases](./no-side-effects-notation/test-cases/)
- [`sideEffects` Field Test Cases](./package-side-effects/test-cases/)
