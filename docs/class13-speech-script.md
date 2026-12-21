# Class 13 — Speech Script
**Transport Layer: Mux/Demux ও UDP**

> Slide নম্বর আর title দেখে মিলিয়ে নাও: নম্বরগুলো slide-এর নিচের ডানদিকের counter (01 / 27) অনুযায়ী। প্রতিটা slide-এ → চাপলে যে ক্রমে জিনিস আসে, speech-ও সেই ক্রমে লেখা।

---

## 01 — Transport Layer (Title)

আজকে আমরা Chapter 3, Transport Layer শুরু করছি, আর এটা Class 13। ডানদিকের timeline-এ দেখো, Chapter 3 পাঁচটা class জুড়ে চলবে: Class 13 থেকে 17। আজকের class-এ তিনটা জিনিস শিখবো। এক, transport layer কী করে আর network layer থেকে তার পার্থক্য কোথায়। দুই, multiplexing আর demultiplexing, যেখানে UDP-র 2-tuple আর TCP-র 4-tuple আসবে। তিন, UDP-র header আর checksum। পরের class-এ আমরা reliable data transfer দিয়ে শুরু করবো।

---

## 02 — Part 1: Transport services

Part 1-এ আমরা দেখবো transport layer আসলে কী service দেয়। নিচের তালিকায় এই part-এর slide-গুলো আছে: transport layer কী করে, host আর process-এর পার্থক্য, household analogy, sender ও receiver-এর কাজ, আর TCP বনাম UDP।

---

## 03 — Transport layer কী করে?

এই diagram-এ Host A আর Host B আছে, আর মাঝখানে network, মানে ISP আর router-রা। প্রথমে লক্ষ করো, দুই host-এর transport layer-এর মাঝে একটা "logical end-end transport" তীর। এর মানে হলো, দুই host-এ চলা application process-গুলো মনে করে তারা সরাসরি connected, যদিও মাঝে অনেক router আছে। এরপর দেখো, transport layer শুধু end system-এ আছে, router-এর ভেতরে transport layer নেই; router শুধু network layer পর্যন্ত কাজ করে। Sender-এর কাজ হলো application-এর message ভেঙে segment বানানো আর সেটা network layer-কে দেওয়া। Receiver উল্টোটা করে: segment জোড়া দিয়ে আবার message বানায় আর application layer-কে দেয়। শেষে মনে রাখো, Internet-এ transport protocol দুইটা: TCP আর UDP।

---

## 04 — Host-to-host বনাম process-to-process

এখানে Host A-তে দুইটা process, P1 আর P2, আর Host B-তে P3 আর P4। কালো মোটা তীরটা হলো network layer, আর সে শুধু host থেকে host-এ data পৌঁছায়, আর host চেনে IP address দিয়ে। নীল তীরগুলো transport layer: সে process থেকে process-এর মধ্যে যোগাযোগ করায়, আর process চেনে port number দিয়ে। এখানে মনে রাখার একটা জিনিস, transport layer network layer-এর service-এর উপর নির্ভর করে, আবার সেটাকে উন্নত করে, ইংরেজিতে "relies on" আর "enhances"। শেষে একটা সহজ কথা: network layer data-কে ঠিক বাসায় পৌঁছে দেয়, আর transport layer সেটা ঠিক মানুষের হাতে দেয়। ডানদিকে P3-র চারপাশে লাল বৃত্ত সেটাই বোঝাচ্ছে।

---

## 05 — Household analogy

কথাটা আরও পরিষ্কার করতে একটা উদাহরণ নিই। Ann-এর বাসায় 12 জন kid, আর Bill-এর বাসায় আরও 12 জন kid, আর তারা একে অপরকে চিঠি পাঠায়। এখানে প্রতিটা বাসা হলো একটা host, প্রতিটা kid হলো একটা process, আর খামে ভরা চিঠি হলো application message। Ann আর Bill হলো transport protocol: Ann তার বাসার সবার চিঠি জোগাড় করে পাঠায়, আর Bill চিঠি এলে নাম দেখে যার চিঠি তার হাতে দেয়। এই দুইটা কাজকেই বলে multiplexing আর demultiplexing। আর মাঝখানের Postal service হলো network-layer protocol: সে শুধু এক বাসা থেকে আরেক বাসায় চিঠি নেয়, ভেতরে কোন kid-এর চিঠি সেটা সে জানেই না।

---

## 06 — Sender side: message → segment

Sender host-এর transport layer ঠিক কী করে, সেটা চারটা ধাপে দেখি। ধাপ ১: উপর থেকে application-এর একটা message আসে। ধাপ ২: transport layer header-এর field-গুলোর value ঠিক করে, যেমন source port, তারপর dest port, তারপর আরও কিছু field, যেগুলো পরে দেখবো। ধাপ ৩: ওই header, যার নাম Th, আর app message একসাথে মিলে একটা segment হয়। এই header-এ এমন তথ্য থাকে যা receiver পরে কাজে লাগায়, যেমন port number। ধাপ ৪: segment-টা নিচে network layer-কে, মানে IP-কে, দিয়ে দেওয়া হয়, আর সে ওটা পাঠিয়ে দেয়।

---

## 07 — Receiver side: segment → message

এবার receiver-এর দিক, আর এটা sender-এর ঠিক উল্টো। ধাপ ১: IP থেকে segment আসে। ধাপ ২: transport layer header-এর value-গুলো check করে। ধাপ ৩: header সরিয়ে ভেতর থেকে application message বের করে। ধাপ ৪, আর এটাই সবচেয়ে গুরুত্বপূর্ণ: message-টা socket দিয়ে সঠিক process-এ পৌঁছে দেয়, আর এই কাজটার নাম demultiplexing। কিন্তু সে কীভাবে জানে কোন process-এর message? সেটা আমরা সামনের slide-গুলোতে দেখবো।

---

## 08 — দুইটা প্রধান protocol: TCP আর UDP

Internet-এ দুইটা transport protocol, আর এখানে পাশাপাশি রাখা আছে। TCP-র পুরো নাম Transmission Control Protocol: সে reliable, আর data in-order পৌঁছায়, মানে সব data ঠিক ক্রমে আসে। এর সাথে TCP-তে congestion control আছে, flow control আছে, আর data পাঠানোর আগে connection setup করতে হয়। উল্টোদিকে UDP, মানে User Datagram Protocol: সে unreliable আর unordered, মানে segment হারাতে পারে বা ক্রম উল্টে যেতে পারে। UDP-তে এসব কিছুই নেই, তাই তাকে বলে "no-frills", মানে best-effort IP-র উপর সামান্য একটা extension। নিচের লাল বক্সে একটা জিনিস মনে রাখো: delay guarantee আর bandwidth guarantee, এই দুইটা TCP বা UDP কেউই দেয় না।

---

## 09 — Part 2: Multiplexing & demultiplexing

Part 2-তে আমরা দেখবো একটা host-এ অনেকগুলো process চলছে, তাহলে data ঠিক process-এ যায় কীভাবে। এই part-এ আছে: mux আর demux-এর ধারণা, Firefox-এর প্রশ্ন, highway analogy, demux কীভাবে কাজ করে, আর UDP ও TCP socket কীভাবে চেনা হয়।

---

## 10 — Mux sender-এ, demux receiver-এ

বাঁদিকে sender host, আর ডানদিকে receiver host। প্রথমে socket: প্রতিটা process-এর নিচে ছোট কালো চৌকোনাটা হলো socket, যা process আর network-এর মাঝের দরজা। Process এই socket দিয়েই data পাঠায় আর পায়। এখন multiplexing, sender-এ: transport layer অনেক socket থেকে data নেয়, আর প্রতিটা data-র সাথে একটা header লাগায়, তারপর নিচে network-এ পাঠায়। মাঝখানের segment-গুলো দেখো: একটার header-এ লেখা "→P3", আরেকটার "→P4", মানে কোন process-এর জন্য সেটা header-এই লেখা আছে। Receiver-এ demultiplexing: transport layer ওই header পড়ে, আর segment-কে সঠিক socket-এ পৌঁছে দেয়। মূল কথা হলো, sender যে header লাগায়, receiver সেই header দিয়েই demux করে।

---

## 11 — Message Firefox-এর কাছেই গেল কীভাবে?

উপরে HTTP server একটা HTTP message পাঠাচ্ছে। প্রথমে application একটা HTTP msg বানায়। Transport layer তার সামনে Ht লাগায়, Ht মানে transport header। তারপর network layer লাগায় Hn, মানে network header। এভাবে datagram network-এর মধ্য দিয়ে client-এ পৌঁছায়। Client-এ network layer আগে Hn খুলে ফেলে, তারপর transport layer-এর কাছে থাকে Ht আর HTTP msg। এখন প্রশ্ন: client-এ Firefox, Netflix আর Skype, তিনটাই চলছে, তাহলে message কোনটার? উত্তর লুকিয়ে আছে Ht-তে: ওই header-এর destination port number দেখে transport layer বুঝে যায় এটা Firefox-এর socket-এর। ডানদিকের লাল বর্ডার সেই Ht আর Firefox-কে দেখাচ্ছে।

---

## 12 — Highway analogy

এবার রাস্তার উদাহরণ। বাঁদিকে multiplexing: অনেকগুলো lane থেকে গাড়ি এসে একটা রাস্তায় মিশে যাচ্ছে, মানে অনেক socket-এর data একটা network link-এ যাচ্ছে। ডানদিকে demultiplexing: একটা রাস্তা থেকে প্রতিটা গাড়ি নিজের exit ধরে বেরিয়ে যাচ্ছে, মানে প্রতিটা segment নিজের socket-এ যাচ্ছে। Exit-এর sign-এ P1, P2, P3 লেখা আছে। এই exit sign-এর কাজটাই করে header-এর port number। তাই লাল বর্ডার দেওয়া sign-গুলোকে port number ভেবে নিতে পারো।

---

## 13 — Demultiplexing কীভাবে কাজ করে

আগের slide-এর উত্তরটা এখানে বিস্তারিত দেখা যাক। বাইরের নীল বক্সটা একটা IP datagram, আর তার header-এ থাকে source IP address আর destination IP address। প্রতিটা datagram-এর ভেতরে একটা transport-layer segment থাকে, ভেতরের সাদা বক্সটা সেটা। Segment-এর প্রথম দুটো field হলো source port number আর dest port number, আর প্রতিটা 16 bit করে, দুটো মিলিয়ে 32 bit-এর সারি। তারপর আসে অন্য header field আর শেষে application data, মানে payload। শেষ কথা: host এই IP address আর port number মিলিয়ে segment-কে সঠিক socket-এ পাঠায়। ওপরের আর ভেতরের লাল বর্ডার ঠিক এই দুটো জিনিসকেই দেখাচ্ছে।

---

## 14 — UDP: socket চেনা হয় 2-tuple দিয়ে

UDP-র একটা socket চেনা হয় 2-tuple দিয়ে: (dest IP, dest port)। Diagram-এ Host B-র একটা UDP socket আছে, তার পরিচয় (B, 46428)। Host A, যার port 19157, একটা segment পাঠায় যেখানে source A:19157 আর destination B:46428। এরপর Host C, যার port 5775, আরেকটা segment পাঠায় যেখানে source C:5775 আর destination সেই B:46428। দুই segment-এর source আলাদা, কিন্তু dest IP আর dest port এক, তাই দুটোই একই socket-এ যায়। সবুজ "same socket" চিহ্ন সেটাই বলছে। তাহলে source port কেন লাগে? সেটা return address-এর কাজ করে: B যখন reply পাঠায়, তখন source আর dest port উল্টে যায়, নিচের ধূসর dashed তীরে সেটা লেখা আছে। এই slide-এর উদাহরণটা বই থেকে নেওয়া, আর Host C-এর port 5775 শুধু বোঝানোর জন্য বসানো।

---

## 15 — TCP: socket চেনা হয় 4-tuple দিয়ে

TCP-তে socket চেনা হয় 4-tuple দিয়ে: (src IP, src port, dest IP, dest port)। ডানদিকে Server B আছে, যার port 80। Host A-র port 26145 থেকে একটা connection আসে, আর server তার জন্য socket 1 বানায়: (A, 26145, B, 80)। Host C-ও port 26145 ব্যবহার করে, আর দুই host-এর src port একই হলেও src IP আলাদা, তাই socket 2 আলাদা হয়: (C, 26145, B, 80)। Host C-র আরেকটা connection আসে port 7532 থেকে, আর সেটা socket 3। তিনটা segment-ই port 80-এ যাচ্ছে, তবুও তিনটা আলাদা socket। এজন্য web server প্রতিটা client connection-এর জন্য আলাদা socket রাখে। শেষে তুলনা: এটা UDP হলে তিনটাই একই socket-এ যেত, কারণ (dest IP, dest port) একই। লাল ডটেড বক্স সেই কথাটাই বলছে।

---

## 16 — Part 3: UDP

Part 3-এ UDP, মানে connectionless transport। এখানে দেখবো UDP কেমন protocol, কোথায় ব্যবহার হয়, sender ও receiver কী করে, আর UDP header-এ কী কী আছে।

---

## 17 — UDP: "no frills", "bare bones" protocol

ডানদিকে UDP-র diagram। প্রথমে best effort: UDP segment হারাতে পারে, আর ক্রম উল্টে আসতে পারে। ছবিতে তিন নম্বর তীরের পাশে "lost" লেখা সেটাই। তারপর connectionless: sender আর receiver-এর মাঝে কোনো handshaking নেই, প্রতিটা segment আলাদাভাবে handle হয়। এবার বাঁদিকে TCP-র দিকে তাকাও: TCP-তে data পাঠানোর আগে connection setup করতে হয়, আর সেই সময়টা হলো একটা RTT delay। UDP-তে setup নেই, তাই এই delay বাঁচে। UDP-র আরও সুবিধা: sender আর receiver-এ কোনো connection state রাখতে হয় না, তাই সে simple, আর তার header-ও ছোট। সবশেষে, UDP-তে congestion control নেই, তাই সে যত দ্রুত ইচ্ছা data পাঠাতে পারে, আর congestion থাকলেও কাজ চালিয়ে যায়।

---

## 18 — UDP কোথায় ব্যবহার হয়?

UDP ব্যবহার হয় এমন জায়গায় যেখানে speed বেশি জরুরি আর অল্প loss মেনে নেওয়া যায়। প্রথম উদাহরণ streaming multimedia: তারা loss tolerant, মানে কিছু হারালে চলে, কিন্তু rate sensitive, মানে speed লাগে। দ্বিতীয়, DNS: ছোট query আর reply, আর দ্রুত উত্তর দরকার। তৃতীয়, SNMP, যা network management message-এর জন্য। চতুর্থ, HTTP/3, মানে web, কিন্তু UDP-র উপর। UDP নিজে reliability দেয় না। তাই নিচের তীরটা বলছে, UDP-র উপর reliable transfer চাইলে application layer-এ reliability আর congestion control নিজে যোগ করতে হবে, যেমন HTTP/3 করে।

---

## 19 — UDP sender ও receiver কী করে (SNMP উদাহরণ)

এখানে একটা SNMP client আর একটা SNMP server আছে, আর দুজনেই UDP ব্যবহার করছে। Sender-এর দিকে: client একটা SNMP message পায়, UDP header-এর value ঠিক করে, আর UDP header, UDPh, আর SNMP message মিলিয়ে একটা UDP segment বানায়। তারপর segment-টা IP-কে দেয় আর সে network দিয়ে server-এ পাঠায়, নিচের কালো তীরটা সেটাই। Server-এর দিকে: IP থেকে segment আসে, আর UDP প্রথমেই UDP checksum check করে, ছবিতে সবুজ "checksum check" pill-টা। তারপর SNMP message বের করে, আর socket দিয়ে সেটা application-এ demux করে দেয়, নীল তীরটা সেটা দেখাচ্ছে।

---

## 20 — UDP segment header

UDP header-এ মোট চারটা field, আর প্রতিটা 16 bit করে, মানে দুই byte। প্রথমে Source port, তার পাশে Dest port: দুটোই demux-এর জন্য। তারপর Length: এটা পুরো UDP segment-এর length, bytes-এ, আর header সহ ধরে। এরপর Checksum: এর কাজ error ধরা, যা আমরা পরের slide-গুলোতে দেখবো। সবার নিচে payload: এটাই application layer-এর data। চারটা field, প্রতিটা 2 byte, তাই header মাত্র 8 byte, তুলনায় TCP-র header 20 byte, এজন্যই UDP-র header ছোট। শেষে উদাহরণ: payload যদি 100 byte হয়, তাহলে length = 8 + 100 = 108।

---

## 21 — Part 4: UDP checksum

Part 4-এ আমরা দেখবো UDP checksum, মানে transmit হওয়া segment-এ error হয়েছে কিনা সেটা কীভাবে ধরা হয়। এখানে চারটা slide: checksum-এর ধারণা, Internet checksum-এর ধাপ, একটা binary উদাহরণ, আর checksum-এর দুর্বলতা।

---

## 22 — Checksum-এর idea: যোগফল মিলিয়ে দেখা

আগে একদম সহজ একটা দশমিক উদাহরণ নিই। Goal হলো পথে bit উল্টে গিয়ে যদি error হয়, সেটা ধরা। বাঁদিকের Transmitted বক্সে sender দুইটা number পাঠাচ্ছে: 5 আর 6। সে সাথে একটা checksum-ও পাঠায়, এখানে সেটা এদের যোগফল, 5 + 6 = 11। এবার পথে একটা bit flip হলো, আর 5 হয়ে গেল 4। Checksum 11 অবশ্য ঠিকই পৌঁছালো। Receiver তখন নিজে আবার হিসাব করে: 4 + 6 = 10। সে এটা পাওয়া checksum-এর সাথে মেলায়: 10 আর 11 মেলে না। তাই সে বুঝে ফেলে error হয়েছে, নিচে লাল বক্সে "error detected" লেখা।

---

## 23 — Internet checksum: ধাপগুলো

এবার আসল Internet checksum-এর ধাপ। বাঁদিকে sender: প্রথমে সে পুরো UDP segment-কে, header আর IP address সহ, 16-bit integer-এর একটা sequence হিসেবে ধরে। তারপর সব integer যোগ করে, আর যদি carry বেরোয় তাহলে wraparound করে। এরপর যোগফলের one's complement নেয়, মানে প্রতিটা bit উল্টে দেয়, আর সেটা checksum field-এ বসায়। ডানদিকে receiver: সে পাওয়া segment-এর checksum নিজে হিসাব করে, তারপর checksum field-এর value-র সাথে মেলায়। না মিললে error detected। মিললে শুধু এটুকু বলা যায় যে "error detect হয়নি", আর error নেই এমন নিশ্চয়তা নেই। সবুজ বক্সের পাশের তারকা চিহ্ন, "তবুও error থাকতে পারে", সেই কথাটাই মনে করিয়ে দিচ্ছে, আর আমরা এটা দুই slide পরে দেখবো।

---

## 24 — দুইটা 16-bit number-এর checksum

এখন বাস্তব উদাহরণটা ধাপে ধাপে করি, প্রতিটা বিট ধরে। প্রথম number: **1110 0110 0110 0110**। দ্বিতীয় number: **1101 0101 0101 0101**। এই দুটো binary-তে যোগ করলে পাই **1 1011 1011 1011 1011**, মানে 17 bit-এর একটা ফল। সবচেয়ে বাঁদিকের একটা বাড়তি 1, যেটা লাল দাগ দেওয়া, ওটা আসলে MSB থেকে বেরোনো carry। এই carry ফেলে দেওয়া যাবে না: wraparound করে ওটা ফলের একদম ডানদিকে যোগ করতে হবে। 17-bit ফলের শেষ ষোলোটা bit হলো 1011 1011 1011 1011, তার সাথে 1 যোগ করলে হয় **1011 1011 1011 1100**। এটাই 16-bit sum। এবার প্রতিটা bit উল্টে দিই, 1 হয় 0, আর 0 হয় 1। পাই **0100 0100 0100 0011**, আর এটাই checksum। এই checksum sender UDP header-এ বসিয়ে দেয়। একটা সহজ যাচাই: sum আর checksum যোগ করলে সবসময় 1111 1111 1111 1111 হবে, নিচের সবুজ pill-এ সেটাই লেখা আছে। এজন্য receiver এটা চট্ করে check করতে পারে।

---

## 25 — Internet checksum: weak protection!

শেষ slide-এ দেখবো এই checksum কতটা দুর্বল। আগের একই উদাহরণ নিই, কিন্তু এবার পথে দুইটা জায়গায় bit উল্টে গেছে। ধূসর সারিগুলো যা পাঠানো হয়েছিল, কালো সারিগুলো যা পৌঁছালো। প্রথম number-এর শেষ দুই bit ছিল 10, পৌঁছালো 01, তার মানে এর মান 1 কমে গেল। দ্বিতীয় number-এর শেষ দুই bit ছিল 01, পৌঁছালো 10, মানে এর মান 1 বেড়ে গেল। একই column-এ একটায় 1 কমলো আর অন্যটায় 1 বাড়লো, তাই যোগফল একই থাকে। নিচে দেখো, 17-bit sum, wraparound-এর পরের sum, আর checksum আগের মতোই 0100 0100 0100 0011। Receiver-এর হিসাবে সব ঠিকঠাক মিলে যায়, তাই error ধরা পড়ে না। এজন্য আমরা বলি Internet checksum একটা weak protection।

---

## 26 — Part 5: Practice

Part 5-এ study guide-এর Knowledge Test #1-এর প্রশ্নগুলো আছে। আগে নিজে উত্তর ভাবার চেষ্টা করো, তারপর "Show answer" চাপো।

---

## 27 — Practice questions

এখানে চারটা প্রশ্ন, আর প্রতিটা card-এ উত্তর লুকানো আছে।

**Q1.** Transport আর Network layer-এর পার্থক্য আর household analogy। উত্তরের মূল কথা: network layer host থেকে host, transport layer process থেকে process। Analogy-তে houses হলো hosts, kids হলো processes, letters হলো app messages, Ann আর Bill হলো transport protocol, আর postal service হলো network-layer protocol।

**Q2.** Transport layer-এর দুইটা protocol হলো TCP আর UDP। TCP reliable, in-order, আর তাতে congestion control, flow control ও connection setup আছে। UDP unreliable, unordered, আর connectionless, আর কোনোটাই delay বা bandwidth guarantee দেয় না।

**Q3.** Mux/demux কেন দরকার, আর socket ও port কীভাবে কাজ করে। একটা host-এ অনেক process একসাথে network ব্যবহার করে, কিন্তু network layer শুধু host পর্যন্ত পৌঁছায়, তাই process আলাদা করতে mux/demux লাগে। Sender header-এ source আর dest port বসায়, আর receiver IP address ও port দেখে সঠিক socket-এ দেয়। UDP socket-এর পরিচয় (dest IP, dest port), আর TCP socket-এর পরিচয় (src IP, src port, dest IP, dest port)।

**Q4.** UDP কেন দ্রুত, আর তার fields কী। দ্রুত কারণ: connection setup নেই তাই RTT delay নেই, connection state রাখতে হয় না, header ছোট (8 byte), আর congestion control নেই। Fields চারটা: source port, dest port, length, checksum, প্রতিটা 16 bit, তারপর payload।

---

## পুরো Class 13-এর recap

1. Transport layer দুইটা host-এর process-এর মধ্যে logical communication দেয়, আর network layer দেয় host থেকে host; Internet-এ transport protocol দুইটা, TCP আর UDP।
2. Sender-এ transport layer message-এর সাথে header জুড়ে segment বানায়, আর receiver-এ header দেখে message সঠিক socket-এ পৌঁছে দেয়, এই কাজের নাম multiplexing আর demultiplexing।
3. Demux করতে header-এর port number আর IP address লাগে; UDP socket চেনা হয় 2-tuple (dest IP, dest port) দিয়ে, আর TCP socket চেনা হয় 4-tuple (src IP, src port, dest IP, dest port) দিয়ে।
4. UDP একটা "no-frills", connectionless protocol: setup নেই, state নেই, congestion control নেই, তাই দ্রুত, কিন্তু segment হারাতে বা ক্রম উল্টাতে পারে।
5. UDP header-এ চারটা 16-bit field আছে, source port, dest port, length আর checksum, মোট 8 byte।
6. Checksum হলো 16-bit word-গুলোর যোগফল (carry হলে wraparound) আর তার one's complement; এটা error ধরতে সাহায্য করে, কিন্তু দুর্বল, কারণ একই column-এ দুইটা বিপরীত bit flip হলে checksum বদলায় না।
