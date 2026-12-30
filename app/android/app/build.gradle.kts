plugins {
  alias(libs.plugins.android.application)
}

android {
  namespace = "io.github.dkfromsd.pkm"
  compileSdk = 37

  defaultConfig {
    applicationId = "io.github.dkfromsd.pkm"
    minSdk = 26
    targetSdk = 37
    versionCode = 1
    versionName = "1.0"
  }

  buildTypes {
    release {
      isMinifyEnabled = false
    }
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}

// app/dist (node app/build.mjs 의 결과)를 assets/www 로 담는다.
abstract class CopyViewerAssets : DefaultTask() {
  @get:Internal abstract val distDir: DirectoryProperty
  @get:InputFiles @get:PathSensitive(PathSensitivity.RELATIVE) abstract val distFiles: ConfigurableFileCollection
  @get:OutputDirectory abstract val outputDir: DirectoryProperty
  @get:Inject abstract val fs: FileSystemOperations

  @TaskAction
  fun copy() {
    val dist = distDir.get().asFile
    if (!dist.resolve("content/index.json").isFile) {
      throw GradleException("뷰어 빌드 결과가 없습니다. 저장소 루트에서 `node app/build.mjs` 를 먼저 실행하세요.")
    }
    fs.sync {
      from(dist)
      into(outputDir.get().dir("www"))
    }
  }
}

val viewerDist = rootProject.layout.projectDirectory.dir("../dist")
val copyViewerAssets = tasks.register<CopyViewerAssets>("copyViewerAssets") {
  distDir.set(viewerDist)
  distFiles.from(fileTree(viewerDist))
}

androidComponents {
  onVariants { variant ->
    variant.sources.assets?.addGeneratedSourceDirectory(copyViewerAssets, CopyViewerAssets::outputDir)
  }
}

dependencies {
  implementation(libs.androidx.activity)
  implementation(libs.androidx.core)
  implementation(libs.androidx.webkit)
}
