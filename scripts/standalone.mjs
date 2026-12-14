import { readFileSync as read, writeFileSync as write } from 'node:fs'
const html = read('dist/index.html', 'utf8')
const { parts } = JSON.parse(read('dist/zone.json', 'utf8'))
const zone = Buffer.concat(
  Array.from({ length: parts }, (_, i) => read('dist/zone' + i + '.bin')),
).toString('base64')
const source = html
  .replace(
    /<link rel="stylesheet" crossorigin href="\.\/assets\/(.*?\.css)">/,
    (_, file) => {
      const css = read('dist/assets/' + file, 'utf8').replace(
        /url\(\.\/(.*?\.(woff2?))\)/g,
        (_, name, format) =>
          'url(data:font/' +
          format +
          ';base64,' +
          read('dist/assets/' + name).toString('base64') +
          ')',
      )
      return '<style>' + css + '</style>'
    },
  )
  .replace(
    /<script type="module" crossorigin src="\.\/assets\/(.*?\.js)"><\/script>/,
    (_, file) => {
      const js = read('dist/assets/' + file, 'utf8').replace(
        /<\/script/gi,
        '<\\/script',
      )
      return (
        '<script>window.zone="' +
        zone +
        '"</script><script type="module">' +
        js +
        '</script>'
      )
    },
  )
if (!source.includes('window.zone=') || source.includes('"./assets/'))
  throw Error('Check Vite output structure')
const notices = read('public/NOTICES.txt', 'utf8').replaceAll('--', '—')
write('dist/Druskininkai-Drift.html', source + '\n<!--\n' + notices + '\n-->')
