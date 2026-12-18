# Proguard rules untuk UD. PUMA Kasir WebView APK

# Keep MainActivity
-keep class id.udpuma.kasir.** { *; }

# WebView JavaScript interface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# AndroidX
-keep class androidx.webkit.** { *; }
-keep class androidx.constraintlayout.** { *; }

# Suppress warnings untuk library internal
-dontwarn dalvik.**
-dontwarn com.squareup.**
-dontwarn okio.**

