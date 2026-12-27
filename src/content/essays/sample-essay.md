---
title: Small models, big claims
date: 2026-12-27
summary: A sample essay that shows the reading page. Delete it before you publish.
sample: true
---

This is placeholder writing to show the reading page. Your essay starts with the claim you want to test, in one plain sentence.[^1]

Then the experiment: what you ran, on which data, and how you would know you were wrong.

## What the number hides

A single score compresses many failures into one. Cross-entropy over $N$ examples is

$$
\mathcal{L} = -\frac{1}{N}\sum_{i=1}^{N} \log p_\theta(y_i \mid x_i)
$$

and it says nothing about *which* examples failed.[^2]

```python
worst = sorted(examples, key=lambda e: e.loss, reverse=True)[:3]
```

Close with what you would try next, and ask the reader what you missed.

[^1]: A margin note holds the caveat, the citation or the joke, so the main line stays clean.
[^2]: On a narrow screen these notes sit under the line that mentions them.
