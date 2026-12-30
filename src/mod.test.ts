import { assertEquals } from '@std/assert'
import { convertReplacerArgs, type TypedRegExpExecArray } from './mod.ts'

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
		const _g: Record<'initial', string | undefined> = result.groups
		const _g2: Record<string, string | undefined> = result.groups

		// @ts-expect-error should fail because 'other' is not a specified group name
		const _g3: Record<'other', string> = result.groups
		// @ts-expect-error should fail because result.groups is not undefined
		const _g4: undefined = result.groups

		// @ts-expect-error should fail because 'other' is not a specified group name
		const _r: TypedRegExpExecArray<'other'> = result

		const _r1: TypedRegExpExecArray<'initial'> = result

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

Deno.test('nullish capture groups', () => {
	const re = /(?<a>a)?(?<b>b)?(?<c>c)?(?<d>d)?/
	const str = 'abd'
	const groups = ['a', 'b', 'c', 'd'] as const

	const check = (m: RegExpExecArray | TypedRegExpExecArray<typeof groups[number]>) => {
		assertEquals(m, re.exec(str))

		assertEquals(m.slice(1), ['a', 'b', undefined, 'd'])

		assertEquals(
			m.groups,
			Object.assign(Object.create(null), {
				a: 'a',
				b: 'b',
				// TS types are wrong for optional capture groups
				c: undefined as string | undefined as string,
				d: 'd',
			}),
		)
	}

	str.replace(re, (...args) => {
		const m = convertReplacerArgs(args)
		check(m)
		return ''
	})

	str.replace(re, (...args) => {
		const m = convertReplacerArgs(args, { groups })
		check(m)
		return ''
	})
})
