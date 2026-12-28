import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/config/app_config.dart';
import '../../../../core/providers/app_providers.dart';
import '../../domain/entities/controlled_forecast.dart';
import 'weather_providers.dart';

final controlledWeatherProvider =
    StreamProvider.autoDispose<ControlledForecast?>((ref) async* {
      final (lat, lon, country, timezone) = ref.watch(
        selectedPlaceProvider.select(
          (place) => (
            place.latitude,
            place.longitude,
            place.countryCode,
            place.timezone,
          ),
        ),
      );
      final cancel = CancelToken();
      final expiry = Completer<void>();
      Timer? timer;
      ref.onDispose(() {
        cancel.cancel();
        timer?.cancel();
        if (!expiry.isCompleted) expiry.complete();
      });

      final response = await ref
          .read(dioClientProvider)
          .dio
          .post<Object?>(
            '${AppConfig.webBase}/api/weather/forecast',
            data: {
              'lat': lat,
              'lon': lon,
              if (RegExp(r'^[A-Za-z]{2}$').hasMatch(country))
                'country': country,
              if (timezone != 'auto' && timezone.isNotEmpty)
                'timezone': timezone,
            },
            options: Options(
              followRedirects: false,
              receiveTimeout: const Duration(seconds: 7),
            ),
            cancelToken: cancel,
          );
      final forecast = ControlledForecast.fromJson(
        response.data,
        DateTime.now(),
      );
      yield forecast;
      if (forecast == null || cancel.isCancelled) return;
      timer = Timer(
        forecast.validUntil.difference(DateTime.now()),
        expiry.complete,
      );
      await expiry.future;
      if (!cancel.isCancelled) yield null;
    });
