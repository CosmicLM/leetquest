plugins { id("com.android.application") }

android {
    namespace = "com.cosmiclm.leetquest"
    compileSdk = 35
    defaultConfig {
        applicationId = "com.cosmiclm.leetquest"
        minSdk = 30
        targetSdk = 35
        versionCode = 4
        versionName = "1.3"
    }
    buildTypes {
        release { signingConfig = signingConfigs.getByName("debug") } // personal use, same key as the other apps here
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    androidResources { noCompress += listOf("mp4", "wasm", "zip") }
}

// The app is the web app: copy exactly the files it uses into the package.
abstract class CopyWeb : Sync() { @get:OutputDirectory abstract val out: DirectoryProperty }
val copyWeb = tasks.register<CopyWeb>("copyWeb") {
    out.set(layout.buildDirectory.dir("web"))
    into(out.dir("www"))
    from(rootDir.parentFile) {
        include("index.html", "styles.css", "favicon.svg", "manifest.webmanifest", "icons/*.png", "src/*.js", "src/*.py", "vendor/pyodide/**", "public/media/*Step*.mp4", "public/media/*.json")
    }
}
androidComponents { onVariants { it.sources.assets?.addGeneratedSourceDirectory(copyWeb, CopyWeb::out) } }
