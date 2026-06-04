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
}
