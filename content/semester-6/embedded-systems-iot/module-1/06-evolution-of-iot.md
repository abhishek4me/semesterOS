---
id: esi-m1-evolution-iot
title: Evolution of IoT
module: 1
order: 6
date: 2026-12-17
difficulty: easy
importance: high
tags: [IoT, Networking, Embedded Systems]
published: true
demo: true
exams:
  5:
    kind: question
    ai: true
---

# Evolution of IoT

A brief introduction to how connected devices evolved.

Imagine a local irrigation timer. Add soil sensing, network access and remote monitoring. The same task can now use information from several parts of a farm.

<!-- slide -->

## What is IoT?

The Internet of Things is a network of physical objects equipped with sensors, software and connectivity that enable them to collect and exchange data.

An actuator can also change a physical condition. A connected valve, for example, can receive commands through a gateway.

~~~flashcard
In simple terms, what changes when a sensor becomes connected?
Other systems can receive its measurements and use them to make decisions.
~~~

<!-- slide -->

## Major Stages

- Embedded systems
- Network-connected devices
- Wireless sensor networks
- Cloud-connected devices
- Intelligent IoT systems

These are overlapping capabilities. A device can make decisions locally without a cloud connection.

| Capability | What it enables |
| --- | --- |
| Local processing | Respond at the device |
| Networking | Share readings |
| Cloud services | Aggregate data across sites |
| Edge analytics | Act near the source |

<!-- slide -->

## Real-World Example

A smart irrigation system monitors soil moisture and automatically controls water supply.

~~~mermaid
flowchart LR
  A[Moisture sensor] --> B[Controller]
  B --> C[Valve]
  B --> D[Gateway]
  D --> E[Dashboard]
~~~

The controller can keep working locally even if the dashboard temporarily loses contact.

<!-- slide -->

## Important Exam Question

Explain the evolution of IoT.

~~~answer
How could you structure the answer?
Begin with standalone control. Explain data sharing through networks, distributed sensing, remote processing and local intelligence. Use the irrigation example to show what each adds.
~~~

~~~quiz
Which part turns a control command into physical action?
Sensor
Gateway
* Actuator
~~~

<!-- slide -->

## Quick Revision

- Sensors collect data.
- Networks transfer data.
- Processing systems analyse data.
- Actuators perform actions.
