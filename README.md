# typed-regexp-exec-array

Convert the arguments received by a `String#replace` or `String#replaceAll` replacer function into a normal `RegExpExecArray`.

This makes replacer callbacks easier to work with in TypeScript, especially when you need named capture groups or the match offset.

## Usage

### Match index

```ts
import { convertReplacerArgs } from 'jsr:@li/typed-regexp-exec-array'

const result = 'Hello world'.replace(/\w+/g, (...args) => {
	const match = convertReplacerArgs(args)
	return `${match.index}:${match[0]}`
})

// "0:Hello 6:world"
```

### Named capture groups

Pass the names of the capture groups to get a strongly typed `groups` object:

```ts
import { convertReplacerArgs } from 'jsr:@li/typed-regexp-exec-array'

const result = 'Hello world'.replaceAll(
	/(?<initial>\w)\w+/g,
	(...args) => {
		const match = convertReplacerArgs(args, {
			groups: ['initial'],
		})

		return match.groups.initial
	},
)

// "H w"
```

## API

### `convertReplacerArgs(args, options?)`

Converts the rest arguments passed to a replacer callback into a `RegExpExecArray`-compatible value.

- `args`: the arguments passed as `...args` to a replacer callback.
- `options.groups`: optional tuple of named capture group names.

When `options.groups` is provided, the return type is `TypedExecArray<T>`, with `groups` typed as `Record<T, string>`.

### `TypedExecArray<T>`

A more strongly typed `RegExpExecArray` for use with named capture groups:

```ts
import { convertReplacerArgs, type TypedExecArray } from 'jsr:@li/typed-regexp-exec-array'

'Hello'.replace(/(?<initial>\w)/, (...args): string => {
	const match: TypedExecArray<'initial'> = convertReplacerArgs(args, {
		groups: ['initial'],
	})

	return match.groups.initial
})
```
