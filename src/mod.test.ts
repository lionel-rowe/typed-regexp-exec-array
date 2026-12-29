import { assertEquals, assertThrows } from '@std/assert'
import { assertTypedRegExpExecArray, convertReplacerArgs, type TypedRegExpExecArray } from './mod.ts'

Deno.test(assertTypedRegExpExecArray.name, async (t) => {
	await t.step('assertGroups with correct groups', () => {
		const groups = Object.assign(Object.create(null), { initial: 'H' }) as Record<'initial', string>
		const arr: RegExpExecArray = Object.assign(
			['Hello', 'H'] as [string, ...string[]],
			{
				index: 0,
				input: 'Hello world',
				groups,
			},
		)

		// @ts-expect-error should fail because arr is not yet asserted as TypedExecArray
		const _g: TypedRegExpExecArray<'initial'> = arr
		assertTypedRegExpExecArray(arr, { groups: ['initial'] })
		const _g1: TypedRegExpExecArray<'initial'> = arr
	})

	await t.step('assertGroups with incorrect groups', () => {
		const groups = Object.assign(Object.create(null), { initial: 'H' }) as Record<'initial', string>
		const arr: RegExpExecArray = Object.assign(
			['Hello', 'H'] as [string, ...string[]],
			{
				index: 0,
				input: 'Hello world',
				groups,
			},
		)
		assertThrows(() => assertTypedRegExpExecArray(arr, { groups: ['other'] }))
	})
})

Deno.test(convertReplacerArgs.name, async (t) => {
	const groups = Object.assign(Object.create(null), { initial: 'H' }) as Record<'initial', string>

	await t.step('unspecified groups', () => {
		const args = ['Hello', 'H', 0, 'Hello world', groups] as const
		const regexpExecArray = Object.assign(
			['Hello', 'H'] as [string, ...string[]],
			{
				index: 0,
				input: 'Hello world',
				groups,
			},
		)

		assertEquals(
			convertReplacerArgs(args),
			regexpExecArray,
		)
	})

	await t.step('specified groups', () => {
		const args = ['Hello', 'H', 0, 'Hello world', groups] as const

		const regexpExecArray = Object.assign(
			['Hello', 'H'] as [string, ...string[]],
			{
				index: 0,
				input: 'Hello world',
				groups,
			},
		)

		const result = convertReplacerArgs(args, { groups: ['initial'] })

		// should succeed because 'initial' is a specified group name
		const _g: Record<'initial', string> = result.groups
		const _g2: Record<string, string> = result.groups
		// @ts-expect-error should fail because 'other' is not a specified group name
		const _g3: Record<'other', string> = result.groups
		// @ts-expect-error should fail because result.groups is not undefined
		const _g4: undefined = result.groups

		// @ts-expect-error should fail because 'other' is not a specified group name
		const _r: TypedRegExpExecArray<'other'> = result

		const _r1: TypedRegExpExecArray<'initial'> = result
		const _r2: RegExpExecArray = result

		const _x0Str = result[0] as string
		// @ts-expect-error should fail because result[0] is always a string
		const _x0Und = result[0] as undefined

		const _x1Str = result[1] as string
		const _x1Und = result[1] as undefined

		assertEquals(result, regexpExecArray)
	})
})

Deno.test('index', () => {
	assertEquals(
		'Hello world'.replace(/\w+/g, (...args) => {
			const m = convertReplacerArgs(args)
			return `${m.index}:${m[0]}`
		}),
		'0:Hello 6:world',
	)
})

Deno.test('named capture groups', () => {
	assertEquals(
		'Hello world'.replaceAll(/(?<initial>\w)\w+/g, (...args) => {
			const m = convertReplacerArgs(args)
			return m.groups!.initial!
		}),
		'H w',
	)
})
