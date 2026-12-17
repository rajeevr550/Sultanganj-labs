package com.example.data.model

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class SultanganjCatalogUnitTest {

    @Test
    fun `catalog contains comprehensive diagnostic tests with unique IDs and valid fees`() {
        val tests = SultanganjDiagnosticCatalog.allTests
        assertTrue("Expected at least 35 diagnostic tests", tests.size >= 35)
        val uniqueIds = tests.map { it.id }.toSet()
        assertEquals("Test IDs must be unique", tests.size, uniqueIds.size)
        tests.forEach { test ->
            assertTrue("Test ${test.id} must have non-blank name", test.name.isNotBlank())
            assertTrue("Test ${test.id} must have positive price", test.priceInr > 0)
            assertTrue("Test ${test.id} must have positive parametersCount", test.parametersCount > 0)
        }
    }

    @Test
    fun `sultanganj localities and slots are non-empty and within Firestore bounds`() {
        assertTrue(SultanganjAreas.localities.size >= 8)
        SultanganjAreas.localities.forEach { area ->
            assertTrue(area.length in 2..80)
        }
        SultanganjAreas.timeSlots.forEach { slot ->
            assertTrue(slot.length in 4..50)
        }
        SultanganjAreas.dateOptions.forEach { date ->
            assertTrue(date.length in 4..30)
        }
    }
}
