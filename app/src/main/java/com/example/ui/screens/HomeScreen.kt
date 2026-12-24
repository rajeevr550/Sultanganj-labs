package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Chat
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Bloodtype
import androidx.compose.material.icons.filled.Call
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.HomeWork
import androidx.compose.material.icons.filled.LocalHospital
import androidx.compose.material.icons.filled.LocalOffer
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.MedicalServices
import androidx.compose.material.icons.filled.Medication
import androidx.compose.material.icons.filled.MonitorHeart
import androidx.compose.material.icons.filled.NorthEast
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Thermostat
import androidx.compose.material.icons.filled.Vaccines
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.WaterDrop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.DiagnosticTest
import com.example.data.model.LiveSiteConfig
import com.example.data.model.TestCategory
import com.example.ui.theme.clinicalColors

@Composable
fun HomeScreen(
    selectedTestIds: Set<String>,
    onToggleTest: (String) -> Unit,
    onQuickBookTest: (String) -> Unit,
    onOpenCategory: (TestCategory) -> Unit,
    onOpenAllTests: () -> Unit,
    onOpenContact: () -> Unit,
    modifier: Modifier = Modifier,
    liveConfig: LiveSiteConfig = LiveSiteConfig()
) {
    val context = LocalContext.current
    val clinical = MaterialTheme.clinicalColors
    val ambientPrimary = MaterialTheme.colorScheme.primary
    val ambientSecondary = MaterialTheme.colorScheme.secondary

    val popularPackages = liveConfig.tests
        .filter { it.isHealthPackage }
        .take(liveConfig.maxHomePackages)
    val popularIndividual = liveConfig.tests
        .filter { !it.isHealthPackage && it.isPopular }
        .ifEmpty { liveConfig.tests.filter { !it.isHealthPackage } }
        .take(liveConfig.maxHomePopularTests)
    val totalCatalogCount = liveConfig.tests.size
    val showQuickContactRow = liveConfig.showQuickTiles

    LazyColumn(
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
        modifier = modifier
            .fillMaxSize()
            .drawBehind {
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            ambientPrimary.copy(alpha = if (clinical.isDark) 0.14f else 0.08f),
                            Color.Transparent
                        ),
                        center = Offset(size.width * 0.85f, size.height * 0.05f),
                        radius = size.width * 0.85f
                    )
                )
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            ambientSecondary.copy(alpha = if (clinical.isDark) 0.10f else 0.05f),
                            Color.Transparent
                        ),
                        center = Offset(size.width * 0.1f, size.height * 0.35f),
                        radius = size.width * 0.7f
                    )
                )
            }
    ) {
        if (liveConfig.showAnnouncement && liveConfig.announcementEnabled && liveConfig.announcementText.isNotBlank()) {
            item(key = "home_announcement_banner") {
                val (bgColor, fgColor) = when (liveConfig.announcementTone.lowercase()) {
                    "urgent" -> MaterialTheme.colorScheme.errorContainer to MaterialTheme.colorScheme.onErrorContainer
                    "warning" -> MaterialTheme.colorScheme.tertiaryContainer to MaterialTheme.colorScheme.onTertiaryContainer
                    "success" -> clinical.emeraldContainer to clinical.onEmeraldContainer
                    else -> MaterialTheme.colorScheme.primaryContainer to MaterialTheme.colorScheme.onPrimaryContainer
                }
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = bgColor,
                    border = BorderStroke(1.dp, fgColor.copy(alpha = 0.2f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("home_announcement_banner")
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
                    ) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .size(32.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(fgColor.copy(alpha = 0.12f))
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Campaign,
                                contentDescription = null,
                                tint = fgColor,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Text(
                            text = liveConfig.announcementText,
                            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.SemiBold),
                            color = fgColor
                        )
                    }
                }
            }
        }

        // Editorial Hero Card
        if (liveConfig.showHero) {
            item(key = "home_hero_card") {
                Card(
                    shape = RoundedCornerShape(26.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surface
                    ),
                    border = BorderStroke(1.dp, clinical.cardBorder),
                    elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 2.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Box {
                            Image(
                                painter = painterResource(id = R.drawable.img_home_collection_1797503049338),
                                contentDescription = "Sultanganj doorstep blood sample collection",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(198.dp)
                            )
                            Box(
                                modifier = Modifier
                                    .matchParentSize()
                                    .background(
                                        Brush.verticalGradient(
                                            colors = listOf(
                                                clinical.heroScrimBottom.copy(alpha = 0.18f),
                                                Color.Transparent,
                                                clinical.heroScrimBottom.copy(alpha = 0.85f)
                                            )
                                        )
                                    )
                            )
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = clinical.heroGlassBg,
                                border = BorderStroke(1.dp, clinical.cardBorder.copy(alpha = 0.6f)),
                                modifier = Modifier
                                    .align(Alignment.TopStart)
                                    .padding(12.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 6.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(7.dp)
                                            .clip(CircleShape)
                                            .background(clinical.emeraldAccent)
                                    )
                                    Text(
                                        text = liveConfig.heroBadge,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = clinical.heroGlassFg
                                    )
                                }
                            }
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = clinical.heroGlassBg,
                                border = BorderStroke(1.dp, clinical.cardBorder.copy(alpha = 0.6f)),
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(12.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.Verified,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(14.dp)
                                    )
                                    Text(
                                        text = "Pin 813213",
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = clinical.heroGlassFg
                                    )
                                }
                            }
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier
                                    .align(Alignment.BottomStart)
                                    .fillMaxWidth()
                                    .padding(horizontal = 12.dp, vertical = 10.dp)
                            ) {
                                HeroStatChip(
                                    value = "$totalCatalogCount+ Tests",
                                    modifier = Modifier.weight(1f)
                                )
                                HeroStatChip(
                                    value = "45m Pickup",
                                    modifier = Modifier.weight(1f)
                                )
                                HeroStatChip(
                                    value = "Same-Day PDF",
                                    modifier = Modifier.weight(1f)
                                )
                            }
                        }

                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(
                                    Brush.verticalGradient(
                                        colors = listOf(
                                            MaterialTheme.colorScheme.primaryContainer.copy(alpha = if (clinical.isDark) 0.25f else 0.35f),
                                            MaterialTheme.colorScheme.surface
                                        )
                                    )
                                )
                                .padding(16.dp)
                        ) {
                            Text(
                                text = liveConfig.heroTitle,
                                style = MaterialTheme.typography.headlineSmall,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            Text(
                                text = liveConfig.heroDescription,
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            if (liveConfig.enableBooking || liveConfig.enableCallButtons) {
                                Spacer(modifier = Modifier.height(14.dp))
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    if (liveConfig.enableBooking) {
                                        Button(
                                            onClick = onOpenAllTests,
                                            shape = RoundedCornerShape(14.dp),
                                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 10.dp),
                                            modifier = Modifier
                                                .weight(1f)
                                                .heightIn(min = 48.dp)
                                                .testTag("home_book_test_button")
                                        ) {
                                            Text(
                                                text = liveConfig.heroPrimaryCta,
                                                maxLines = 1,
                                                softWrap = false,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Icon(
                                                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                                contentDescription = null,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                    if (liveConfig.enableCallButtons) {
                                        FilledTonalButton(
                                            onClick = {
                                                safeDialCentre(
                                                    context = context,
                                                    phoneUri = liveConfig.phoneUri,
                                                    phoneDisplay = liveConfig.phoneDisplay
                                                )
                                            },
                                            shape = RoundedCornerShape(14.dp),
                                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
                                            modifier = Modifier
                                                .then(if (!liveConfig.enableBooking) Modifier.weight(1f) else Modifier)
                                                .heightIn(min = 48.dp)
                                                .testTag("home_call_button")
                                        ) {
                                            Icon(
                                                imageVector = Icons.Filled.Call,
                                                contentDescription = "Call centre",
                                                modifier = Modifier.size(18.dp)
                                            )
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Call", maxLines = 1, softWrap = false)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Quick Sultanganj Contact & Support Bento Row
        if (showQuickContactRow) {
            item(key = "home_quick_tiles") {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (liveConfig.enableWhatsappButtons) {
                        QuickContactTile(
                            icon = Icons.AutoMirrored.Filled.Chat,
                            label = "WhatsApp",
                            sub = "Quick Book",
                            accentBg = clinical.emeraldContainer,
                            accentFg = clinical.emeraldAccent,
                            onClick = {
                                safeOpenWhatsApp(
                                    context = context,
                                    message = "Namaste, mujhe Sultanganj me blood test book karna hai.",
                                    whatsappNumber = liveConfig.whatsappNumber
                                )
                            },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("home_whatsapp_tile")
                        )
                    }
                    if (liveConfig.enableMapButtons) {
                        QuickContactTile(
                            icon = Icons.Filled.LocationOn,
                            label = "Lab Map",
                            sub = "Station Rd",
                            accentBg = MaterialTheme.colorScheme.tertiaryContainer,
                            accentFg = MaterialTheme.colorScheme.tertiary,
                            onClick = {
                                safeOpenSultanganjMap(
                                    context = context,
                                    mapsUrl = liveConfig.mapsUrl
                                )
                            },
                            modifier = Modifier
                                .weight(1f)
                                .testTag("home_map_tile")
                        )
                    }
                    QuickContactTile(
                        icon = Icons.Filled.Schedule,
                        label = "Centre Info",
                        sub = "8AM–8PM",
                        accentBg = MaterialTheme.colorScheme.primaryContainer,
                        accentFg = MaterialTheme.colorScheme.primary,
                        onClick = onOpenContact,
                        modifier = Modifier
                            .weight(1f)
                            .testTag("home_centre_info_tile")
                    )
                }
            }
        }

        // 3-Step Collection Journey Strip
        item(key = "home_journey_strip") {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, clinical.cardBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 12.dp)
                ) {
                    JourneyStepPill(step = "1", title = "Pick Test", modifier = Modifier.weight(1f))
                    JourneyStepPill(step = "2", title = "Choose Slot", modifier = Modifier.weight(1f))
                    JourneyStepPill(step = "3", title = "Home Pickup", modifier = Modifier.weight(1f))
                }
            }
        }

        // Sabhi Janch Categories with unique icons & semantic accent colors
        item(key = "home_categories") {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Text(
                            text = "Sabhi Janch Categories",
                            style = MaterialTheme.typography.titleLarge,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = "Tap any group to filter tests",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.7f),
                        border = BorderStroke(1.dp, MaterialTheme.colorScheme.primary.copy(alpha = 0.3f)),
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .clip(RoundedCornerShape(50))
                            .clickable(onClick = onOpenAllTests)
                            .testTag("home_view_all_tests")
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                        ) {
                            Text(
                                text = "View All $totalCatalogCount+",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary
                            )
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                contentDescription = null,
                                tint = MaterialTheme.colorScheme.primary,
                                modifier = Modifier.size(14.dp)
                            )
                        }
                    }
                }

                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(TestCategory.entries.filter { it != TestCategory.ALL }) { category ->
                        val (catIcon, catBg, catFg) = categoryVisualStyle(category)
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = MaterialTheme.colorScheme.surface,
                            border = BorderStroke(1.dp, clinical.cardBorder),
                            tonalElevation = 0.dp,
                            shadowElevation = if (clinical.isDark) 0.dp else 1.dp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(18.dp))
                                .clickable { onOpenCategory(category) }
                                .testTag("category_card_${category.name}")
                        ) {
                            Column(
                                modifier = Modifier
                                    .width(152.dp)
                                    .padding(14.dp)
                            ) {
                                Row(
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.Top,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(12.dp),
                                        color = catBg,
                                        modifier = Modifier.size(38.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Icon(
                                                imageVector = catIcon,
                                                contentDescription = null,
                                                tint = catFg,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                    }
                                    Icon(
                                        imageVector = Icons.Filled.NorthEast,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.65f),
                                        modifier = Modifier.size(15.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.height(12.dp))
                                Text(
                                    text = category.label,
                                    style = MaterialTheme.typography.titleSmall,
                                    color = MaterialTheme.colorScheme.onSurface,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    text = category.hindiHint,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            }
        }

        // Popular Health Packages
        if (liveConfig.showPackages && popularPackages.isNotEmpty()) {
            item(key = "home_packages_header") {
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Text(
                            text = "Popular Health Packages",
                            style = MaterialTheme.typography.titleLarge,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = "Multi-parameter panels at bundled lab rates",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            item(key = "home_packages_row") {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(popularPackages, key = { it.id }) { pkg ->
                        val isSelected = pkg.id in selectedTestIds
                        PackageHighlightCard(
                            test = pkg,
                            isSelected = isSelected,
                            enableBooking = liveConfig.enableBooking,
                            onToggle = { onToggleTest(pkg.id) },
                            onQuickBook = { onQuickBookTest(pkg.id) }
                        )
                    }
                }
            }
        }

        // Common Blood Tests
        if (liveConfig.showPopularTests && popularIndividual.isNotEmpty()) {
            item(key = "home_popular_header") {
                Column {
                    Text(
                        text = "Most Booked Blood Tests",
                        style = MaterialTheme.typography.titleLarge,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = "Fast home collection • Digital report PDF",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            items(popularIndividual, key = { it.id }) { test ->
                val isSelected = test.id in selectedTestIds
                CompactTestRowCard(
                    test = test,
                    isSelected = isSelected,
                    enableBooking = liveConfig.enableBooking,
                    onToggle = { onToggleTest(test.id) }
                )
            }
        }

        // Sultanganj Coverage Card
        if (liveConfig.showAreasList) {
            item(key = "home_coverage_card") {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surface
                    ),
                    border = BorderStroke(1.dp, clinical.cardBorder),
                    elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 1.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(10.dp),
                                color = MaterialTheme.colorScheme.primaryContainer,
                                modifier = Modifier.size(36.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        imageVector = Icons.Filled.HomeWork,
                                        contentDescription = null,
                                        tint = MaterialTheme.colorScheme.primary,
                                        modifier = Modifier.size(19.dp)
                                    )
                                }
                            }
                            Column {
                                Text(
                                    text = "Sultanganj Home Collection Areas",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    text = "Trained phlebotomists across all wards",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = liveConfig.localities.let { if (it.size > 1) it.dropLast(1) else it }.joinToString(" • "),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = clinical.emeraldContainer.copy(alpha = 0.7f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.LocalHospital,
                                    contentDescription = null,
                                    tint = clinical.emeraldAccent,
                                    modifier = Modifier.size(18.dp)
                                )
                                val pickupHighlight = when {
                                    liveConfig.homeCollectionFee <= 0 -> "Free doorstep collection across all Sultanganj wards"
                                    liveConfig.freePickupMinAmount > 0 -> "Free doorstep collection on bookings ₹${liveConfig.freePickupMinAmount}+ (₹${liveConfig.homeCollectionFee} otherwise)"
                                    else -> "Doorstep collection fee ₹${liveConfig.homeCollectionFee} across Sultanganj wards"
                                }
                                Text(
                                    text = pickupHighlight,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = clinical.onEmeraldContainer
                                )
                            }
                        }
                    }
                }
            }
        }

        // Subtle Brand & Developer Attribution Pill
        item(key = "home_footer_credit") {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 2.dp, bottom = 6.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(50),
                    color = clinical.cardMutedSurface,
                    border = BorderStroke(1.dp, clinical.cardBorder)
                ) {
                    Text(
                        text = "Developed By:- Er.R.Ranjan",
                        style = MaterialTheme.typography.labelMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun HeroStatChip(
    value: String,
    modifier: Modifier = Modifier
) {
    val clinical = MaterialTheme.clinicalColors
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = clinical.heroGlassBg,
        border = BorderStroke(1.dp, clinical.cardBorder.copy(alpha = 0.5f)),
        modifier = modifier
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.padding(horizontal = 6.dp, vertical = 6.dp)
        ) {
            Text(
                text = value,
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                color = clinical.heroGlassFg,
                maxLines = 1,
                softWrap = false,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun JourneyStepPill(
    step: String,
    title: String,
    modifier: Modifier = Modifier
) {
    val clinical = MaterialTheme.clinicalColors
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
        modifier = modifier.padding(horizontal = 2.dp)
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(22.dp)
                .clip(CircleShape)
                .background(
                    Brush.linearGradient(
                        listOf(clinical.brandGradientStart, clinical.brandGradientEnd)
                    )
                )
        ) {
            Text(
                text = step,
                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                color = Color.White
            )
        }
        Spacer(modifier = Modifier.width(6.dp))
        Text(
            text = title,
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurface,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun categoryVisualStyle(category: TestCategory): Triple<ImageVector, Color, Color> {
    val clinical = MaterialTheme.clinicalColors
    return when (category) {
        TestCategory.BLOOD -> Triple(
            Icons.Filled.Bloodtype,
            MaterialTheme.colorScheme.tertiaryContainer,
            MaterialTheme.colorScheme.tertiary
        )
        TestCategory.DIABETES -> Triple(
            Icons.Filled.WaterDrop,
            clinical.amberContainer,
            clinical.amberAccent
        )
        TestCategory.LIVER_KIDNEY -> Triple(
            Icons.Filled.Medication,
            clinical.emeraldContainer,
            clinical.emeraldAccent
        )
        TestCategory.THYROID -> Triple(
            Icons.Filled.Thermostat,
            clinical.indigoContainer,
            clinical.indigoAccent
        )
        TestCategory.FEVER_INFECTION -> Triple(
            Icons.Filled.Vaccines,
            clinical.roseContainer,
            clinical.roseAccent
        )
        TestCategory.HEART_LIPID -> Triple(
            Icons.Filled.MonitorHeart,
            MaterialTheme.colorScheme.primaryContainer,
            MaterialTheme.colorScheme.primary
        )
        TestCategory.PACKAGES -> Triple(
            Icons.Filled.MedicalServices,
            clinical.goldContainer,
            clinical.goldAccent
        )
        TestCategory.ALL -> Triple(
            Icons.Filled.Bloodtype,
            MaterialTheme.colorScheme.secondaryContainer,
            MaterialTheme.colorScheme.secondary
        )
    }
}

@Composable
private fun QuickContactTile(
    icon: ImageVector,
    label: String,
    sub: String,
    accentBg: Color,
    accentFg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val clinical = MaterialTheme.clinicalColors
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, clinical.cardBorder),
        tonalElevation = 0.dp,
        shadowElevation = if (clinical.isDark) 0.dp else 1.dp,
        modifier = modifier
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.padding(vertical = 12.dp, horizontal = 8.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(36.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(accentBg)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = accentFg,
                    modifier = Modifier.size(19.dp)
                )
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1
            )
            Text(
                text = sub,
                style = MaterialTheme.typography.labelSmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 1
            )
        }
    }
}

@Composable
private fun PackageHighlightCard(
    test: DiagnosticTest,
    isSelected: Boolean,
    enableBooking: Boolean = true,
    onToggle: () -> Unit,
    onQuickBook: () -> Unit
) {
    val clinical = MaterialTheme.clinicalColors
    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(
            containerColor = if (isSelected) {
                MaterialTheme.colorScheme.primaryContainer.copy(alpha = if (clinical.isDark) 0.36f else 0.32f)
            } else {
                MaterialTheme.colorScheme.surface
            }
        ),
        border = BorderStroke(
            width = if (isSelected || test.hasValidOffer) 1.5.dp else 1.dp,
            color = when {
                isSelected -> MaterialTheme.colorScheme.primary
                test.hasValidOffer -> clinical.goldAccent.copy(alpha = 0.72f)
                else -> clinical.cardBorder
            }
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = if (clinical.isDark) 0.dp else 2.dp),
        modifier = Modifier.width(282.dp)
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(if (test.hasValidOffer) 5.dp else 4.dp)
                    .background(
                        Brush.horizontalGradient(
                            if (test.hasValidOffer) {
                                listOf(clinical.goldAccent, MaterialTheme.colorScheme.error.copy(alpha = 0.85f), clinical.goldAccent)
                            } else {
                                listOf(clinical.brandGradientStart, clinical.brandGradientEnd, clinical.goldAccent)
                            }
                        )
                    )
            )
            Column(modifier = Modifier.padding(16.dp)) {
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Top,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(5.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        if (test.hasValidOffer) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = clinical.goldAccent
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                                    modifier = Modifier.padding(horizontal = 9.dp, vertical = 4.dp)
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.LocalOffer,
                                        contentDescription = null,
                                        tint = Color.White,
                                        modifier = Modifier.size(12.dp)
                                    )
                                    Text(
                                        text = buildString {
                                            append(test.displayOfferLabel)
                                            test.discountPercent?.let { append(" • $it% OFF") }
                                        },
                                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                        color = Color.White,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                        }
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = clinical.goldContainer
                        ) {
                            Text(
                                text = "${test.parametersCount} Parameters",
                                style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.Bold),
                                color = clinical.onGoldContainer,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            text = "₹${test.priceInr}",
                            style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                            color = MaterialTheme.colorScheme.primary
                        )
                        test.originalPriceInr?.takeIf { it > test.priceInr }?.let { mrp ->
                            Text(
                                text = "₹$mrp",
                                style = MaterialTheme.typography.labelMedium.copy(
                                    textDecoration = TextDecoration.LineThrough
                                ),
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(10.dp))
                Text(
                    text = test.name,
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = test.shortHindiHint,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                if (test.hasValidOffer && test.offerNote.isNotBlank()) {
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = test.offerNote,
                        style = MaterialTheme.typography.labelSmall.copy(fontWeight = FontWeight.SemiBold),
                        color = clinical.goldAccent,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = clinical.cardMutedSurface
                ) {
                    Text(
                        text = test.reportTime,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
                if (enableBooking) {
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        OutlinedButton(
                            onClick = onToggle,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        ) {
                            Icon(
                                imageVector = if (isSelected) Icons.Filled.Check else Icons.Filled.Add,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(if (isSelected) "Added" else "Add", maxLines = 1, softWrap = false)
                        }
                        Button(
                            onClick = onQuickBook,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 10.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                        ) {
                            Text("Book", maxLines = 1, softWrap = false)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CompactTestRowCard(
    test: DiagnosticTest,
    isSelected: Boolean,
    enableBooking: Boolean = true,
    onToggle: () -> Unit
) {
    val clinical = MaterialTheme.clinicalColors
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = if (isSelected) {
            MaterialTheme.colorScheme.primaryContainer.copy(alpha = if (clinical.isDark) 0.32f else 0.28f)
        } else {
            MaterialTheme.colorScheme.surface
        },
        border = BorderStroke(
            width = if (isSelected) 1.5.dp else 1.dp,
            color = if (isSelected) MaterialTheme.colorScheme.primary else clinical.cardBorder
        ),
        tonalElevation = 0.dp,
        shadowElevation = if (clinical.isDark) 0.dp else 1.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.padding(14.dp)
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = test.name,
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = "${test.shortHindiHint} • ${test.reportTime}",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Spacer(modifier = Modifier.width(10.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = "₹${test.priceInr}",
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                    color = MaterialTheme.colorScheme.primary
                )
                if (enableBooking) {
                    if (isSelected) {
                        Button(
                            onClick = onToggle,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Check,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Added", maxLines = 1, softWrap = false)
                        }
                    } else {
                        FilledTonalButton(
                            onClick = onToggle,
                            shape = RoundedCornerShape(12.dp),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 10.dp),
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Text("Add", maxLines = 1, softWrap = false)
                        }
                    }
                }
            }
        }
    }
}
