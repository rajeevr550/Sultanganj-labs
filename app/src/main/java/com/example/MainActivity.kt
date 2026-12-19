package com.example

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Bloodtype
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.OpenInBrowser
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.model.SultanganjAreas
import com.example.data.remote.SultanganjLabRepository
import com.example.ui.auth.AuthScreen
import com.example.ui.auth.authStateFlow
import com.example.ui.screens.SultanganjAppShell
import com.example.ui.screens.safeDialCentre
import com.example.ui.screens.safeOpenWhatsApp
import com.example.ui.theme.SultanganjLabsTheme
import com.example.notifications.BookingNotificationHelper
import com.example.ui.viewmodel.SultanganjLabViewModel
import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

class MainActivity : ComponentActivity() {
    private var openWebBookingsTrigger by mutableStateOf(0)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        if (intent?.getBooleanExtra(BookingNotificationHelper.EXTRA_OPEN_WEB_BOOKINGS, false) == true) {
            openWebBookingsTrigger += 1
        }
        val firebaseReady = FirebaseApp.getApps(this).isNotEmpty() ||
            runCatching { FirebaseApp.initializeApp(this) != null }.getOrDefault(false)
        setContent {
            SultanganjLabsTheme {
                if (firebaseReady) {
                    AppContent(openWebBookingsTrigger = openWebBookingsTrigger)
                } else {
                    MissingFirebaseScreen()
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (intent.getBooleanExtra(BookingNotificationHelper.EXTRA_OPEN_WEB_BOOKINGS, false)) {
            openWebBookingsTrigger += 1
        }
    }
}

@Composable
private fun MissingFirebaseScreen() {
    val context = LocalContext.current
    Surface(
        color = MaterialTheme.colorScheme.background,
        modifier = Modifier.fillMaxSize()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding()
                .padding(24.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Icon(
                imageVector = Icons.Filled.Bloodtype,
                contentDescription = "Sultanganj Labs",
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.size(56.dp)
            )
            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "Sultanganj Labs",
                style = MaterialTheme.typography.headlineMedium,
                color = MaterialTheme.colorScheme.onBackground
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "Online login is not configured in this build yet. You can still book tests on our website, call our helpline, or message us on WhatsApp.",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(24.dp))
            Button(
                onClick = {
                    val webIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://sultanganjlab.online"))
                    runCatching { context.startActivity(webIntent) }
                },
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
            ) {
                Icon(Icons.Filled.OpenInBrowser, contentDescription = null)
                Spacer(modifier = Modifier.size(8.dp))
                Text("Open sultanganjlab.online")
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
                onClick = { safeDialCentre(context) },
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Icon(Icons.Filled.Call, contentDescription = null)
                Spacer(modifier = Modifier.size(8.dp))
                Text("Call ${SultanganjAreas.CENTRE_PHONE_DISPLAY}")
            }
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
                onClick = {
                    safeOpenWhatsApp(
                        context,
                        "Namaste Sultanganj Labs, mujhe blood sample collection book karna hai."
                    )
                },
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
            ) {
                Text("Book on WhatsApp")
            }
        }
    }
}

@Composable
fun AppContent(
    auth: FirebaseAuth = Firebase.auth,
    openWebBookingsTrigger: Int = 0
) {
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)
    var preferredPhone by remember { mutableStateOf("") }
    val user = currentUser
    if (user == null) {
        AuthScreen(
            phoneNumber = preferredPhone,
            onPhoneChange = { preferredPhone = it },
            onAuthSuccess = {}
        )
    } else {
        val uid = user.uid
        val displayName = user.displayName ?: ""
        val userPhone = (user.phoneNumber?.filter { it.isDigit() }?.takeLast(10)).orEmpty().ifBlank { preferredPhone }
        val isLabAdmin = user.isEmailVerified && user.email.equals(LAB_ADMIN_EMAIL, ignoreCase = true)
        key(uid) {
            val viewModel: SultanganjLabViewModel = viewModel(
                key = uid,
                factory = viewModelFactory {
                    initializer {
                        val app = checkNotNull(this[APPLICATION_KEY]) {
                            "APPLICATION_KEY missing from CreationExtras"
                        }
                        val databaseId = app.getString(R.string.firestore_database_id)
                        val db = FirebaseFirestore.getInstance(databaseId)
                        SultanganjLabRepository(db).let { repo ->
                            SultanganjLabViewModel(
                                repository = repo,
                                currentUserId = uid,
                                isSuperAdmin = isLabAdmin,
                                userEmail = user.email.orEmpty(),
                                userDisplayName = displayName
                            )
                        }
                    }
                }
            )
            SultanganjAppShell(
                viewModel = viewModel,
                userDisplayName = displayName,
                userPhone = userPhone,
                openWebBookingsTrigger = openWebBookingsTrigger
            )
        }
    }
}

private const val LAB_ADMIN_EMAIL = "rajeevr550@gmail.com"
