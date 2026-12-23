// Run before Tailwind v3 validates standalone CSS from the glass package.
module.exports = {
  plugins: [
    {
      postcssPlugin: 'liqui-glass-layer',
      Once(root) {
        if (!root.source?.input.file?.replaceAll('\\', '/').includes('@liqui-design/glass/')) return
        root.walkAtRules('layer', rule => {
          if (rule.params === 'base') rule.params = 'liqui-base'
        })
      },
    },
    require('tailwindcss'),
    require('autoprefixer'),
  ],
}
