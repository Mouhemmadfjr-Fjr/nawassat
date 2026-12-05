import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';

const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1];
const hasCustomDomain = existsSync('CNAME') || existsSync('public/CNAME');
const base = process.env.GITHUB_ACTIONS === 'true'
  && repositoryName
  && !repositoryName.endsWith('.github.io')
  && !hasCustomDomain
  ? `/${repositoryName}/`
  : '/';

export default defineConfig({
  base,
  server: {
    hmr: false,
  },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          'three-addons': [
            'three/examples/jsm/controls/OrbitControls.js',
            'three/addons/environments/RoomEnvironment.js',
            'three/addons/postprocessing/EffectComposer.js',
            'three/addons/postprocessing/RenderPass.js',
            'three/addons/postprocessing/SSAOPass.js',
            'three/addons/postprocessing/UnrealBloomPass.js',
            'three/addons/postprocessing/OutputPass.js',
            'three/addons/postprocessing/ShaderPass.js',
            'three/addons/shaders/VignetteShader.js',
          ],
          gsap: ['gsap'],
          katex: ['katex'],
          'chart-js': ['chart.js'],
        },
      },
    },
  },
});