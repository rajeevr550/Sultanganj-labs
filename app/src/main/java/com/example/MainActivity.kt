package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.remote.SultanganjLabRepository
import com.example.ui.auth.AuthScreen
import com.example.ui.auth.authStateFlow
import com.example.ui.screens.SultanganjAppShell
import com.example.ui.theme.SultanganjLabsTheme
import com.example.ui.viewmodel.SultanganjLabViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            SultanganjLabsTheme {
                AppContent()
            }
        }
    }
}

@Composable
fun AppContent(auth: FirebaseAuth = Firebase.auth) {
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
                            SultanganjLabViewModel(repo, uid)
                        }
                    }
                }
            )
            SultanganjAppShell(
                viewModel = viewModel,
                userDisplayName = displayName,
                userPhone = userPhone
            )
        }
    }
}
