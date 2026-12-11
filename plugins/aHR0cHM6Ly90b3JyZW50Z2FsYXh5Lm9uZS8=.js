const cheerio = require('cheerio')
const got = require('got')
const defaultURL = atob('aHR0cHM6Ly90b3JyZW50Z2FsYXh5Lm9uZS8=')
const name = atob('VG9ycmVudCBHYWxheHk=')

const get = (query, cat) => {
  const torrents = []
  const url = defaultURL + 'get-posts/?keywords=' + query
  return got(url, { timeout: 3500 }).then((html) => {
    const $ = cheerio.load(html.body)

    $('.tgxtable .tgxtablerow').each((index, elm) => {
      const $elm = cheerio.load(elm)

      try {
        const n = $elm('a.txlight span b')
        const t = $(elm).html().match(/magnet:\?.*announce/)[0]
        const s = $(elm).find('span[title="Seeders/Leechers"]').eq(0).text()
        const g = $elm('.badge-secondary').eq(0).text()

        if (!t.match(new RegExp(cat, 'i'))) {
          throw new Error('none')
        }

        const data = {
          name: n.text(),
          magnet: t,
          peers: s.match(/\d+/g)[1] || 0,
          seeds: s.match(/\d+/)[0] || 0,
          size: (() => {
            let _s = 0
            const s = parseFloat(g).toString()
            if (g.match(/g/i)) _s = s * 1024 * 1024 * 1024
            if (g.match(/m/i)) _s = s * 1024 * 1024
            if (g.match(/k/i)) _s = s * 1024
            return parseInt(_s)
          })(),
          source: name
        }
        torrents.push(data)
      } catch (e) {}
    })
    return torrents
  }).catch((err) => {
    console.log(err)
    return []
  })
}

module.exports = {
  name: name,
  url: defaultURL,
  search: (opts) => {
    const req = {}

    // categories is broken
    switch (opts.type) {
      case 'show':
        req.cat = 'TV'
        break
      case 'movie':
        req.cat = 'movie'
        break
    }

    return get(opts.keywords, req.cat)
  }
}
