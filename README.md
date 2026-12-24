# cn3 — Transport, Network & Link Layer slides

Visual, step-by-step slide decks for **CSE 323 · Computer Networks · Chapter 3 (Transport), Chapter 4 (Network layer)
and Chapter 6 (Link layer & LANs)** — classes 13–24 — based on Kurose & Ross, *Computer Networking: A Top-Down Approach* (8th ed.).
Written in simple Bangla mixed with English technical terms. Built with [Reveal.js](https://revealjs.com).

| Class | Deck | Class slides | Topics |
|------:|------|:-----------:|--------|
| 13 | [`classes/13-transport-basics`](classes/13-transport-basics/index.html) | 1–27 | transport vs network layer · mux/demux · UDP · checksum |
| 14 | [`classes/14-reliable-transfer`](classes/14-reliable-transfer/index.html) | 28–55 | rdt1.0 → 3.0 · stop-and-wait utilization |
| 15 | [`classes/15-pipelining-tcp-intro`](classes/15-pipelining-tcp-intro/index.html) | 56–65 | pipelining · Go-Back-N · Selective Repeat · TCP segment · seq/ACK |
| 16 | [`classes/16-tcp-reliability`](classes/16-tcp-reliability/index.html) | 66–79 | TCP retransmission · fast retransmit · flow control · 3-way handshake · close |
| 17 | [`classes/17-congestion-control`](classes/17-congestion-control/index.html) | 80–86 | congestion vs flow control · AIMD · slow start · congestion avoidance |
| 18 | [`classes/18-network-basics`](classes/18-network-basics/index.html) | NL 2–13, 32–33 | forwarding vs routing · longest prefix match · IPv4 datagram · fragmentation |
| 19 | [`classes/19-ipv4-addressing-dhcp`](classes/19-ipv4-addressing-dhcp/index.html) | NL 14–26 | addressing · subnets · CIDR · subnetting · DHCP |
| 20 | [`classes/20-nat-ipv6`](classes/20-nat-ipv6/index.html) | NL 27–31, 34–48 | NAT · IPv6 header/addresses · tunneling |
| 21 | [`classes/21-sdn-openflow`](classes/21-sdn-openflow/index.html) | — (book) | match-plus-action · OpenFlow · SDN control plane |
| 22 | [`classes/22-link-layer-errors`](classes/22-link-layer-errors/index.html) | — (guide, book) | link-layer services · parity · checksum · CRC |
| 23 | [`classes/23-multiple-access`](classes/23-multiple-access/index.html) | — (guide, book) | TDMA/FDMA · ALOHA · CSMA/CD · taking turns |
| 24 | [`classes/24-mac-arp-switches`](classes/24-mac-arp-switches/index.html) | — (guide, book) | MAC · ARP · Ethernet · switches · a day in the life of a web request |

**Source markers (classes 18–24):** a red pill at the top-right of a slide — *ফাইলে নেই · বই থেকে* — means that
slide's content was **not** in the files provided (lecture PDF / study guide) and was written from the textbook's
standard material; *আংশিক ফাইলে* means only partly. Class 21 (OpenFlow/SDN) and the error-detection, ALOHA and
CIDR/subnetting parts are marked this way. The Network-layer lecture PDF also covers routing algorithms
(Dijkstra, distance vector, AS routing), which are not in the mid-after syllabus and are not turned into slides.

Every deck ends with **study-guide practice cards** (click *Show answer*). Answers that are not in the
study guide were worked out by hand and are marked as such on the slide.

## Run it

No build step. Open `index.html` (landing page) in a browser — it needs internet only for Reveal.js and
the web fonts (both load from a CDN). To serve locally:

```powershell
python -m http.server 8000
```

then open <http://localhost:8000>.

### Keyboard

| Key | Action |
|-----|--------|
| `→` / `Space` | next step |
| `←` | previous step |
| `M` | menu with every slide and class link |
| `R` | replay the current slide's animation |
| `F` | fullscreen |

Every step has its own URL (`#/slide-id/step`), so a link opens exactly the slide and build step you share.

## Project layout

```
cn3/
├─ index.html                 landing page (reads shared/course.js)
├─ shared/                    one design system, used by every deck
│  ├─ theme.css               colours, typography, layout, components
│  ├─ diagrams.js             declarative SVG components  <seq> <win> <fsm> <plot>
│  ├─ deck.js                 Reveal setup, step builds, captions, menu, progress bar
│  └─ course.js               the course map: classes, titles, topics
├─ classes/
│  └─ NN-slug/index.html      one self-contained deck per class
└─ docs/
   ├─ components.md           how to write slides & diagrams
   └─ class13-speech-script.md  Bangla speaking script for Class 13
```

A class page is: the `<section>` slides, then four script tags
(`reveal.js`, `course.js`, `diagrams.js`, `deck.js`) and `Deck.start({ cls: N })`.

## Adding or editing a slide

See [`docs/components.md`](docs/components.md). In short: a slide is a `<section>` with a kicker, a title,
a `.cols` grid (≤ 5 one-line bullets on the left, the diagram on the right), and `data-s="N"` on anything
that should appear at step N. `data-cap` on a bullet sets the caption shown at the bottom.

## Design rules

Flat look (no gradients, shadows or emoji) · IBM Plex Sans / Plex Mono / Noto Sans Bengali · palette
`#f6f5f1 / #141414 / #3b6ea5 / #b4533f / #4a7c4e` · little text, one idea per step · worked examples
instead of paragraphs.
