/// Extreme-heat alarm threshold (mobile port of web `lib/hot.ts`). A daily high
/// or current temperature at or above this — in raw CELSIUS, BEFORE any °F unit
/// conversion — is treated as dangerously hot and shown red + gently pulsing.
const double hotC = 33;

bool isHotC(double c) => c.isFinite && c >= hotC;
