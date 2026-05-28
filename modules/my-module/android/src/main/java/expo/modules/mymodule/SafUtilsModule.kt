package expo.modules.mymodule

import android.net.Uri
import androidx.documentfile.provider.DocumentFile
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class SafUtilsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("SafUtils")

    AsyncFunction("getModificationTime") { uriString: String ->
      try {
        val uri = Uri.parse(uriString)
        val context = appContext.reactContext ?: return@AsyncFunction 0.0
        val documentFile = DocumentFile.fromSingleUri(context, uri)
        if (documentFile != null && documentFile.exists()) {
          return@AsyncFunction documentFile.lastModified().toDouble()
        }
        return@AsyncFunction 0.0
      } catch (e: Exception) {
        return@AsyncFunction 0.0
      }
    }
  }
}
