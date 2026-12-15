import {defineConfig} from 'vite'
export default defineConfig({build:{rollupOptions:{input:["index","worlds","attractions","groups","event","lounge","about","visit","contact"].map(name=>name+'.html')}}})


