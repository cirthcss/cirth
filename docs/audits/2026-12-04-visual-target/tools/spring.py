# Visual target, 2026-12-04: the spring easing as linear() points.
# A damped harmonic oscillator released from rest at 0 towards 1:
#   x(t) = 1 - e^(-z w t) (cos(wd t) + (z w / wd) sin(wd t)),  wd = w sqrt(1 - z^2)
# over a normalised duration t in [0, 1]. z = 0.6, w = 10: about 9.5%
# past the end, settled within 0.3% by the end. Our own curve.
import math
z, w, n = 0.6, 10.0, 24
wd = w * math.sqrt(1 - z * z)
x = lambda t: 1 - math.exp(-z * w * t) * (math.cos(wd * t) + z * w / wd * math.sin(wd * t))
pts = [round(x(i / n), 4) for i in range(n)] + [1]
print("linear(" + ", ".join(f"{p:g}" for p in pts) + ")")
print("peak", max(pts), "min after peak", min(pts[pts.index(max(pts)):]))
