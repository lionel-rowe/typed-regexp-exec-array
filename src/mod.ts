import { assert } from '@std/assert/assert'
// deno-lint-ignore no-unused-vars
import type { AssertionError } from '@std/assert/assertion-error'

/** A more strongly typed version of `RegExpExecArray` with specified capture groups */
export type TypedRegExpExecArray<T extends string> =
	& {
		// necessary to specify `{ 0: string }` even though that's already defined in `RegExpExecArray`, because TypeScript
		// otherwise doesn't infer the tuple correctly
		0: string
	}
	& Omit<RegExpExecArray, 'groups'>
	& {
		groups: Record<T, string>
	}

/** Options for {@linkcode TypedRegExpExecArray} */
export type TypedRegExpExecArrayOptions<T extends string | undefined = string | undefined> = {
	groups?: T extends undefined ? undefined : readonly T[]
}

/**
 * Convert the weakly typed arguments of `String#replace` or `String#replaceAll`'s replacer functions into the more
 * ergonomic and type-safe `RegExpExecArray`, which can be used to implement the replacer logic in a more type-safe
 * manner.
 *
 * @param args The arguments passed to the replacer function.
 * @param options The options specifying the expected named capture groups.
 * @returns A {@linkcode RegExpExecArray} or {@linkcode TypedRegExpExecArray} depending on the provided options.
 *
 * @example Index
 * ```ts
 * assertEquals(
 * 	'Hello world'.replace(/\w+/g, (...args) => {
 * 		const m = convertReplacerArgs(args)
 * 		return `${m.index}:${m[0]}`
 * 	}),
 * 	'0:Hello 6:world',
 * )
 * ```
 *
 * @example Named capture groups
 * ```ts
 * assertEquals(
 * 	'Hello world'.replaceAll(/(?<initial>\w)\w+/g, (...args) => {
 * 		const m = convertReplacerArgs(args)
 * 		return m.groups!.initial
 * 	}),
 * 	'H w',
 * )
 * ```
 */
export function convertReplacerArgs<const T extends string>(
	args: readonly [match: string, ...rest: unknown[]],
	options: TypedRegExpExecArrayOptions<T> & { groups: readonly T[] },
): TypedRegExpExecArray<T>
export function convertReplacerArgs<const T extends undefined>(
	args: readonly [match: string, ...rest: unknown[]],
	options?: TypedRegExpExecArrayOptions<T>,
): RegExpExecArray
export function convertReplacerArgs<const T extends string | undefined>(
	[match, ...rest]: readonly [match: string, ...rest: unknown[]],
	options?: TypedRegExpExecArrayOptions<T>,
): RegExpExecArray | TypedRegExpExecArray<string> {
	// arguments: `match, ...partials, offset, string, groups`
	const offsetIdx = rest.findIndex((x) => typeof x === 'number')
	const index = rest[offsetIdx] as number

	const partials = rest.slice(0, offsetIdx)
	assert(partials.every((x) => typeof x === 'string'))

	const input = rest[offsetIdx + 1]
	assert(typeof input === 'string')

	const groups = rest[offsetIdx + 2]
	assert(typeof groups === 'undefined' || isRecord(groups, options?.groups))

	const arr: [string, ...string[]] = [match, ...partials]
	return Object.assign(arr, { index, input, groups })
}

/**
 * Assert that a `RegExpExecArray` is a `TypedRegExpExecArray` with the specified named capture groups.
 * @param arr The `RegExpExecArray` to assert.
 * @param options The options specifying the expected named capture groups.
 * @throws An {@linkcode AssertionError} if the `arr.groups` does not match the expected named capture groups.
 */
export function assertTypedRegExpExecArray<T extends string>(
	arr: RegExpExecArray,
	options: TypedRegExpExecArrayOptions<T>,
): asserts arr is TypedRegExpExecArray<T> {
	assert(isRecord(arr.groups, options.groups))
}

function isRecord<T extends string = string>(
	x: unknown,
	keys?: readonly T[],
): x is Record<T, string> {
	if (x == null || typeof x !== 'object') return false

	if (keys != null) {
		for (const key of keys) {
			if (!Object.hasOwn(x, key) || typeof x[key as keyof typeof x] !== 'string') {
				return false
			}
		}

		return true
	}

	return Object.values(x).every((v) => typeof v === 'string')
}
