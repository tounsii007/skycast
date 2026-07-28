import java.util.Properties
import java.io.FileInputStream

plugins {
    id("com.android.application")
    id("kotlin-android")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

// SECURITY: release signing is read only from the untracked `key.properties`.
// A release task fails during configuration when any value/keystore is missing;
// it must never silently inherit Android's public debug certificate.
val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}
val releaseStorePath = keystoreProperties.getProperty("storeFile")?.trim().orEmpty()
val releaseSigningValuesPresent = listOf(
    "keyAlias",
    "keyPassword",
    "storePassword",
).all { !keystoreProperties.getProperty(it).isNullOrBlank() } &&
    releaseStorePath.isNotEmpty() &&
    rootProject.file(releaseStorePath).isFile
val releaseTaskRequested = gradle.startParameter.taskNames.any {
    it.contains("release", ignoreCase = true)
}
if (releaseTaskRequested && !releaseSigningValuesPresent) {
    throw GradleException(
        "Release signing is incomplete. Copy key.properties.example to key.properties " +
            "and configure a real, existing release keystore.",
    )
}

android {
    namespace = "com.weathervio.weathervio_mobile"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = JavaVersion.VERSION_17.toString()
    }

    defaultConfig {
        applicationId = "com.weathervio.weathervio_mobile"
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    signingConfigs {
        create("release") {
            if (releaseSigningValuesPresent) {
                keyAlias = keystoreProperties["keyAlias"] as String?
                keyPassword = keystoreProperties["keyPassword"] as String?
                storeFile = rootProject.file(releaseStorePath)
                storePassword = keystoreProperties["storePassword"] as String?
            }
        }
    }

    buildTypes {
        release {
            // SECURITY: never fall back to signingConfigs.debug. The guard above
            // provides a clear error before Gradle can emit an unsafe release.
            signingConfig = signingConfigs.getByName("release")
            // R8 code/resource shrinking. Plugins ship their own consumer rules;
            // proguard-rules.pro adds the few extras R8 can't infer (Gson for
            // flutter_local_notifications). Verify with `flutter build apk --release`.
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
        }
    }
}

flutter {
    source = "../.."
}
