/* cn3 · course map — the single place that lists the classes.
   Used by: title-slide timelines, the in-deck menu (class links) and the landing page. */
window.COURSE = {
  code: 'CSE 323',
  name: 'Computer Networks',
  chapter: 'Chapter 3 · Transport Layer',
  book: 'Kurose & Ross, Computer Networking: A Top-Down Approach',
  classes: [
    { n: 13, slug: '13-transport-basics',      slides: '1–27',  short: 'Transport services · Mux/Demux · UDP',
      title: 'Transport basics, multiplexing & UDP',
      topics: ['Transport vs network layer', 'Multiplexing / demultiplexing (UDP 2-tuple, TCP 4-tuple)', 'UDP header & checksum'] },
    { n: 14, slug: '14-reliable-transfer',     slides: '28–55', short: 'Reliable data transfer (rdt 1.0 → 3.0)',
      title: 'Principles of reliable data transfer',
      topics: ['rdt1.0, rdt2.0, rdt2.1, rdt2.2', 'rdt3.0 (loss + timer)', 'Stop-and-wait utilization'] },
    { n: 15, slug: '15-pipelining-tcp-intro',  slides: '56–65', short: 'Pipelining · Go-Back-N · Selective Repeat · TCP intro',
      title: 'Pipelining, GBN, Selective Repeat & TCP basics',
      topics: ['Pipelined protocols', 'Go-Back-N and Selective Repeat', 'TCP overview, segment structure, seq/ACK numbers'] },
    { n: 16, slug: '16-tcp-reliability',       slides: '66–79', short: 'TCP reliability · Flow control · Connection management',
      title: 'TCP reliable transfer, flow control & connections',
      topics: ['Sender, receiver, retransmission scenarios, fast retransmit', 'Flow control (rwnd)', '3-way handshake & closing'] },
    { n: 17, slug: '17-congestion-control',    slides: '80–86', short: 'Congestion control',
      title: 'Congestion control',
      topics: ['Congestion vs flow control', 'AIMD, cwnd', 'Slow start, congestion avoidance, ssthresh'] }
  ]
};
