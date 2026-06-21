import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'pro_data.dart';

/// Canonical Pro colour bands (mirror the web `BAND`).
abstract class ProBand {
  static const good = Color(0xFF38E08A);
  static const info = Color(0xFF4CC9FF);
  static const teal = Color(0xFF22D3EE);
  static const warn = Color(0xFFFFD24C);
  static const high = Color(0xFFFF9F43);
  static const bad = Color(0xFFFF5D6C);
  static const extreme = Color(0xFFA78BFA);
}

double _clamp01(double v) => v.clamp(0, 1);
double _max(List<double> l) => l.isEmpty ? 0 : l.reduce(math.max);

class Labeled {
  final String text;
  final Color color;
  const Labeled(this.text, this.color);
}

/// Turbine power curve: cut-in 3, rated 12, cut-out 25 m/s.
double capacityFactor(double kmh) {
  final v = kmh / 3.6;
  const cutIn = 3.0, rated = 12.0, cutOut = 25.0;
  if (v < cutIn || v > cutOut) return 0;
  if (v >= rated) return 1;
  return (v * v * v - cutIn * cutIn * cutIn) / (rated * rated * rated - cutIn * cutIn * cutIn);
}

enum FlightCat { vfr, mvfr, ifr, lifr }

FlightCat _worse(FlightCat a, FlightCat b) => a.index >= b.index ? a : b;

class RoseCell {
  final double freq;
  final double speed;
  const RoseCell(this.freq, this.speed);
}

/// All Pro insights computed from a [ProData] (values in metric base units).
class ProInsights {
  // Solar
  final List<double> solarSeries; // W/m² 24h
  final double nowGHI, peakGHI, peakSunHours, kWhPerKWp;
  // Wind energy
  final List<double> cfSeries; // % 24h
  final double now100, cfNow, avgCF24;
  // Wind rose (24h)
  final List<RoseCell> rose;
  final int prevailingIdx;
  // Aviation
  final FlightCat flightCat;
  final double visNowKm;
  final List<double> visSeries; // km 12h
  // Precip
  final List<double> pop24;
  final double popPeak;
  // Agriculture
  final bool frost, sprayOk;
  final double minTonight, et0, gdd, rainNext6h;
  final List<double> rainSeries;
  // Degree days
  final double hdd, cdd;
  final bool heating;
  final List<double> ddSeries;
  // Fire
  final int fireRisk;
  final bool redFlag;
  final double fireRh, fireGust;
  // UV
  final double uvNow, uvPeak;
  final int burnMin;
  final List<double> uvSeries;
  // Storm
  final double maxCape, peakProb, maxGust;
  final bool lightning;
  final List<double> capeSeries;
  // VPD
  final double vpdNow, vpdPeak;
  final int vpdOptimalHours;
  final List<double> vpdSeries;
  // Fog
  final int fogRisk;
  final double fogSpread, fogRh, visM;
  final bool lowVis;
  final String? fogOnset;
  final List<double> fogSeries;
  // 48h temp strip
  final List<double> temp48;
  final List<bool> isDay48;
  // Marine (coastal)
  final double? waveHeight;
  final double? wavePeriod;
  final double? waveDirection;

  const ProInsights({
    required this.solarSeries,
    required this.nowGHI,
    required this.peakGHI,
    required this.peakSunHours,
    required this.kWhPerKWp,
    required this.cfSeries,
    required this.now100,
    required this.cfNow,
    required this.avgCF24,
    required this.rose,
    required this.prevailingIdx,
    required this.flightCat,
    required this.visNowKm,
    required this.visSeries,
    required this.pop24,
    required this.popPeak,
    required this.frost,
    required this.sprayOk,
    required this.minTonight,
    required this.et0,
    required this.gdd,
    required this.rainNext6h,
    required this.rainSeries,
    required this.hdd,
    required this.cdd,
    required this.heating,
    required this.ddSeries,
    required this.fireRisk,
    required this.redFlag,
    required this.fireRh,
    required this.fireGust,
    required this.uvNow,
    required this.uvPeak,
    required this.burnMin,
    required this.uvSeries,
    required this.maxCape,
    required this.peakProb,
    required this.maxGust,
    required this.lightning,
    required this.capeSeries,
    required this.vpdNow,
    required this.vpdPeak,
    required this.vpdOptimalHours,
    required this.vpdSeries,
    required this.fogRisk,
    required this.fogSpread,
    required this.fogRh,
    required this.visM,
    required this.lowVis,
    required this.fogOnset,
    required this.fogSeries,
    required this.temp48,
    required this.isDay48,
    this.waveHeight,
    this.wavePeriod,
    this.waveDirection,
  });

  factory ProInsights.from(ProData d) {
    final h = d.hourly;
    final n = h.length;
    int upto(int x) => math.min(x, n);

    List<double> field(double Function(ProHour) f, int count) =>
        [for (var i = 0; i < upto(count); i++) f(h[i])];

    // Solar
    final solar = field((x) => x.shortwave, 24);
    final peakSun = d.shortwaveSum * 0.2778;
    final solarS = ProInsightsSolar(solar, peakSun);

    // Wind energy
    final now100 = n > 0 ? h[0].wind120 : 0.0;
    final cfSeries = field((x) => (capacityFactor(x.wind120) * 100).roundToDouble(), 24);
    final cf24 = field((x) => capacityFactor(x.wind120), 24);
    final avgCF = cf24.isEmpty ? 0.0 : cf24.reduce((a, b) => a + b) / cf24.length;

    // Wind rose (24h)
    final freq = List<double>.filled(16, 0);
    final spd = List<double>.filled(16, 0);
    for (var i = 0; i < upto(24); i++) {
      final s = ((h[i].windDir / 22.5).round()) % 16;
      freq[s] += 1;
      spd[s] += h[i].wind120;
    }
    final rose = [for (var i = 0; i < 16; i++) RoseCell(freq[i], freq[i] > 0 ? spd[i] / freq[i] : 0)];
    var prevailing = 0;
    for (var i = 1; i < 16; i++) {
      if (rose[i].freq > rose[prevailing].freq) prevailing = i;
    }

    // Aviation
    final spread0 = n > 0 ? math.max(0.0, h[0].temp - h[0].dew) : 0.0;
    final ceilingFt = d.cloudLowNow >= 50 ? 410 * spread0 : double.infinity;
    final catCeil = ceilingFt < 500 ? FlightCat.lifr : ceilingFt < 1000 ? FlightCat.ifr : ceilingFt <= 3000 ? FlightCat.mvfr : FlightCat.vfr;
    final visNowM = n > 0 ? h[0].visibility : 0.0;
    final visSm = visNowM / 1000 / 1.60934;
    final catVis = visSm < 1 ? FlightCat.lifr : visSm < 3 ? FlightCat.ifr : visSm <= 5 ? FlightCat.mvfr : FlightCat.vfr;
    final flightCat = _worse(catCeil, catVis);
    final visSeries = field((x) => x.visibility / 1000, 12);

    // Precip
    final pop24 = field((x) => x.precipProb.toDouble(), 24);

    // Agriculture
    final rainNext6h = field((x) => x.precip, 6).fold<double>(0, (a, b) => a + b);
    final gdd = math.max(0.0, (d.tMax + d.tMin) / 2 - 10);

    // Degree days
    final mean = (d.tMax + d.tMin) / 2;
    final hdd = math.max(0.0, 18 - mean);
    final cdd = math.max(0.0, mean - 18);
    final heating = hdd >= cdd;
    final ddSeries = field((x) => heating ? math.max(0.0, 18 - x.temp) : math.max(0.0, x.temp - 18), 24);

    // Fire
    final fireRh = n > 0 ? h[0].rh : 0.0;
    final tempScore = _clamp01((d.tempNow - 15) / 20);
    final rhScore = _clamp01((40 - fireRh) / 30);
    final windScore = _clamp01((d.windNow - 15) / 35);
    var risk = 100 * (0.35 * tempScore + 0.4 * rhScore + 0.25 * windScore);
    if (d.precipSum < 2) risk = math.min(100, risk * 1.15);

    // UV
    final uvNow = (n > 0 && h[0].isDay) ? h[0].uv : 0.0;
    final burnMin = math.min(180, (200 / math.max(uvNow, 0.1)).round());
    final uvSeries = field((x) => x.uv, 12);

    // Storm
    final capeSeries = field((x) => x.cape, 12);
    final maxCape = _max(capeSeries);
    final peakProb = _max(field((x) => x.precipProb.toDouble(), 12));
    final maxGust = _max(field((x) => x.gust, 12));

    // VPD
    double vpdAt(ProHour x) {
      if (x.vpd > 0) return x.vpd;
      final es = 0.6108 * math.exp((17.27 * x.temp) / (x.temp + 237.3));
      return math.max(0.0, es - es * (x.rh / 100));
    }
    final vpdSeries = field(vpdAt, 24);
    final vpdNow = n > 0 ? vpdAt(h[0]) : 0.0;
    final vpdOptimal = vpdSeries.where((v) => v >= 0.8 && v <= 1.2).length;

    // Fog
    final fogSpread = n > 0 ? h[0].temp - h[0].dew : 0.0;
    final fogRh = n > 0 ? h[0].rh : 0.0;
    var fogRisk = (100 * (1 - fogSpread / 3)).clamp(0, 100).toDouble();
    if (!(fogRh >= 90 && d.windNow < 10)) fogRisk *= 0.5;
    final fogSeries = field((x) => math.max(0.0, x.temp - x.dew), 12);
    String? onset;
    for (var i = 0; i < upto(12); i++) {
      if (h[i].temp - h[i].dew <= 1.5) {
        onset = '${h[i].time.hour.toString().padLeft(2, '0')}:00';
        break;
      }
    }

    // 48h temperature strip
    final temp48 = field((x) => x.temp, 48);
    final isDay48 = [for (var i = 0; i < upto(48); i++) h[i].isDay];

    return ProInsights(
      solarSeries: solar,
      nowGHI: solarS.now,
      peakGHI: solarS.peak,
      peakSunHours: peakSun,
      kWhPerKWp: peakSun * 0.78,
      cfSeries: cfSeries,
      now100: now100,
      cfNow: capacityFactor(now100),
      avgCF24: avgCF,
      rose: rose,
      prevailingIdx: prevailing,
      flightCat: flightCat,
      visNowKm: visNowM / 1000,
      visSeries: visSeries,
      pop24: pop24,
      popPeak: _max(pop24),
      frost: d.tMin <= 2,
      sprayOk: d.windNow < 15 && rainNext6h < 0.2,
      minTonight: d.tMin,
      et0: d.et0,
      gdd: gdd,
      rainNext6h: rainNext6h,
      rainSeries: field((x) => x.precip, 6),
      hdd: hdd,
      cdd: cdd,
      heating: heating,
      ddSeries: ddSeries,
      fireRisk: risk.round(),
      redFlag: fireRh <= 25 && d.windNow >= 25,
      fireRh: fireRh,
      fireGust: d.gustNow,
      uvNow: uvNow,
      uvPeak: d.uvMax,
      burnMin: burnMin,
      uvSeries: uvSeries,
      maxCape: maxCape,
      peakProb: peakProb,
      maxGust: maxGust,
      lightning: maxCape >= 1000 && peakProb >= 50,
      capeSeries: capeSeries,
      vpdNow: vpdNow,
      vpdPeak: _max(vpdSeries),
      vpdOptimalHours: vpdOptimal,
      vpdSeries: vpdSeries,
      fogRisk: fogRisk.round(),
      fogSpread: fogSpread,
      fogRh: fogRh,
      visM: visNowM,
      lowVis: visNowM > 0 && visNowM < 1000,
      fogOnset: onset,
      fogSeries: fogSeries,
      temp48: temp48,
      isDay48: isDay48,
      waveHeight: d.waveHeight,
      wavePeriod: d.wavePeriod,
      waveDirection: d.waveDirection,
    );
  }

  // --- band helpers (text is an l10n KEY, resolved in the UI) ---
  Labeled fireBand() {
    if (fireRisk >= 85) return const Labeled('pro.fire.extreme', ProBand.extreme);
    if (fireRisk >= 70) return const Labeled('pro.fire.veryHigh', ProBand.bad);
    if (fireRisk >= 45) return const Labeled('pro.fire.high', ProBand.high);
    if (fireRisk >= 20) return const Labeled('pro.fire.moderate', ProBand.warn);
    return const Labeled('pro.fire.low', ProBand.good);
  }

  Labeled uvBand() {
    final u = uvPeak;
    if (u >= 11) return const Labeled('pro.uv.extreme', ProBand.extreme);
    if (u >= 8) return const Labeled('pro.uv.veryHigh', ProBand.bad);
    if (u >= 6) return const Labeled('pro.uv.high', ProBand.high);
    if (u >= 3) return const Labeled('pro.uv.moderate', ProBand.warn);
    return const Labeled('pro.uv.low', ProBand.good);
  }

  Labeled stormBand() {
    var cape = maxCape;
    if ((cape >= 1000) && peakProb < 40) cape = 800; // downgrade
    if (cape >= 2500) return const Labeled('pro.storm.severe', ProBand.extreme);
    if (cape >= 1000) return const Labeled('pro.storm.high', ProBand.bad);
    if (cape >= 500) return const Labeled('pro.storm.moderate', ProBand.warn);
    if (cape >= 250) return const Labeled('pro.storm.low', ProBand.info);
    return const Labeled('pro.storm.stable', ProBand.good);
  }

  Labeled vpdBand() {
    final v = vpdNow;
    if (v < 0.4) return const Labeled('pro.vpd.tooHumid', ProBand.info);
    if (v < 0.8) return const Labeled('pro.vpd.low', ProBand.teal);
    if (v <= 1.2) return const Labeled('pro.vpd.optimal', ProBand.good);
    if (v <= 1.6) return const Labeled('pro.vpd.high', ProBand.warn);
    return const Labeled('pro.vpd.stress', ProBand.bad);
  }

  Labeled fogBand() {
    if (fogSpread <= 1 && fogRh >= 95) return const Labeled('pro.fog.high', ProBand.bad);
    if (fogSpread <= 2 && fogRh >= 90) return const Labeled('pro.fog.moderate', ProBand.warn);
    if (fogSpread <= 3) return const Labeled('pro.fog.low', ProBand.info);
    return const Labeled('pro.fog.clear', ProBand.good);
  }

  Color flightColor() {
    switch (flightCat) {
      case FlightCat.vfr: return ProBand.good;
      case FlightCat.mvfr: return ProBand.info;
      case FlightCat.ifr: return ProBand.bad;
      case FlightCat.lifr: return ProBand.extreme;
    }
  }

  Color windColor(double kmh) {
    if (kmh >= 50) return ProBand.bad;
    if (kmh >= 28) return ProBand.high;
    if (kmh >= 12) return ProBand.info;
    return ProBand.teal;
  }
}

class ProInsightsSolar {
  final double now;
  final double peak;
  ProInsightsSolar(List<double> series, double _)
      : now = series.isNotEmpty ? series.first : 0,
        peak = series.isEmpty ? 0 : series.reduce(math.max);
}
