import {defineConfig} from "vite";
import uni from "@dcloudio/vite-plugin-uni";
import AutoImport from 'unplugin-auto-import/vite';
import Components from '@uni-helper/vite-plugin-uni-components';
import {UvResolver} from "@uni-helper/vite-plugin-uni-components/resolvers";


export default defineConfig(async() => {
    const UnoCss = await import('unocss/vite').then(i => i.default)
    return {
        css: {
            postcss: {
                plugins: []
            }
        },
        plugins: [
            Components({
                resolvers: [UvResolver()],
                dts: "components.d.ts"
            }),
            uni(),
            UnoCss(),
            AutoImport({
                imports: ['vue', 'uni-app', 'pinia'],
                dirs: ["./src/api", "./src/utils"],
                dts: 'auto-import.d.ts'
            })
        ]
    }
})

