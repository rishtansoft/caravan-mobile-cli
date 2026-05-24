# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# --- Mapbox (rnmapbox/maps) ---
-keep class com.mapbox.** { *; }
-keep class com.rnmapbox.** { *; }
-dontwarn com.mapbox.**

# --- Notifee ---
-keep class io.invertase.notifee.** { *; }
-dontwarn io.invertase.notifee.**

# --- Background actions / timer ---
-keep class com.asterinet.react.bgactions.** { *; }
-keep class com.ocetnik.timer.** { *; }

# --- AsyncStorage ---
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# --- Geolocation ---
-keep class com.agontuk.RNFusedLocation.** { *; }

# --- NetInfo ---
-keep class com.reactnativecommunity.netinfo.** { *; }

# --- Reanimated / Gesture Handler / Screens (paper / new arch safety) ---
-keep class com.swmansion.** { *; }
-dontwarn com.swmansion.**

# --- React Native defaults (extra safety) ---
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**

# Keep all native methods (called from C/C++)
-keepclasseswithmembernames class * {
    native <methods>;
}

# Keep Annotations
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions
-keepattributes InnerClasses

# OkHttp / Okio (used by RN networking)
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn org.conscrypt.**
