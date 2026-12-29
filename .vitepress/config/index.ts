import { defineConfig } from 'vitepress'
import { shared } from './shared.ts'
import { en } from './en.ts'
import { zh } from './zh.ts'
import { ja } from './ja.ts'

export default defineConfig({
	...shared,
	locales: {
		root: { label: 'English', ...en },
		zh: { label: "简体中文", ...zh },
		ja: { label: "日本語", ...ja },
	},
})
