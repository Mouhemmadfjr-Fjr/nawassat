# Questions requiring clarification

1. The simple-pendulum acceptance asks for `T′ = 2.6855 s` at `θ_max = 1.05 rad`, `L = 1.6 m`, and `g = 10 m/s²`. The stated approximation `T₀(1 + θ_max²/16)` evaluates to `2.68645 s` for exactly `1.05 rad`; `2.6855 s` corresponds to treating the amplitude as exactly `60° = π/3 rad`. The implementation uses the specified formula with the actual slider value and does not substitute a different angle.

The spring-force notation is clarified in the UI and [physics documentation](./PHYSICS_AND_DESIGN.md): with the axis positive downward, the spring force on the body is `F_spring = −k(x₀ + x̄)`, the weight is `w = mg`, and their resultant about equilibrium is `Fₛ = −k x̄`. The force arrows and labels distinguish the spring force, its reaction on the spring, and the restoring resultant.
