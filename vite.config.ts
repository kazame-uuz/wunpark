import {defineConfig} from 'vite'
export default defineConfig({
  // The venue and Time Rift use separate Three.js versions. Keep the dev
  // optimizer from folding their same-named Three.js imports into one entry.
  optimizeDeps:{exclude:['three','lettra']},
  build:{
    rollupOptions:{
      input:[
        ...["index","worlds","attractions","groups","pricing","event","lounge","about","visit","contact"].map(name=>name+'.html'),
        'experiments/tidal-letters/index.html',
        'experiments/lettra-reference/index.html'
      ]
    }
  }
})


