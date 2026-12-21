# Slide & diagram reference

## Slide skeleton

```html
<section id="my-slide" data-part="Part 1 · Topic" data-cap="Caption shown before step 1.">
  <div class="kicker">Class 99 · Topic</div>
  <h2>Slide title</h2>
  <div class="cols">                      <!-- .cols = 4fr/6fr · .cols.w = 3fr/8fr · .cols.full = one column -->
    <ul class="bul">
      <li data-s="1" data-cap="Caption for step 1."><b>Term:</b> short text</li>
      <li data-s="2" data-cap="Caption for step 2."><b>Term:</b> short text</li>
    </ul>
    <div class="dia"> … diagram … </div>
  </div>
</section>
```

* `data-s="N"` — the element appears at build step N (a Reveal fragment).
* `data-cap` — text for the bottom-left caption. The highest visible step wins, so put it on the **bullet**,
  not on the matching diagram part.
* `data-part` — groups slides under a part; fills the title-slide timeline, divider lists and the menu.
* Title and divider slides use `class="dark"` and `data-background-color="#1a1a1a"` (copy from any deck).

## Diagram components (`shared/diagrams.js`)

Custom tags are replaced by inline SVG before Reveal starts. Any child with `s="N"` is build step N.

> HTML parser notes: custom tags are never self-closing, so close a tag that has following siblings
> (`<win …></win>`). Children inside `<seq>`/`<fsm>`/`<plot>` may be written `<msg …/>`. Use `or`
> instead of `||` in labels (`|` separates label lines). Write `&amp;&amp;` for `&&`.

### `<seq>` — timeline / sequence diagram

```html
<seq hosts="Host A|Host B" w="620" ml="150" mr="150" rowh="38">
  <msg  f="0" t="1" y="0" dy="1.5" l="Seq=92, 8 bytes" lp="0.4" s="1"/>
  <msg  f="1" t="0" y="1.5" dy="1.5" l="ACK=100" k="a" lost s="2"/>
  <pkt  f="0" t="1" y="0" dy="2" tx="0.4" l="" s="3"/>          <!-- shaded transmission band -->
  <note h="0" y="3" l="timeout|retransmit" side="l" c="r" s="3"/>
  <brace h="0" y="0" dy="3" l="RTT" c="r" side="l" off="120" s="3"/>
</seq>
```

| tag | attributes |
|-----|------------|
| `<seq>` | `hosts` (names, `\|`-separated, 2 or more) · `w` width · `ml`, `mr` margins · `rowh` row height |
| `<msg>` | `f`,`t` from/to host index · `y` start row · `dy` rows of travel (can be fractional) · `l` label · `lp` label position 0–1 along the arrow · `k` = `a` (ACK, ink) or `g` (muted) · `hl` red highlight · `lost` draws the ✕ cut-off |
| `<note>` | `h` host · `y` row · `l` text (`\|` = new line) · `side` `l`/`r` · `c` colour `r b g m` |
| `<brace>` | `h`,`y`,`dy`,`l`,`c`,`side`,`off` |

Space data arrows at least ~0.7 rows apart and put labels near the source end (`lp="0.2"`) so labels do not
collide on parallel lines.

### `<win>` — sliding window / sequence-number cells

```html
<win cells="aassuunn" start="0" n="4" base="2" next="4" legend="a s u n" bl="send_base" nl="nextseqnum" wl="window size N = 4"></win>
```

Cell codes: `a` ACKed · `s` sent, not ACKed · `u` usable · `n` not usable · `r` out-of-order (buffered) · `d` received.
`legend` lists codes to explain; `labels="a,b,c"` replaces the numbers.

### `<fsm>` — finite-state machine

```html
<fsm w="640" h="340">
  <st id="a" x="80"  y="60" l="CLOSED" w="110" h="40" init s="1"/>
  <st id="b" x="320" y="60" l="LISTEN" w="110" h="40" s="1"/>
  <ed from="a" to="b" l="event|-|action" ls="t" c="b" s="1"/>   <!-- a line "-" draws the rule -->
  <ed from="b" to="b" loop="t" l="timeout" c="r"/>              <!-- self-loop t|b|l|r -->
  <lb x="20" y="20" l="sender" c="b" a="start"/>                  <!-- free text label -->
</fsm>
```

`<ed>` options: `bend` (curve), `ls` label side `l r t b`, `lx`/`ly` nudge, `c` colour `b r g k m`.
(The edge tag is `<ed>`, not `<tr>`, because the HTML parser drops stray `<tr>`.)

### `<plot>` — line chart

```html
<plot w="620" h="340" xmin="0" xmax="24" ymin="0" ymax="16" xt="2" yt="2" xl="time (RTT)" yl="cwnd">
  <ser pts="0,8 1,9 2,10" c="b" l="label" s="1"/>
  <hl y="8" l="ssthresh" c="k"/>   <vl x="4" l="loss" c="r"/>
  <pt x="4" y="6" l="÷ 2" c="r"/>  <zone x1="0" x2="6" l="slow start" c="g"/>
</plot>
```

### Binary rows — `.brow`

`<div class="brow" data-bits="1110011001100110" data-label="1st number" data-flip="0,1" data-carry="1"></div>`
(used by the checksum slides in Class 13).

## Layout helpers (`shared/theme.css`)

`.cmp` + `.card` (two-column comparison) · `.gr` (event/action grid rows; `.h` header, `.red`/`.grn` tint) ·
`.statrow` + `.stat` · `.eq` (formula box) · `.obox`/`.dbox` · `.pill`/`.pillR` · `.qa` + `.q` (practice cards:
`<button>Show answer</button><div class="ans"><div><ul>…</ul></div></div>`).
