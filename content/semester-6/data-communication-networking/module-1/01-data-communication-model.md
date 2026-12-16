---
id: note-4404124b-2302-40b3-ae1f-a115d5f32f0e
title: Data Communication Model
subject: data-communication-networking
module: 1
order: 1
date: '2026-12-15'
added: '2026-12-17'
updated: '2026-12-17'
difficulty: easy
importance: medium
tags: []
published: true
exams: {}
---

# Data Communication: Complete Topper's Notes
*KTU 2024 Scheme, Computer Networks / Data Communication Module 1*

---

## 1. What is Data Communication?
- **Data communication** is the exchange of data between two devices (nodes) through a **transmission medium** such as a cable or air.
- **Four fundamentals** of good data communication:
  1. **Delivery:** data reaches the correct destination.
  2. **Accuracy:** data arrives without errors.
  3. **Timeliness:** data arrives in time (important for voice and video).
  4. **Jitter:** the delay between packets should be small and steady.

---

## 2. How Data Communication Happens (Step by Step)
1. **Source** creates the message (for example, the text "Hi").
2. Each character is converted to its **ASCII code**, then to **binary (0s and 1s)**.
3. Extra bits are added with the content (**start bit, stop bit, parity bit**, headers).
4. The **transmitter** turns the bits into **signals** (electrical, light or radio).
5. Signals travel over the **transmission medium**. **Noise** can disturb them.
6. The **receiver** converts the signals back into bits.
7. Extra bits are removed, errors are checked, and bits become ASCII, then text.
8. The **destination** gets the message "Hi".

---



<!-- slide -->

## 3. Block Diagram of a Communication System

### 3.1 Simple Model (Source → Destination)

```
 ┌────────┐    ┌─────────────┐    ┌──────────────────────┐    ┌──────────┐    ┌─────────────┐
 │ SOURCE │ ─► │ TRANSMITTER │ ─► │ TRANSMISSION SYSTEM  │ ─► │ RECEIVER │ ─► │ DESTINATION │
 │        │    │             │    │ (medium / network)   │    │          │    │             │
 └────────┘    └─────────────┘    └──────────▲───────────┘    └──────────┘    └─────────────┘
                                             │
                                          NOISE
```

| Block | What it does | Example |
|---|---|---|
| **Source** | Generates the data | Keyboard / PC |
| **Transmitter** | Converts data into transmittable signals | Modem, NIC |
| **Transmission system** | Carries the signal | Cable, fibre, public telephone network |
| **Receiver** | Converts the signal back to data | Modem, NIC |
| **Destination** | Takes the incoming data | Server / PC |

### 3.2 Practical Example (PC → Server)

```
 PC ─► Modem ─► Public Telephone Network ─► Modem ─► Server
(Source)(Transmitter)   (Transmission system)   (Receiver) (Destination)
```

- The PC produces **digital** data (binary).
- The modem converts it to an **analog** signal for the telephone line.
- The receiving modem converts it back to digital for the server.

---

## 4. ASCII → Binary → Signal

### What is ASCII?
- **ASCII** stands for American Standard Code for Information Interchange.
- Each character has a unique code. It is **7 bits**, usually sent in an **8-bit byte**. The extra bit can be a **parity bit**.

### Example: sending "Hi"
| Char | ASCII (decimal) | Binary (8-bit) |
|---|---|---|
| H | 72 | 01001000 |
| i | 105 | 01101001 |

Bit stream: `01001000 01101001`

Then **bits → signals** (for example, 1 = high voltage, 0 = low voltage). The receiver reverses the process: **signals → bits → ASCII → text**.

> **Remember:** a computer never sends letters. It sends only 0s and 1s as signals.

---

## 5. Synchronization (Timing)

The receiver must know **when each bit starts and ends**, and **how long each bit lasts**. Without this, bits are misread.

### 5.1 Asynchronous Transmission
- Data is sent **one byte (character) at a time**.
- Sender and receiver do **not share a clock**.
- Every byte is **framed** by:
  - a **START bit** (usually `0`), which warns the receiver that a byte is coming;
  - the **8 data bits** (the content);
  - one or more **STOP bits** (usually `1`), which mark the end of the byte.
- There can be **gaps** (idle time) between bytes.

```
Idle(1) │START│ D0 D1 D2 D3 D4 D5 D6 D7 │STOP│ Idle(1)
  1 1 1 │  0  │  data bits (the content)│ 1  │ 1 1 1
```

- The start bit lets the receiver **re-synchronise its clock for each byte**.
- Example: the letter 'A' = `01000001` is sent as `0 | 01000001 | 1`, which is 10 bits for 8 bits of data.
- **Overhead:** about 2 of every 10 bits are extra, which is 20%.

**Advantages:** simple and cheap, and it suits irregular data such as keyboard input.
**Disadvantages:** slow and inefficient because of the extra bits and gaps.



<!-- slide -->

### 5.2 Synchronous Transmission
- Data is sent as a **block or frame** of bits with **no gaps** between bytes.
- Sender and receiver use a **common clock** (or the clock is embedded in the signal).
- **No start or stop bits per byte.** Instead, each block has **preamble and postamble** (flag bits) at the start and end.

```
│ Preamble │ Control │      DATA (block of bytes)     │ Error check │ Postamble │
```

**Advantages:** fast and efficient, with less overhead. It suits large data.
**Disadvantages:** costlier and needs accurate clock synchronisation.

### 5.3 Asynchronous vs Synchronous

| Point | Asynchronous | Synchronous |
|---|---|---|
| Unit sent | One byte or character | Block or frame |
| Clock | Separate clocks, no sharing | Common clock |
| Start/stop bits | Used for every byte | Not used per byte |
| Gaps | Present | None |
| Speed | Slow | Fast |
| Cost | Cheap | Costly |
| Efficiency | Low (overhead) | High |
| Use | Keyboard, low-speed links | Large data transfer |

---

## 6. Communication Tasks
These are the jobs a data communication system must perform. The **first four** are the ones your professor stressed.

| # | Task | Meaning in simple words |
|---|---|---|
| 1 | **Transmission system utilization** | Use the shared link **efficiently**. Several devices share one link (multiplexing, congestion control). |
| 2 | **Interfacing** | A device must **connect properly** to the transmission system (right connector, voltage and rules). |
| 3 | **Signal generation** | After connecting, create **signals suited to the medium**, with the right strength and shape. |
| 4 | **Synchronization** | Receiver must know **when a signal starts and ends** and how long each bit lasts. |
| 5 | **Exchange management** | Decide **who talks when**. This covers half or full duplex, and whether to send one message or many. |
| 6 | **Error detection & correction** | Find and fix corrupted bits, using parity, CRC or Hamming. |
| 7 | **Flow control** | Stop a **fast sender from flooding a slow receiver**. |
| 8 | **Addressing** | The sender must name the **destination** so only it receives the data. |
| 9 | **Routing** | Choose the **path** through the network. |
| 10 | **Recovery** | If a transmission is **interrupted**, resume from where it stopped, not from the start. |
| 11 | **Message formatting** | Both sides **agree on the format** (for example, the same code such as ASCII). |
| 12 | **Security** | Only the intended receiver reads the message (**privacy, authentication**). |
| 13 | **Network management** | Configure and monitor the network and handle faults. |

### Quick memory trick
**U-I-S-S**: **U**tilization → **I**nterface → **S**ignal generation → **S**ynchronization.
The order is: use the link efficiently → connect to it → make the signal → keep timing in sync.

---



<!-- slide -->

## 7. Errors

### Why errors happen
Noise, interference, attenuation (signal weakening) and distortion can flip bits.

### Types
- **Single-bit error:** only one bit changes (`01001000 → 01001010`).
- **Burst error:** two or more consecutive bits change.

### Error Detection
| Method | How it works |
|---|---|
| **Parity bit** | Add 1 bit so the number of 1s is even (even parity) or odd (odd parity). It detects single-bit errors only. |
| **Checksum** | The sender sums the data and sends the sum. The receiver recomputes and compares. |
| **CRC** | Divide the data by a generator polynomial and append the remainder. It is very good at catching burst errors. |

**Even parity example:** the data `1001000` has two 1s, so the parity bit is `0`, giving `10010000`. If one bit flips, the count of 1s becomes odd and the receiver detects the error.

### Error Correction
- **Retransmission (ARQ):** the receiver reports the error and the sender resends.
- **Forward error correction:** extra bits let the receiver fix the error itself, as in Hamming codes.

---

## 8. Flow Control
- Purpose: the **sender must not send faster than the receiver can handle**.
- **Stop-and-Wait:** send one frame, wait for the ACK, then send the next. It is simple but slow.
- **Sliding Window:** send many frames up to the window size before waiting for an ACK. It is faster and has more variants (Go-Back-N and Selective Repeat).
- **ACK and timeout:** if no acknowledgement arrives in time, the frame is **retransmitted**.

---

## 9. Data Flow Modes
| Mode | Direction | Example |
|---|---|---|
| **Simplex** | One-way only | Keyboard → CPU, traditional monitor |
| **Half duplex** | Both ways, one at a time | Walkie-talkie |
| **Full duplex** | Both ways at the same time | Telephone |

---

## 10. Protocols (Revision from the Video)
A **protocol** is a set of rules that governs data communication. It defines **what, how and when** data is sent.

**Five elements:** message encoding, formatting and encapsulation, message size, message timing, delivery options.

**Delivery options:**
- **Unicast:** one → one
- **Multicast:** one → a group
- **Broadcast:** one → all

---

## Quick Revision Sheet
- Data communication means exchange of data between nodes over a medium.
- The block diagram is Source → Transmitter → Transmission system (+ noise) → Receiver → Destination.
- Text → ASCII → binary → signal, then back at the receiver.
- **Asynchronous:** a byte at a time, with START and STOP bits, gaps, no common clock.
- **Synchronous:** a block at a time, no gaps, common clock.
- The main tasks are utilization, interfacing, signal generation and synchronization. The others are exchange management, error control, flow control, addressing, routing, recovery, formatting, security and management.
- Errors are single-bit or burst. Detect them with parity, checksum or CRC, and correct them with ARQ or Hamming.
- Flow control uses Stop-and-Wait or Sliding Window.

## Likely Exam Questions
1. Explain the data communication model with a neat block diagram. *(6–8 marks)*
2. Differentiate synchronous and asynchronous transmission. Why are start and stop bits used?
3. List and explain the key communication tasks.
4. Explain how a character is converted to ASCII and transmitted as signals.
5. Explain error detection techniques (parity, checksum, CRC).
6. Differentiate simplex, half duplex and full duplex with examples.

