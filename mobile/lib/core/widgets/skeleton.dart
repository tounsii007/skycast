import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';
import '../theme/app_colors.dart';

/// A generic full-screen loading placeholder — a few shimmering blocks in a
/// scrollable list, matching the rough rhythm of the data screens. Replaces a
/// bare CircularProgressIndicator for a more polished, on-brand load.
class SkeletonList extends StatelessWidget {
  const SkeletonList({super.key});

  @override
  Widget build(BuildContext context) => ListView(
        padding: const EdgeInsets.fromLTRB(16, 10, 16, 120),
        physics: const NeverScrollableScrollPhysics(),
        children: const [
          Skeleton(height: 96),
          SizedBox(height: 14),
          Skeleton(height: 150),
          SizedBox(height: 14),
          Skeleton(height: 120),
          SizedBox(height: 14),
          Skeleton(height: 120),
        ],
      );
}

class Skeleton extends StatelessWidget {
  final double height;
  final double? width;
  final double radius;
  const Skeleton({super.key, required this.height, this.width, this.radius = 26});

  @override
  Widget build(BuildContext context) {
    return Shimmer.fromColors(
      baseColor: AppColors.surface,
      highlightColor: AppColors.surfaceHi,
      period: const Duration(milliseconds: 1400),
      child: Container(
        height: height,
        width: width ?? double.infinity,
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(radius),
        ),
      ),
    );
  }
}
