# Fonts: three sets by role

Specimen: `docs/design/fonts.html` (serve the project root, open `/docs/design/fonts.html`). Files: `public/fonts/<family>/`, subset WOFF2 plus the licence. Nothing is wired into `src/` yet. Downloaded 2026-12-23, all from the projects' own GitHub (release assets, or the repo's `fonts/` folder where there is no release).

Every font is SIL OFL 1.1. I read each licence file; the line that allows embedding and shipping them with the app: "Permission is hereby granted, free of charge, to any person obtaining a copy of the Font Software, to use, study, copy, merge, embed, modify, redistribute, and sell modified and unmodified copies of the Font Software", and condition 2: "may be bundled, redistributed and/or sold with any software, provided that each copy contains the above copyright notice and this license". So the licence file must stay beside each font.

| Font (role) | Source, version | Weights upstream | Full TTF | Subset WOFF2 |
|---|---|---|---|---|
| Resource Han Rounded CN 资源圆体 (name, body) | github.com/CyanoHao/Resource-Han-Rounded release v0.990, `RHR-CN-0.990.7z` | 7, ExtraLight to Heavy | Regular 14.66 MB, Medium 14.42 MB | 632 KB, 635 KB |
| ChillRoundM 寒蝉全圆体 (body) | github.com/Warren2060/ChillRound release v1.805 | 1 | 6.52 MB | 722 KB |
| LXGW Marker Gothic 霞鹜漫黑 (name) | github.com/lxgw/LxgwMarkerGothic release v1.016 (file says 1.015) | 1 | 3.62 MB | 316 KB |
| LXGW WenKai GB 霞鹜文楷 GB (name) and GB Screen (body) | github.com/lxgw/LxgwWenkaiGB and lxgw/LxgwWenKai-Screen, v1.530 | Light, Regular, Medium; Screen has 1 | Medium 26.16 MB, Screen 26.46 MB | 907 KB, 1,040 KB |
| Yozai 悠哉字体 (voice) | github.com/lxgw/yozai-font release v0.868 | Light, Regular, Medium | 15.61 MB, 15.24 MB | 226 KB, 223 KB |
| Xiaolai 小赖字体 (voice) | github.com/lxgw/kose-font release v3.126 | 1 | 22.22 MB | 162 KB |
| Fraunces (numeral), variable | github.com/undercasetype/Fraunces `fonts/variable`, v1.003 | wght 100–900, opsz, SOFT, WONK | 384 KB | 85 KB |
| Bricolage Grotesque (numeral), variable | github.com/ateliertriay/bricolage `fonts/variable`, v1.001 | wght 200–800, wdth, opsz | 408 KB | 112 KB |
| Instrument Serif (numeral) | github.com/Instrument/instrument-serif `fonts/ttf`, v1.000 | 1 | 70 KB | 11 KB |

Reserved names (OFL condition 3: a modified version, which a subset is, may not use a reserved font name). ChillRound reserves 'ChillRoundF' 'ChillRoundM', and Yozai's upstream reserves words containing "Y.Oz" or "YOz", so those subsets are renamed inside the file: **Jide Yuan** and **Jide Shouxie**. LXGW's licence explicitly lets web subsets keep the LXGW names. The others reserve no name that applies.

## What is in a subset
- Text faces (`*.subset.woff2`): 3,901 characters = GB2312 level 1 (3,755) + every character in `src/**/content.ts`, `src/features/**/*.tsx`, `src/lib/literacy.ts`, `supplements.ts`, `schedule.ts` + ASCII + CJK punctuation.
- Voice faces (`*.voice.woff2`): 899 characters = the app's own text + ASCII + family words (爸妈爷奶…). A name she types outside that falls back to the body font. Numeral faces (`*.latin.woff2`): ASCII and `·–—°×’`. Hinting is dropped (iOS ignores it).

```sh
cd /tmp/fonts && python3 -m venv venv && venv/bin/pip install fonttools brotli   # full TTFs in ./full
venv/bin/python - ~/dev/pill-reminder <<'EOF'
import glob,sys; r=sys.argv[1]
fs=glob.glob(r+'/src/**/content.ts',recursive=True)+glob.glob(r+'/src/features/**/*.tsx',recursive=True)+[r+'/src/lib/'+n for n in('literacy.ts','supplements.ts','schedule.ts')]
asc=set(map(chr,range(32,127))); app=set().union(*(set(open(f,encoding='utf-8').read()) for f in fs))|asc|set('　、。·—…‘’“”「」『』！（），：；？～')
gb1={bytes([a,b]).decode('gb2312') for a in range(0xB0,0xD8) for b in range(0xA1,0xFF) if (a,b)<(0xD7,0xFA)}
w=lambda n,s:open(n,'w',encoding='utf-8').write(''.join(sorted(c for c in s if c>=' ')))
w('chars.txt',app|gb1|set('〈〉《》【】×°℃→←↑↓✓μ％￥')); w('voice.txt',app|set('爸妈爷奶姥公婆姐妹哥弟叔姨舅')); w('latin.txt',asc|set('·–—°×’'))
EOF
sub(){ venv/bin/pyftsubset "full/$1" --text-file="$2" --flavor=woff2 --no-hinting --desubroutinize --layout-features='*' --output-file="out/$3"; }
sub ResourceHanRoundedCN-Regular.ttf chars.txt ResourceHanRoundedCN-Regular.subset.woff2   # same line for every text face
sub Yozai-Medium.ttf voice.txt JideShouxie-Medium.voice.woff2; sub Fraunces-VF.ttf latin.txt Fraunces-VF.latin.woff2
# renamed subsets: open with fontTools TTFont, name.setName("Jide Yuan", id, …) for name IDs 1, 3, 4, 6, 16; save with flavor woff2
```

## The sets (brand stays the Songti-style serif; end each real stack with `-apple-system, "PingFang SC"`; `@font-face` rules are in `docs/design/fonts.html`)
```css
.set-a { --font-brand: "Iowan Old Style","Songti SC",serif; --font-numeral: "Fraunces",serif; /* wght 500, "SOFT" 100, "WONK" 0 */
  --font-name: "RHR CN",sans-serif; /* 500 */ --font-body: "RHR CN",sans-serif; /* 400 */ --font-voice: "Jide Shouxie","RHR CN",sans-serif; /* Yozai 500 */ }
.set-b { --font-brand: "Iowan Old Style","Songti SC",serif; --font-numeral: "Bricolage Grotesque",sans-serif; /* wght 600, wdth 88 */
  --font-name: "LXGW Marker Gothic",sans-serif; --font-body: "Jide Yuan",sans-serif; /* ChillRoundM */ --font-voice: "Xiaolai","Jide Yuan",sans-serif; }
.set-c { --font-brand: "Iowan Old Style","Songti SC",serif; --font-numeral: "Instrument Serif",serif;
  --font-name: "LXGW WenKai GB",serif; /* 500 */ --font-body: "LXGW WenKai GB Screen",serif; --font-voice: "Xiaolai","LXGW WenKai GB Screen",serif; }
```

## Ranking for a sixty-year-old on an iPhone 14 (judged from 1x and 2x renders in desktop Chrome, not on a phone)
1. **A, 1.58 MB. Recommended.** Resource Han Rounded has even strokes and a large face: 镁 螯 囊 stay open at 14px, and it has a true Medium, so names are bold without faking. Its digits and Latin (08:30, BioSil, Omega-3) are plain and clear. Fraunces gives the date and times character without thin strokes. Yozai handwriting only for the sheep and the greeting reads warm, not childish.
2. **C, 2.12 MB.** Closest to "handwritten", and the Screen cut holds up at 17px. At 15 and 14px in grey it is thinner and smaller than A; Instrument Serif's digits are thin and narrow (15:30). To use it, raise the small sizes by 1–2px and use Fraunces for numerals. Heaviest download.
3. **B, 1.31 MB.** ChillRound is a good clear body face, but both CJK faces have one weight (bold is synthesised: acceptable at 17px, smeary on dense characters), and Marker Gothic at name size is light and its Latin misleads: the O in "Omega-3" reads as 0.
Mixed use: A as is. For more handwriting without losing legibility, swap A's voice to Xiaolai (162 KB, looser), or set only the greeting in WenKai GB Medium. Keep handwriting off names, amounts and anything with a status.

## Loading
- `font-display: swap` on name and body (first paint in PingFang, then swap); `optional` is fine for voice and numeral. Preload only the body file: `<link rel="preload" as="font" type="font/woff2" crossorigin>`.
- Declare weight ranges (`font-weight: 500 700` on the Medium file) so Safari never synthesises bold on top of Medium. iOS Safari supports WOFF2 and variable fonts; `font-variation-settings` works for SOFT and wdth. Check on a real iPhone: nothing here was tested on one.
- 1.3–2.1 MB per set is a lot on mobile data: cache the files in the service worker, and consider cutting GB2312 level 1 down if every label comes from the app's own text. Rare characters outside the subset (a typed product name) fall back to PingFang mid-word. That is visible but harmless.
