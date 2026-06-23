# R8 keep rules for the release build. The Flutter Gradle plugin and each
# plugin AAR already ship consumer rules that R8 applies automatically; these
# cover the few reflection-based cases R8 cannot infer on its own.

-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod

# flutter_local_notifications serializes scheduled-notification state with Gson;
# without these keeps R8 strips the model classes and scheduled notifications
# crash at runtime. (Well-known gotcha.)
-keep class com.dexterous.** { *; }
-keep class com.google.gson.** { *; }
-keep class * extends com.google.gson.reflect.TypeToken
-keepclassmembers class * {
    @com.google.gson.annotations.SerializedName <fields>;
}

# Keep generic signatures so Gson's TypeToken reflection works.
-keep,allowobfuscation,allowshrinking class com.google.gson.reflect.TypeToken
