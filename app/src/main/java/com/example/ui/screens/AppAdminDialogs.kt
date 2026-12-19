package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Key
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.remote.AppAdminSettingsState
import com.example.data.remote.AppAdminStaffSession

@Composable
fun EnterAppAdminCodeDialog(
    isSubmitting: Boolean,
    onUnlock: (code: String, onSuccess: () -> Unit, onError: (String) -> Unit) -> Unit,
    onUnlocked: () -> Unit,
    onDismiss: () -> Unit
) {
    var codeInput by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = { if (!isSubmitting) onDismiss() },
        icon = {
            Icon(
                imageVector = Icons.Filled.Key,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary
            )
        },
        title = { Text("App Staff Admin Code") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "Lab Owner se mila secret code dalein. Code sahi hone par aapko sirf Android app me Web Orders, Bills, Parchi aur Reports upload karne ka access milega.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                OutlinedTextField(
                    value = codeInput,
                    onValueChange = {
                        codeInput = it.take(40)
                        errorMsg = null
                    },
                    label = { Text("Enter Admin Code") },
                    placeholder = { Text("Min 6 characters") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("enter_app_admin_code_input")
                )
                val err = errorMsg
                if (!err.isNullOrBlank()) {
                    Text(
                        text = err,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val trimmed = codeInput.trim()
                    if (trimmed.length < 6) {
                        errorMsg = "Kam se kam 6 characters ka Admin Code dalein."
                        return@Button
                    }
                    onUnlock(
                        trimmed,
                        { onUnlocked() },
                        { msg -> errorMsg = msg }
                    )
                },
                enabled = !isSubmitting,
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .testTag("submit_app_admin_code_button")
            ) {
                Text(if (isSubmitting) "Checking..." else "Unlock Admin")
            }
        },
        dismissButton = {
            TextButton(
                onClick = onDismiss,
                enabled = !isSubmitting,
                modifier = Modifier.heightIn(min = 48.dp)
            ) {
                Text("Cancel")
            }
        }
    )
}

@Composable
fun StaffAdminActiveDialog(
    isSubmitting: Boolean,
    onOpenWebOrders: () -> Unit,
    onExitAdminMode: () -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        icon = {
            Icon(
                imageVector = Icons.Filled.AdminPanelSettings,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary
            )
        },
        title = { Text("App Admin Mode Active") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "Aap abhi Android App Staff Admin Mode me hain. Aap Web Orders, Parchi, Bills aur Report upload manage kar sakte hain (Website Admin sirf Owner ke liye locked hai).",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                OutlinedButton(
                    onClick = {
                        onDismiss()
                        onOpenWebOrders()
                    },
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 48.dp)
                ) {
                    Text("Open Web Orders & Reports")
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onExitAdminMode()
                    onDismiss()
                },
                enabled = !isSubmitting,
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .testTag("exit_app_admin_button")
            ) {
                Text("Exit Admin Mode")
            }
        },
        dismissButton = {
            TextButton(
                onClick = onDismiss,
                modifier = Modifier.heightIn(min = 48.dp)
            ) {
                Text("Close")
            }
        }
    )
}

@Composable
fun OwnerAppAdminCodeDialog(
    settings: AppAdminSettingsState,
    staffSessions: List<AppAdminStaffSession>,
    isSubmitting: Boolean,
    onSaveCode: (newCode: String?, enabled: Boolean, onSuccess: () -> Unit, onError: (String) -> Unit) -> Unit,
    onRevokeStaff: (String) -> Unit,
    onDismiss: () -> Unit
) {
    var enabled by remember(settings.enabled) { mutableStateOf(settings.enabled) }
    var newCode by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = { if (!isSubmitting) onDismiss() },
        icon = {
            Icon(
                imageVector = Icons.Filled.AdminPanelSettings,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary
            )
        },
        title = { Text("App Staff Admin Code") },
        text = {
            Column(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                val statusText = when {
                    !settings.isConfigured -> "Status: Not Set"
                    settings.enabled -> "Status: Enabled (Staff can unlock in app)"
                    else -> "Status: Disabled"
                }
                Text(
                    text = statusText,
                    style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.SemiBold),
                    color = if (settings.isConfigured && settings.enabled) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.tertiary
                )
                Text(
                    text = "Staff app me Google login karke ye code dalenge to unhe sirf app me Web Orders aur Reports ka access milega.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = "Allow Staff Code Login",
                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Medium)
                        )
                        Switch(
                            checked = enabled,
                            onCheckedChange = { enabled = it }
                        )
                    }
                }

                OutlinedTextField(
                    value = newCode,
                    onValueChange = {
                        newCode = it.take(40)
                        errorMsg = null
                    },
                    label = {
                        Text(
                            if (settings.isConfigured) {
                                "New Code (optional to toggle)"
                            } else {
                                "Secret Access Code (min 6 chars)"
                            }
                        )
                    },
                    placeholder = { Text("e.g. LabStaff@2026") },
                    singleLine = true,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("owner_app_code_input")
                )

                val err = errorMsg
                if (!err.isNullOrBlank()) {
                    Text(
                        text = err,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.error
                    )
                }

                if (staffSessions.isNotEmpty()) {
                    HorizontalDivider()
                    Text(
                        text = "Active App Staff (${staffSessions.size})",
                        style = MaterialTheme.typography.labelLarge.copy(fontWeight = FontWeight.Bold)
                    )
                    staffSessions.forEach { staff ->
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                                modifier = Modifier.padding(start = 10.dp, top = 4.dp, bottom = 4.dp)
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = staff.displayName,
                                        style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold)
                                    )
                                    Text(
                                        text = if (staff.isCurrentCode) staff.email else "${staff.email} • Old Code",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                IconButton(
                                    onClick = { onRevokeStaff(staff.uid) },
                                    enabled = !isSubmitting
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.DeleteOutline,
                                        contentDescription = "Revoke ${staff.displayName}",
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val trimmed = newCode.trim()
                    if (trimmed.isNotEmpty() && trimmed.length < 6) {
                        errorMsg = "Code kam se kam 6 characters ka hona chahiye."
                        return@Button
                    }
                    if (trimmed.isEmpty() && !settings.isConfigured) {
                        errorMsg = "Pehle 6+ characters ka Access Code enter karein."
                        return@Button
                    }
                    onSaveCode(
                        trimmed.ifEmpty { null },
                        enabled,
                        { onDismiss() },
                        { msg -> errorMsg = msg }
                    )
                },
                enabled = !isSubmitting,
                modifier = Modifier
                    .heightIn(min = 48.dp)
                    .testTag("owner_save_app_code_button")
            ) {
                Text(if (isSubmitting) "Saving..." else "Save Code")
            }
        },
        dismissButton = {
            TextButton(
                onClick = onDismiss,
                enabled = !isSubmitting,
                modifier = Modifier.heightIn(min = 48.dp)
            ) {
                Text("Close")
            }
        }
    )
}
