package io.github.dkfromsd.pkm

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import android.widget.FrameLayout

private const val HOST = WebViewAssetLoader.DEFAULT_DOMAIN
private const val START_URL = "https://$HOST/assets/www/index.html"

class MainActivity : ComponentActivity() {
  private lateinit var webView: WebView

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)

    webView = WebView(this).apply {
      setBackgroundColor(getColor(R.color.background))
      settings.javaScriptEnabled = true
      settings.allowFileAccess = false
      settings.allowContentAccess = false
    }
    // 상태 표시줄, 내비게이션 바, 키보드에 화면이 가려지지 않도록 여백을 준다.
    val root = FrameLayout(this).apply {
      setBackgroundColor(getColor(R.color.background))
      addView(webView)
    }
    ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
      val bars = insets.getInsets(
        WindowInsetsCompat.Type.systemBars() or
          WindowInsetsCompat.Type.displayCutout() or
          WindowInsetsCompat.Type.ime()
      )
      view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      WindowInsetsCompat.CONSUMED
    }
    setContentView(root)

    val back = object : OnBackPressedCallback(false) {
      override fun handleOnBackPressed() = webView.goBack()
    }
    onBackPressedDispatcher.addCallback(this, back)

    val assetLoader = WebViewAssetLoader.Builder()
      .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
      .build()

    webView.webViewClient = object : WebViewClientCompat() {
      override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
        assetLoader.shouldInterceptRequest(request.url)

      // 앱 밖 링크는 기기의 브라우저로 연다.
      override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        if (request.url.host == HOST) return false
        openExternal(request.url)
        return true
      }

      override fun doUpdateVisitedHistory(view: WebView, url: String?, isReload: Boolean) {
        back.isEnabled = view.canGoBack()
      }
    }

    if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
      webView.loadUrl(START_URL)
    }
  }

  override fun onSaveInstanceState(outState: Bundle) {
    super.onSaveInstanceState(outState)
    webView.saveState(outState)
  }

  private fun openExternal(url: Uri) {
    if (url.scheme !in setOf("http", "https", "mailto")) return
    try {
      startActivity(Intent(Intent.ACTION_VIEW, url))
    } catch (_: ActivityNotFoundException) {
      // 열 수 있는 앱이 없으면 무시한다.
    }
  }
}
