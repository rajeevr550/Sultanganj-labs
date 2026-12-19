package com.example.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@Immutable
data class ClinicalColors(
    val isDark: Boolean,
    val cardBorder: Color,
    val cardMutedSurface: Color,
    val brandGradientStart: Color,
    val brandGradientEnd: Color,
    val emeraldAccent: Color,
    val emeraldContainer: Color,
    val onEmeraldContainer: Color,
    val goldAccent: Color,
    val goldContainer: Color,
    val onGoldContainer: Color,
    val indigoAccent: Color,
    val indigoContainer: Color,
    val onIndigoContainer: Color,
    val roseAccent: Color,
    val roseContainer: Color,
    val onRoseContainer: Color,
    val amberAccent: Color,
    val amberContainer: Color,
    val onAmberContainer: Color,
    val heroScrimBottom: Color,
    val heroGlassBg: Color,
    val heroGlassFg: Color
)

private val LightClinicalColors = ClinicalColors(
    isDark = false,
    cardBorder = AlabasterOutlineVariant,
    cardMutedSurface = AlabasterSurfaceVariant,
    brandGradientStart = TealPrimary,
    brandGradientEnd = MintSecondary,
    emeraldAccent = SuccessGreen,
    emeraldContainer = SuccessGreenContainer,
    onEmeraldContainer = MintOnSecondaryContainer,
    goldAccent = LightGoldAccent,
    goldContainer = LightGoldContainer,
    onGoldContainer = LightOnGoldContainer,
    indigoAccent = LightIndigoAccent,
    indigoContainer = LightIndigoContainer,
    onIndigoContainer = LightOnIndigoContainer,
    roseAccent = LightRoseAccent,
    roseContainer = LightRoseContainer,
    onRoseContainer = LightOnRoseContainer,
    amberAccent = WarningAmber,
    amberContainer = WarningAmberContainer,
    onAmberContainer = LightOnGoldContainer,
    heroScrimBottom = HeroDarkScrim,
    heroGlassBg = HeroGlassLight.copy(alpha = 0.92f),
    heroGlassFg = AlabasterOnBackground
)

private val DarkClinicalColors = ClinicalColors(
    isDark = true,
    cardBorder = DarkOutlineVariant,
    cardMutedSurface = DarkSurfaceVariant,
    brandGradientStart = BrandTealDeep,
    brandGradientEnd = DarkTealPrimary,
    emeraldAccent = DarkSuccessGreen,
    emeraldContainer = DarkSuccessGreenContainer,
    onEmeraldContainer = DarkMintOnSecondaryContainer,
    goldAccent = DarkGoldAccent,
    goldContainer = DarkGoldContainer,
    onGoldContainer = DarkOnGoldContainer,
    indigoAccent = DarkIndigoAccent,
    indigoContainer = DarkIndigoContainer,
    onIndigoContainer = DarkOnIndigoContainer,
    roseAccent = DarkRoseAccent,
    roseContainer = DarkRoseContainer,
    onRoseContainer = DarkOnRoseContainer,
    amberAccent = DarkWarningAmber,
    amberContainer = DarkWarningAmberContainer,
    onAmberContainer = DarkOnGoldContainer,
    heroScrimBottom = HeroDarkScrim,
    heroGlassBg = HeroGlassDark.copy(alpha = 0.88f),
    heroGlassFg = DarkOnBackground
)

val LocalClinicalColors = staticCompositionLocalOf { LightClinicalColors }

val MaterialTheme.clinicalColors: ClinicalColors
    @Composable
    @ReadOnlyComposable
    get() = LocalClinicalColors.current

private val DarkColorScheme = darkColorScheme(
    primary = DarkTealPrimary,
    onPrimary = DarkTealOnPrimary,
    primaryContainer = DarkTealPrimaryContainer,
    onPrimaryContainer = DarkTealOnPrimaryContainer,
    secondary = DarkMintSecondary,
    onSecondary = DarkMintOnSecondary,
    secondaryContainer = DarkMintSecondaryContainer,
    onSecondaryContainer = DarkMintOnSecondaryContainer,
    tertiary = DarkCoralTertiary,
    onTertiary = DarkCoralOnTertiary,
    tertiaryContainer = DarkCoralTertiaryContainer,
    onTertiaryContainer = DarkCoralOnTertiaryContainer,
    background = DarkBackground,
    onBackground = DarkOnBackground,
    surface = DarkSurface,
    onSurface = DarkOnBackground,
    surfaceVariant = DarkSurfaceVariant,
    onSurfaceVariant = DarkOnSurfaceVariant,
    outline = DarkOutline,
    outlineVariant = DarkOutlineVariant
)

private val LightColorScheme = lightColorScheme(
    primary = TealPrimary,
    onPrimary = TealOnPrimary,
    primaryContainer = TealPrimaryContainer,
    onPrimaryContainer = TealOnPrimaryContainer,
    secondary = MintSecondary,
    onSecondary = MintOnSecondary,
    secondaryContainer = MintSecondaryContainer,
    onSecondaryContainer = MintOnSecondaryContainer,
    tertiary = CoralTertiary,
    onTertiary = CoralOnTertiary,
    tertiaryContainer = CoralTertiaryContainer,
    onTertiaryContainer = CoralOnTertiaryContainer,
    background = AlabasterBackground,
    onBackground = AlabasterOnBackground,
    surface = AlabasterSurface,
    onSurface = AlabasterOnBackground,
    surfaceVariant = AlabasterSurfaceVariant,
    onSurfaceVariant = AlabasterOnSurfaceVariant,
    outline = AlabasterOutline,
    outlineVariant = AlabasterOutlineVariant
)

val AppShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun SultanganjLabsTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false,
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }
    val clinicalColors = if (darkTheme) DarkClinicalColors else LightClinicalColors

    CompositionLocalProvider(LocalClinicalColors provides clinicalColors) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = Typography,
            shapes = AppShapes,
            content = content
        )
    }
}
