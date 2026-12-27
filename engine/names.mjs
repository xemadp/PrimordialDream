// Original sound inventories. The middle syllable may be silent.
const patterns = {
  Azhravan: [
    'Azh Mehr Khor Vash Zhal Sor Dahr Nesh Kesh Arv Pir Afs Zur Shahr Rosht Beh Zand Tir Vard Sahr',
    'ava i u az a e o ai ish ar ush an',
    'var zhin farr nak vash shir vand rukh diz gan vek ruz',
  ],
  'Suyun Reach': [
    'Qiu Ren Shun Yue Tsen Xiu Lin Zhu Yan Wen Kei Shu Rei Yun Zhi Xun Jian Huan Chao Luo',
    'su mei yu lin nan xue shao pei yan en lu ruo',
    'shen lian zai huo yun ruo qin lan tsu wei fen yue',
  ],
  Wychmere: [
    'Wyn Ald Hest Briar Thorn Os Fen Mor Wulf Ash Eld Bran Rook Hart Isen Harl Grev Mer Breth Edr',
    'en a i el o u eth an es ar er in',
    'ric wold wen wick lin wyrd ward red win helm bryn mar',
  ],
  'Khordun Deeps': [
    'Drom Khar Thrum Vond Ghal Brok Thal Dur Krag Huld Bar Grim Orm Khaz Zorn Skar Ulm Thurn Brak Grom',
    'a ul o ar i un an e or ur in al',
    'drik gunn vek dorn bur nald grim rik dom krun dag mund',
  ],
  'Varkesh Marches': [
    'Vrak Skor Ruz Tark Khur Brak Grash Thok Zog Rok Varg Dor Kraz Uzh Ashk Raz Ghor Korg Drav Urg',
    'a u i o e ak ul an or ir ug az',
    'gath rak za vuk mok drak gar thok ka naz zha rog',
  ],
  Lethiriel: [
    'Ael Lyr Thal Oth Siel Nyv Eir Vael Myn Aith Caer Ilv Leth Vyr Sair Nym Arl Fae Esh Syl',
    'ae i a o e u ia ai ui eo ei io',
    'riel thil van lis mith wyn nel siel dor naen vell roth',
  ],
};

// Exclude accidental overlaps with the retired catalog.
const reserved = new Set(['Behruz','Aldric','Eldred','Merlin','Dorka','Sylvan']);
export const names = Object.fromEntries(Object.entries(patterns).map(([region, [heads,links,tails]]) => {
  const pool = new Set();
  for (const head of heads.split(' ')) {
    for (const link of ['', ...links.split(' ')]) {
      for (const tail of tails.split(' ')) {
        if (head.toLowerCase() === tail || (link && head.toLowerCase().endsWith(link)) || link === tail) continue;
        const word = head + link + tail;
        if (!reserved.has(word) && !/([a-z])\1|[aeiou]{3}|[^aeiouy]{5}/i.test(word)) pool.add(word);
      }
    }
  }
  return [region, [...pool]];
}));
