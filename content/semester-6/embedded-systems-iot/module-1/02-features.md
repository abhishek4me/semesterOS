---
id: esi-m1-features
title: Features and Characteristics of Embedded Systems
subject: embedded-systems-iot
module: 1
order: 2
date: 2026-12-17
added: 2026-12-17
updated: 2026-12-17
difficulty: easy
importance: high
tags: [Embedded Systems, Firmware, Timing]
published: true
demo: true
exams:
  6:
    kind: question
    ai: true
  8:
    kind: question
    ai: true
---

# Features and Characteristics of Embedded Systems

Why can a washing machine run an entire wash cycle with a much smaller computer than a laptop?

Its controller has a well-defined job. It only needs enough processing power, memory and input/output interfaces to do that job reliably.

~~~answer
What should you be able to explain?
Connect each design constraint to a choice about hardware, firmware or timing.
~~~

<!-- slide -->

## Definition

An **embedded system** is a computing system designed to perform specific functions within a device or larger system. Its hardware and software work together.

> **In simple terms** — It is the computer inside a product that makes the product do its job.

A kitchen scale measures a load, converts the reading to a weight and updates its display. It does not need to run a general collection of desktop applications.

<!-- slide -->

## Design constraints

- **Function** — Select only the interfaces needed for the task.
- **Memory** — Program code, buffers and working data must fit the available storage and RAM.
- **Energy** — A battery-powered sensor may sleep between samples.
- **Cost and size** — Integration can reduce the number of components on a board.
- **Reliability** — Firmware must handle unexpected input and recover from faults.

~~~answer
Why can saving energy affect response time?
A sleeping processor needs time to wake up. The design must account for that delay before it can guarantee a response deadline.
~~~

<!-- slide -->

## Timing and real-time behaviour

A real-time requirement sets a deadline for a result. Finishing after that deadline may make a logically correct result useless.

| Requirement | What matters |
| --- | --- |
| Hard real-time | Missing the deadline is unacceptable |
| Soft real-time | Occasional delays reduce quality |
| No explicit deadline | Timing is a performance goal |

> **Common mistake** — Being fast on average does not guarantee meeting a deadline in the worst case. Some embedded systems have no hard deadlines.

<!-- slide -->

## Example · Temperature control

A thermostat reads room temperature, compares it with a target and switches heating on or off. The change in room temperature affects the next reading.

~~~mermaid
flowchart LR
  S[Sensor] --> C[Controller]
  C --> R[Relay]
  R --> H[Heater]
  H --> T[Room temperature]
  T --> S
~~~

~~~steps
Measure the room temperature
Compare it with the control thresholds
Change the relay state if a threshold is crossed
Measure again to close the feedback loop
~~~

<!-- slide -->

## Important exam points

Explain **why** a characteristic matters. For a battery-powered temperature logger, connect the sampling interval to both power use and data quality.

~~~solution
Identify the task and required response interval.
List the memory, energy and cost constraints.
Explain one trade-off. Sampling less often saves energy but can miss short changes.
~~~

<!-- slide -->

## Flashcards

~~~flashcard
What is firmware?
Software stored in non-volatile memory that controls device hardware.
~~~

~~~flashcard
What distinguishes real-time correctness?
Both the computed result and the time at which it becomes available matter.
~~~

<!-- slide -->

## Check your understanding

~~~quiz
Which measurement best supports a hard deadline guarantee?
Average clock speed
* A justified upper bound on response time
Total program size
~~~

A bound must cover waiting, computation and communication under the stated operating conditions.

<!-- slide -->

## Quick revision

- A dedicated function shapes the hardware and firmware.
- Resources include memory, time, power, cost and space.
- Deadlines apply when the task requires them.
- A feedback system uses the result of its action to guide the next action.

> **Memory trick** — Ask what it does, what it can spend and when it must respond.
