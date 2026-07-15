import 'package:dio/dio.dart';

/// Shared Dio instance with sane timeouts for the public weather APIs.
class DioClient {
  final Dio dio;
  DioClient() : dio = Dio(BaseOptions(
          connectTimeout: const Duration(seconds: 12),
          receiveTimeout: const Duration(seconds: 12),
          responseType: ResponseType.json,
        ));

  Future<dynamic> getJson(String url, {Map<String, dynamic>? query, CancelToken? cancel}) async {
    final res = await dio.get(url, queryParameters: query, cancelToken: cancel);
    return res.data;
  }

  /// Best-effort fire-and-forget POST (analytics/feedback beacons). Never throws — a
  /// missing endpoint or offline device is a silent no-op so callers stay simple.
  Future<void> beacon(String url, Object body) async {
    try {
      await dio.post(url, data: body,
          options: Options(sendTimeout: const Duration(seconds: 6), receiveTimeout: const Duration(seconds: 6)));
    } catch (_) {/* best-effort */}
  }
}
