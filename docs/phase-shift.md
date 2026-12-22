# Reading the dual active bridge curve

[Try the interactive model](https://bala-demo-toolkit.pbalachandra002.workers.dev/#dab) · [JavaScript](../demos/dab.mjs) · [Python](../originals/Dual-Active-Bridge-EV-Charger/main.py) · [MATLAB expression](../originals/Dual-Active-Bridge-EV-Charger/normalized_power.m)

For an ideal single-phase-shift model, this exercise plots a **dimensionless** power fraction. The display takes degrees and the Python and MATLAB functions take radians.

For a phase shift of θ degrees, let x = θ / 180. The implemented equation is

$$P_{norm}=4x(1-x)=1-(1-θ/90)^2, \qquad 0 \leq θ \leq 90.$$

At 45°, x = 0.25, so 4 × 0.25 × 0.75 = 0.75. Near 90° the curve flattens. Increasing phase by 15° from 0° to 15° adds about 0.306, while going from 75° to 90° adds only 0.028.

| Input in degrees | Normalized power |
|---:|---:|
| 0 | 0.000000 |
| 15 | 0.305556 |
| 30 | 0.555556 |
| 45 | 0.750000 |
| 60 | 0.888889 |
| 75 | 0.972222 |
| 90 | 1.000000 |

## Reproduce

With Node 24, run `node --test --test-name-pattern="DAB|dab" test/engines.test.mjs` from the repository root. The tests compare all 91 whole-degree inputs with the second form of the equation and check monotonicity, the endpoints, invalid inputs and unsorted samples.

This calculation uses a lossless analytical model. The algebraic comparison checks software behavior only. It cannot establish output in watts, device efficiency, thermal behavior, or operation of a physical charger. Original Simulink traces and bench measurements are outside this example.
