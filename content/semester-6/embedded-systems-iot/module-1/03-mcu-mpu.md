---
id: esi-m1-mcu-mpu
title: Microcontroller vs Microprocessor
module: 1
order: 3
date: 2026-12-17
difficulty: medium
importance: high
tags: [Embedded Systems, CPU, Peripherals]
published: true
demo: true
exams:
  5:
    kind: question
    ai: true
  7:
    kind: question
    ai: true
---

# Microcontroller vs Microprocessor

A small temperature logger and a desktop computer both execute instructions. Why would a designer choose different chips for them?

Look at the parts integrated with the processor, the amount of memory required and the software workload.

<!-- slide -->

## Definitions

A **microcontroller (MCU)** usually combines a CPU, RAM, non-volatile program memory and peripherals like timers and digital I/O on one chip.

A **microprocessor (MPU)** provides a processor for computation. Application processors commonly use external main memory and storage, even when many peripherals are integrated.

> **In simple terms** — An MCU often includes most of a small control computer. An application MPU usually depends on more components around it.

<!-- slide -->

## Architecture diagram

~~~mermaid
flowchart TB
  subgraph MCU
    A[CPU] --- B[Flash and RAM]
    A --- C[Timers and I/O]
  end
  subgraph Board
    D[Application processor] --- E[External DRAM]
    D --- F[Storage]
  end
~~~

In the MCU, a timer can trigger a measurement while the CPU sleeps. On the second board, a large external memory supports complex applications and a richer operating system.

<!-- slide -->

## Comparison table

| Feature | Typical MCU | Typical application MPU |
| --- | --- | --- |
| Main memory | On-chip SRAM | External DRAM |
| Program storage | Often built-in flash | Often external storage |
| Software | Firmware or RTOS | Often Linux or similar |
| Priority | Control, low power, low cost | Throughput, larger applications |

> **Common mistake** — These are design tendencies. Some MCUs use external memory, and some MPUs integrate many peripherals.

<!-- slide -->

## Important exam question

How would you choose between the two for a battery-powered data logger and a graphical dashboard?

~~~solution
Identify the workload. The logger samples a sensor periodically. The dashboard displays and processes large datasets.
For the logger, check whether an MCU has enough memory, a suitable sensor interface and low-power modes.
For the dashboard, an application processor with external memory may better support a graphical OS and multiple applications.
~~~

<!-- slide -->

## Flashcard

~~~flashcard
Can an MCU run an operating system?
Yes. Many MCUs run real-time operating systems, though simple applications may use a bare-metal loop.
~~~

<!-- slide -->

## Self-assessment

~~~quiz
Which feature most directly reduces the number of external parts in a simple MCU design?
A higher clock speed
* Built-in memory and peripheral interfaces
A larger display
~~~

<!-- slide -->

## Quick revision

- Both devices execute programs using a CPU.
- Check which memory and interfaces are integrated.
- Choose for the workload, timing, energy budget and total board cost.
- Avoid absolute claims about speed, peripherals or OS support.
