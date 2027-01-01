# Interactive Algorithm Sandbox

A QuickSort visualizer that does not just show bars moving. It records every step as a snapshot, so you can play, pause, and step forward or backward through the execution.

**Live demo:** https://nadhasri638.github.io/algorithm-sandbox/

## The idea

Most visualizers animate while sorting, so you cannot pause or go back. This project first runs QuickSort and records each comparison and swap as a frame (snapshot), then plays the frames back like a video.

## Worst-case bottleneck

The pivot is always the last element. On random data this is fast, but on already-sorted data each partition removes only one element, so QuickSort drops from O(n log n) to O(n^2).

Measured on the same array size:

| Input | Steps | Comparisons | Max recursion depth |
| --- | --- | --- | --- |
| Random | 253 | 138 | 8 |
| Already sorted | 1055 | 496 | 31 |

## Features

- Play, pause, step forward, step back
- Speed and array size controls
- Random, sorted, and reverse-sorted input patterns
- Live metrics: comparisons, swaps, recursion depth
- Color coding: pivot (amber), comparing (red), active range (cyan), inactive branch (dim)

## Tech

HTML, CSS, JavaScript, Canvas. No libraries.
